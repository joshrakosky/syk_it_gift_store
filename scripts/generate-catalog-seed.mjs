/**
 * Builds migrations/03-syk-gifts-catalog-from-sheet.sql from the vendor spreadsheet
 * and /public/images/{SKU}_{ColorSlug}.jpg files.
 *
 * Skips red-highlighted rows (problem products). Re-run when the sheet or art updates.
 *
 * Usage: node scripts/generate-catalog-seed.mjs [path-to-xlsx]
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const imagesDir = path.join(root, 'public', 'images')
const COMING_SOON = '/images/ImageComingSoon.jpg'

/** SKUs to omit even if they appear on the sheet (retired / problem products). */
const EXCLUDED_SKUS = new Set(['SYK-PR-805308'])

const defaultSheet =
  process.argv[2] ||
  path.join(process.env.USERPROFILE || '', 'Downloads', 'SYK_PremiumGifts_11.20.26.xlsx')

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL']

/** Expand "XS-4XL" / "S-3XL" into discrete sizes. OSFA / blank => no size picker. */
function parseSizes(raw) {
  const value = String(raw || '').replace(/\u00a0/g, ' ').trim()
  if (!value || /^osfa$/i.test(value)) return null
  const range = value.match(/^([A-Z0-9]+)\s*-\s*([A-Z0-9]+)$/i)
  if (!range) {
    return [value.toUpperCase()]
  }
  const start = range[1].toUpperCase()
  const end = range[2].toUpperCase()
  const startIdx = SIZE_ORDER.indexOf(start)
  const endIdx = SIZE_ORDER.indexOf(end)
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) return [start, end]
  return SIZE_ORDER.slice(startIdx, endIdx + 1)
}

/** Apparel with real size runs gets 2XL/3XL/4XL upcharges; bags/OSFA do not. */
function isApparelWithUpcharges(sizes) {
  if (!sizes || sizes.length === 0) return false
  return sizes.some((size) => ['2XL', '3XL', '4XL'].includes(size))
}

function priceBySize(base, sizes) {
  if (!isApparelWithUpcharges(sizes)) return null
  const map = {}
  for (const size of sizes) {
    if (size === '2XL') map[size] = round2(base + 2)
    else if (size === '3XL') map[size] = round2(base + 4)
    else if (size === '4XL') map[size] = round2(base + 5)
  }
  return Object.keys(map).length ? map : null
}

function round2(n) {
  return Math.round(n * 100) / 100
}

/** DeepBlack -> Deep Black; TNFBlack -> TNF Black */
function colorNameFromSlug(slug) {
  return slug
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .trim()
}

function sqlString(value) {
  if (value == null) return 'NULL'
  return `'${String(value).replace(/'/g, "''")}'`
}

function sqlArray(values) {
  if (!values || values.length === 0) return 'NULL'
  return `ARRAY[${values.map((v) => sqlString(v)).join(', ')}]`
}

function sqlJson(value) {
  if (value == null) return 'NULL'
  return `${sqlString(JSON.stringify(value))}::jsonb`
}

function listImageFiles() {
  return fs
    .readdirSync(imagesDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name) && name.startsWith('SYK-'))
}

/** Map style SKU -> [{ slug, name, path }] from filenames. */
function colorsBySku(files) {
  const map = new Map()
  for (const file of files) {
    const match = file.match(/^(SYK-[A-Z]+-[A-Z0-9]+)_([^.]+)\.(jpe?g|png|webp)$/i)
    if (!match) continue
    const sku = match[1]
    const slug = match[2]
    const entry = {
      slug,
      name: colorNameFromSlug(slug),
      path: `/images/${file}`,
    }
    if (!map.has(sku)) map.set(sku, [])
    map.get(sku).push(entry)
  }
  return map
}

function clean(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .trim()
}

/** True when the Excel row is filled solid red (problem products to omit). */
function isRedCell(cell) {
  const style = cell && cell.s
  if (!style || typeof style !== 'object') return false
  const rgb = style.fgColor?.rgb || style.bgColor?.rgb
  return rgb === 'FF0000' || rgb === 'FFFF0000'
}

