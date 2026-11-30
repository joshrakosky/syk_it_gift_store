/**
 * One-shot bootstrap: allowlist from users xlsx + foundation catalog seed
 * from the sibling syk_gift_store catalog (9 products that already exist).
 */
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const require = createRequire(import.meta.url)
const XLSX = require('C:/Users/Josh/Desktop/apps/syk_gift_store/node_modules/xlsx')

// --- Allowlist from users xlsx ---
const wb = XLSX.readFile('C:/Users/Josh/Desktop/syk_it_gift_store_users.xlsx')
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' })

function normalizeCountry(raw) {
  const c = String(raw || '').trim()
  if (!c) return ''
  const map = {
    us: 'USA',
    usa: 'USA',
    uk: 'United Kingdom',
    'united kingdom': 'United Kingdom',
    sweeden: 'Sweden',
    sweden: 'Sweden',
    netherlands: 'Netherlands',
    india: 'India',
    hungary: 'Hungary',
    poland: 'Poland',
    'costa rica': 'Costa Rica',
    belgium: 'Belgium',
    france: 'France',
    germany: 'Germany',
    spain: 'Spain',
  }
  return map[c.toLowerCase()] || c
}

const entries = rows
  .map((r) => ({
    name: String(r.Name || '').trim(),
    email: String(r.Email || '').trim().toLowerCase(),
    project: String(r.Project || '').trim(),
    country: normalizeCountry(r.Country),
  }))
  .filter((e) => e.email && e.project)

entries.push({
  name: 'Josh Rakosky',
  email: 'josh.rakosky@proforma.com',
  project: 'Flex Swag Tracker',
  country: 'USA',
})

const allowlistTs = `// Hardcoded invite list for the Stryker IT gift store (shoppers + test admin).
// Project drives invoicing (Flex vs Tenders) and one-order-per-(email, project).

export type SwagProject = 'Flex Swag Tracker' | 'Tenders Swag Tracker'

export interface AllowlistEntry {
  name: string
  email: string
  project: SwagProject
  /** Prefill for shipping when known; empty means shopper picks at checkout. */
  country: string
}

export const ALLOWLIST: AllowlistEntry[] = [
${entries
  .map(
    (e) =>
      `  { name: ${JSON.stringify(e.name)}, email: ${JSON.stringify(e.email)}, project: ${JSON.stringify(e.project)} as SwagProject, country: ${JSON.stringify(e.country)} },`
  )
  .join('\n')}
]

export function normalizeEmail(email: string): string {
  return String(email).toLowerCase().trim()
}

export function isAllowlistedEmail(email: string): boolean {
  const normalized = normalizeEmail(email)
  return ALLOWLIST.some((entry) => entry.email === normalized)
}

export function getAllowlistEntries(email: string): AllowlistEntry[] {
  const normalized = normalizeEmail(email)
  return ALLOWLIST.filter((entry) => entry.email === normalized)
}

export function getAllowlistEntry(email: string, project?: string): AllowlistEntry | undefined {
  const matches = getAllowlistEntries(email)
  if (!matches.length) return undefined
  if (project) return matches.find((e) => e.project === project)
  return matches[0]
}

export function isValidProjectForEmail(email: string, project: string): boolean {
  return getAllowlistEntries(email).some((e) => e.project === project)
}

/** Internal test emails may place more than one order (one-order rule still applies to invitees). */
const MULTI_ORDER_TEST_EMAILS = new Set(['josh.rakosky@proforma.com'])

export function allowsMultipleOrders(email: string): boolean {
  return MULTI_ORDER_TEST_EMAILS.has(normalizeEmail(email))
}
`

fs.writeFileSync(path.join(root, 'lib', 'allowlist.ts'), allowlistTs)
console.log('Wrote allowlist with', entries.length, 'entries')

// --- Catalog seed: extract 9 products ---
const catalog = fs.readFileSync(
  'C:/Users/Josh/Desktop/apps/syk_gift_store/migrations/03-syk-gifts-catalog-from-sheet.sql',
  'utf8'
)

const keepItemNumbers = new Set([
  'EB558',
  'EB559',
  'NF0A88D4',
  'NF0A88D5',
  '74085',
  '74241',
  '7197-42',
  '91023',
  'NF0A8EZN',
])

const blockRegex =
  /\(\s*\n\s*'((?:[^']|'')*)',\s*\n\s*(NULL|'[^']*'),\s*\n\s*'([^']+)',\s*\n\s*'([^']+)',[\s\S]*?\n\s*true\s*\n\)/g
const blocks = []
let m
while ((m = blockRegex.exec(catalog)) !== null) {
  const itemNumber = m[4]
  if (keepItemNumbers.has(itemNumber)) {
    let block = m[0]
    block = block.replace(/SYK-/g, 'SYKIT-')
    blocks.push({ itemNumber, block })
  }
}

console.log(
  'Matched products:',
  blocks.map((b) => b.itemNumber).join(', ')
)
if (blocks.length !== 9) {
  console.error('Expected 9 products, got', blocks.length)
  process.exit(1)
}

const reordered = blocks.map((b, i) => {
  return b.block.replace(/,\s*\n\s*\d+,\s*\n\s*true/, `,\n  ${(i + 1) * 10},\n  true`)
})

const insertHeader = `INSERT INTO syk_it_gifts_products (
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
`

const seedSql = `-- Foundation catalog for Stryker IT gift store (products already in syk_gift_store).
-- Missing apparel/power items will be added in a later seed once pricing/images arrive.

${insertHeader}${reordered.join(',\n')}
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

fs.writeFileSync(path.join(root, 'migrations', '02-syk-it-gifts-seed-products.sql'), seedSql)
console.log('Wrote seed SQL')
