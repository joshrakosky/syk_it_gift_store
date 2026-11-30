/**
 * Creates a fill-in spreadsheet for IT gift products not yet in the catalog.
 * Columns match the gift-store seed pattern; colors come from thumbnail filenames.
 */
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const rows = [
  {
    Name: 'Mercer+Mettle Everyday Performance Polo',
    'Item #': '',
    SKU: '',
    Price: '',
    Size: 'XS-4XL',
    Notes: 'Fill Item # + SKU (e.g. MM1000). Images: {SKU}_{ColorSlug}.jpg',
  },
  {
    Name: 'TravisMathew Onward 1/4-Zip',
    'Item #': '',
    SKU: '',
    Price: '',
    Size: 'XS-4XL',
    Notes: 'Fill Item # + SKU. Confirm size run.',
  },
  {
    Name: 'OGIO Regain 1/4-Zip',
    'Item #': 'OG172',
    SKU: 'SYKIT-AP-OG172',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: "OGIO Women's Regain 1/2-Zip",
    'Item #': 'LOG172',
    SKU: 'SYKIT-AP-LOG172',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: 'Port Authority Accord Microfleece Jacket',
    'Item #': 'F151',
    SKU: 'SYKIT-AP-F151',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: "Port Authority Women's Accord Microfleece Jacket",
    'Item #': 'L151',
    SKU: 'SYKIT-AP-L151',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: 'Port Authority Collective Smooth Fleece Jacket',
    'Item #': 'F904',
    SKU: 'SYKIT-AP-F904',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: "Port Authority Women's Collective Smooth Fleece Jacket",
    'Item #': 'L904',
    SKU: 'SYKIT-AP-L904',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: 'OGIO Transcend Full-Zip',
    'Item #': 'OG860',
    SKU: 'SYKIT-AP-OG860',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: "OGIO Women's Transcend Full-Zip",
    'Item #': 'LOG860',
    SKU: 'SYKIT-AP-LOG860',
    Price: '',
    Size: 'XS-4XL',
    Notes: '',
  },
  {
    Name: 'mophie Power Boost 20,000 mAh Power Bank with USB-C Port',
    'Item #': '7124-15BK',
    SKU: 'SYKIT-PR-712415',
    Price: '',
    Size: 'OSFA',
    Notes: 'Hard good — OSFA = no size picker. Color from thumbnail name.',
  },
]

const wb = XLSX.utils.book_new()
const ws = XLSX.utils.json_to_sheet(rows, {
  header: ['Name', 'Item #', 'SKU', 'Price', 'Size', 'Notes'],
})
ws['!cols'] = [
  { wch: 58 },
  { wch: 14 },
  { wch: 22 },
  { wch: 10 },
  { wch: 10 },
  { wch: 60 },
]
XLSX.utils.book_append_sheet(wb, ws, 'Missing Products')

const desktop = path.join(process.env.USERPROFILE || '', 'Desktop', 'syk_it_gift_store_missing_products.xlsx')
const projectCopy = path.join(root, 'syk_it_gift_store_missing_products.xlsx')
XLSX.writeFile(wb, desktop)
XLSX.writeFile(wb, projectCopy)
console.log('Wrote', desktop)
console.log('Also', projectCopy)