function isRedRow(sheet, excelRow) {
  return ['A', 'B', 'C', 'D', 'E', 'F', 'G'].some((col) => isRedCell(sheet[`${col}${excelRow}`]))
}

const wb = XLSX.readFile(defaultSheet, { cellStyles: true })
const sheet = wb.Sheets[wb.SheetNames[0]]
const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
const colorMap = colorsBySku(listImageFiles())
const range = XLSX.utils.decode_range(sheet['!ref'])

const valuesSql = []
const keepSkus = []
const skippedRed = []
let sort = 10

// sheet_to_json row index 0 == Excel row 2 (header is row 1)
for (let i = 0; i < rows.length; i++) {
  const excelRow = range.s.r + 2 + i
  const row = rows[i]
  const name = clean(row.Name)
  const itemNumber = clean(row['Item #'])
  const sku = clean(row.SKU)
  const price = Number(row.Price)
  if (!name || !sku || Number.isNaN(price)) continue

  if (isRedRow(sheet, excelRow) || EXCLUDED_SKUS.has(sku)) {
    skippedRed.push({
      sku,
      name,
      notes: EXCLUDED_SKUS.has(sku) ? 'Excluded in seed script' : clean(row.Notes),
    })
    continue
  }

  const sizes = parseSizes(row.Size)
  const bySize = priceBySize(price, sizes)
  const colors = colorMap.get(sku) || []

  let availableColors = null
  let imageUrl = COMING_SOON

  if (colors.length > 0) {
    imageUrl = colors[0].path
    availableColors = colors.map((color) => ({
      name: color.name,
      sku: `${sku}-${color.slug}`,
      image_url: color.path,
    }))
  }

  keepSkus.push(sku)
  valuesSql.push(`(
  ${sqlString(name)},
  NULL,
  ${sqlString(sku)},
  ${sqlString(itemNumber || null)},
  ${price.toFixed(2)},
  ${sqlJson(bySize)},
  ${sqlString(imageUrl)},
  ${sqlArray(sizes)},
  NULL,
  ${sqlJson(availableColors)},
  ${sort},
  true
)`)
  sort += 10
}

const keepListSql = keepSkus.map((sku) => sqlString(sku)).join(', ')

const out = `-- Real Stryker Premium Gifts catalog from spreadsheet + public/images thumbnails.
-- Generated by scripts/generate-catalog-seed.mjs — re-run when the sheet or art updates.
-- Red-highlighted rows are omitted. Missing art uses ${COMING_SOON}.
-- Apparel 2XL/3XL/4XL use +$2/+$4/+$5 upcharges.

-- Hide anything not on the current keep list (placeholders, red rows, old SKU renames).
UPDATE syk_gifts_products
SET active = false
WHERE sku NOT IN (${keepListSql});

INSERT INTO syk_gifts_products (
  name, description, sku, item_number, price, price_by_size, image_url,
  available_sizes, size_chart_url, available_colors, sort_order, active
) VALUES
${valuesSql.join(',\n')}
ON CONFLICT (sku) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  item_number = EXCLUDED.item_number,
  price = EXCLUDED.price,
  price_by_size = EXCLUDED.price_by_size,
  image_url = EXCLUDED.image_url,
  available_sizes = EXCLUDED.available_sizes,
  size_chart_url = EXCLUDED.size_chart_url,
  available_colors = EXCLUDED.available_colors,
  sort_order = EXCLUDED.sort_order,
  active = EXCLUDED.active;
`

const outPath = path.join(root, 'migrations', '03-syk-gifts-catalog-from-sheet.sql')
fs.writeFileSync(outPath, out, 'utf8')

const withArt = keepSkus.filter((sku) => colorMap.has(sku)).length
console.log(`Wrote ${outPath}`)
console.log(
  `Products: ${valuesSql.length} | with thumbnails: ${withArt} | coming soon: ${valuesSql.length - withArt}`
)
console.log(`Skipped red: ${skippedRed.length}`)
for (const row of skippedRed) {
  console.log(`  - ${row.sku} | ${row.name}${row.notes ? ` (${row.notes})` : ''}`)
}
