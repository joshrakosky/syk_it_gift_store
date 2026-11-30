// Types for the Stryker IT gift store (multi-item cart + international shipping).

/** One line in the session cart (color/size variants are separate lines). */
export interface CartLine {
  productId: string
  name: string
  sku: string
  imageUrl: string
  color?: string
  size?: string
  unitPrice: number
  qty: number
}

export type AddressType = 'home' | 'business'

/** User-entered fields on /shipping (sessionStorage). */
export interface ShippingInfo {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  address2: string
  city: string
  state: string
  zip: string
  country: string
  addressType: AddressType
  vatEori: string
}

/** Row in syk_it_gifts_orders. */
export interface Order {
  id: string
  order_number: string
  email: string
  /** Flex Swag Tracker | Tenders Swag Tracker — used for invoicing + export split. */
  project: string
  first_name: string
  last_name: string
  shipping_name: string
  shipping_address: string
  shipping_address2?: string | null
  shipping_city: string
  shipping_state?: string | null
  shipping_zip: string
  shipping_country: string
  shipping_phone: string
  shipping_email: string
  address_type: AddressType
  vat_eori?: string | null
  budget_limit: number | string
  order_total: number | string
  created_at: string
}

/** Row in syk_it_gifts_order_items. */
export interface OrderItem {
  id: string
  order_id: string
  product_id?: string | null
  product_name: string
  sku: string
  /** Vendor item # for production export (not shown on storefront). */
  item_number?: string | null
  color?: string | null
  size?: string | null
  unit_price: number | string
  quantity: number
  line_total: number | string
  created_at: string
}

export interface OrderWithItems extends Order {
  items: OrderItem[]
}
