// Stryker IT gift catalog helpers. Products live in syk_it_gifts_products.
// Placeholder images reuse /public/images until the real spreadsheet art lands.

import { supabase } from '@/lib/supabase'

export interface ProductColor {
  name: string
  sku: string
  image_url: string
}

export interface GiftProduct {
  id: string
  name: string
  description: string | null
  sku: string
  /** Vendor item # — export/reporting only, not shown on the storefront. */
  item_number: string | null
  price: number
  /** Size-specific prices from the spreadsheet, e.g. { "2XL": 72, "3XL": 74 }. */
  price_by_size: Record<string, number> | null
  image_url: string | null
  available_sizes: string[] | null
  size_chart_url: string | null
  available_colors: ProductColor[] | null
  sort_order: number
  active: boolean
}

function parseColors(value: unknown): ProductColor[] | null {
  if (!Array.isArray(value) || value.length === 0) return null
  const colors: ProductColor[] = []
  for (const entry of value) {
    if (
      entry &&
      typeof entry === 'object' &&
      'name' in entry &&
      'sku' in entry &&
      typeof entry.name === 'string' &&
      typeof entry.sku === 'string'
    ) {
      colors.push({
        name: entry.name,
        sku: entry.sku,
        image_url: 'image_url' in entry && typeof entry.image_url === 'string' ? entry.image_url : '',
      })
    }
  }
  return colors.length > 0 ? colors : null
}

function parsePriceBySize(value: unknown): Record<string, number> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const mapped: Record<string, number> = {}
  for (const [size, amount] of Object.entries(value as Record<string, unknown>)) {
    const price = Number(amount)
    if (!Number.isNaN(price)) mapped[size] = price
  }
  return Object.keys(mapped).length > 0 ? mapped : null
}

export function toGiftProduct(row: Record<string, unknown>): GiftProduct {
  return {
    id: String(row.id),
    name: String(row.name),
    description: typeof row.description === 'string' ? row.description : null,
    sku: String(row.sku),
    item_number: typeof row.item_number === 'string' ? row.item_number : null,
    price: Number(row.price),
    price_by_size: parsePriceBySize(row.price_by_size),
    image_url: typeof row.image_url === 'string' ? row.image_url : null,
    available_sizes: Array.isArray(row.available_sizes)
      ? row.available_sizes.filter((size): size is string => typeof size === 'string')
      : null,
    size_chart_url: typeof row.size_chart_url === 'string' ? row.size_chart_url : null,
    available_colors: parseColors(row.available_colors),
    sort_order: Number(row.sort_order ?? 0),
    active: Boolean(row.active),
  }
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

/** Card price: base, or a range when larger sizes cost more. */
export function formatCatalogPrice(product: GiftProduct): string {
  const extras = product.price_by_size ? Object.values(product.price_by_size) : []
  const highest = extras.length ? Math.max(product.price, ...extras) : product.price
  if (highest !== product.price) {
    return `${formatPrice(product.price)} – ${formatPrice(highest)}`
  }
  return formatPrice(product.price)
}

export function getPriceForSize(product: GiftProduct, size?: string): number {
  if (size && product.price_by_size?.[size] != null) {
    return product.price_by_size[size]
  }
  return product.price
}

/** Lowest list price for a product (base size). Used to hide items over remaining budget. */
export function getMinPrice(product: GiftProduct): number {
  return product.price
}

export function productRequiresSize(product: GiftProduct): boolean {
  return (product.available_sizes?.length ?? 0) > 0
}

export function productRequiresColor(product: GiftProduct): boolean {
  return (product.available_colors?.length ?? 0) > 0
}

// Categories used by this IT catalog (Drinkware restored for YETI + Owala).
export const PRODUCT_STYLES = ["Men's", "Women's", 'Bags', 'Electronics', 'Drinkware'] as const

export type ProductStyle = (typeof PRODUCT_STYLES)[number]

/** Classify from the product name so we do not need a DB style column yet. */
export function getProductStyle(product: GiftProduct): ProductStyle {
  const name = product.name.toLowerCase()
  if (/\bwom[ae]n['’]?s?\b/.test(name)) return "Women's"
  // Soft kits / weekenders count as bags even when the name omits "duffel" / "backpack".
  if (
    /\b(backpack|duffel|duffle|tote|travel pack|travel bag|garment|weekender|to-?go kit|wellness)\b/.test(
      name
    )
  ) {
    return 'Bags'
  }
  if (/\b(earbud|earbuds|speaker|power bank|power boost)\b/.test(name)) return 'Electronics'
  if (/\b(tumbler|bottle|cup|mug|pint|freesip|rambler)\b/.test(name)) return 'Drinkware'
  if (
    /\b(jacket|vest|soft.?shell|rain|wind|polo|fleece|1\/4-?zip|1\/2-?zip|full-?zip|quarter.?zip)\b/.test(
      name
    )
  ) {
    return "Men's"
  }
  // Default sized apparel without Women's in the name lands in Men's.
  if (product.available_sizes && product.available_sizes.length > 1) return "Men's"
  return 'Electronics'
}

/** Filter chips: only styles that actually have at least one product. */
export function stylesPresentInCatalog(products: GiftProduct[]): ProductStyle[] {
  const present = new Set(products.map(getProductStyle))
  return PRODUCT_STYLES.filter((style) => present.has(style))
}

function catalogGridRank(style: ProductStyle): number {
  return PRODUCT_STYLES.indexOf(style)
}

export function sortCatalogForGrid(products: GiftProduct[]): GiftProduct[] {
  return [...products].sort((a, b) => {
    const rankDiff = catalogGridRank(getProductStyle(a)) - catalogGridRank(getProductStyle(b))
    if (rankDiff !== 0) return rankDiff
    return a.sort_order - b.sort_order
  })
}

export function getProductColor(product: GiftProduct, colorName: string): ProductColor | undefined {
  return product.available_colors?.find((color) => color.name === colorName)
}

export function previewImage(product: GiftProduct, colorName?: string): string {
  if (colorName) {
    const match = getProductColor(product, colorName)
    if (match?.image_url) return match.image_url
  }
  if (product.available_colors?.[0]?.image_url) return product.available_colors[0].image_url
  return product.image_url || '/file.svg'
}

export async function fetchActiveProducts(): Promise<GiftProduct[]> {
  const { data, error } = await supabase
    .from('syk_it_gifts_products')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })

  if (error) throw error
  return sortCatalogForGrid((data ?? []).map((row) => toGiftProduct(row as Record<string, unknown>)))
}

export async function fetchProductById(id: string): Promise<GiftProduct | null> {
  const { data, error } = await supabase
    .from('syk_it_gifts_products')
    .select('*')
    .eq('id', id)
    .eq('active', true)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return toGiftProduct(data as Record<string, unknown>)
}
