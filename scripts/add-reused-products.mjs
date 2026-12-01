/**
 * One-shot: build migration for 3 products reused from syk_gift_store.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const catalog = fs.readFileSync(
  'C:/Users/Josh/Desktop/apps/syk_gift_store/migrations/03-syk-gifts-catalog-from-sheet.sql',
  'utf8'
)

const keep = new Set(['413007', '7195-56', 'YETI-2DT20SK'])
const order = ['413007', '7195-56', 'YETI-2DT20SK']
const re =
  /\(\s*\n\s*'((?:[^']|'')*)',\s*\n\s*(NULL|'[^']*'),\s*\n\s*'([^']+)',\s*\n\s*'([^']+)',[\s\S]*?\n\s*true\s*\n\)/g

const blocks = []
let m
while ((m = re.exec(catalog)) !== null) {
  if (keep.has(m[4])) {
    blocks.push({ item: m[4], block: m[0].replace(/SYK-/g, 'SYKIT-') })
  }
}

blocks.sort((a, b) => order.indexOf(a.item) - order.indexOf(b.item))
if (blocks.length !== 3) {
  console.error('Expected 3 products, got', blocks.length, blocks.map((b) => b.item))
  process.exit(1)
}

let sort = 230
const values = blocks.map((b) => {
  const block = b.block.replace(/,\s*\n\s*\d+,\s*\n\s*true/, `,\n  ${sort},\n  true`)
  console.log(b.item, 'sort', sort)
  sort += 10
  return block
})

const sql = `-- Add 3 products reused from syk_gift_store catalog (Kickstart, Sony, YETI Stackable).

INSERT INTO syk_it_gifts_products (
  name,
  description,
  sku,
  item_number,
  price,
  price_by_size,
  image_url,
  available_sizes,
  size_chart_url,
  available_colors,
  sort_order,
  active
) VALUES
${values.join(',\n')}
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

const outPath = path.join(root, 'migrations', '05-syk-it-gifts-add-reused-products.sql')
fs.writeFileSync(outPath, sql)
console.log('Wrote', outPath)
