// Excel builders: Order Details split by project + combined Product Counts.

import { formatPrice } from '@/lib/products'
import type { OrderItem, OrderWithItems } from '@/types'

export const FLEX_PROJECT = 'Flex Swag Tracker'
export const TENDERS_PROJECT = 'Tenders Swag Tracker'

export type OrderDetailOptions = {
  /** Force Project column (used when mirroring a split-budget order onto both sheets). */
  projectOverride?: string
  /** Scale line/order dollar amounts (0.5 = half to each project for Raluca). */
  amountScale?: number
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function buildOrderDetailRows(orders: OrderWithItems[], options: OrderDetailOptions = {}) {
  const scale = options.amountScale ?? 1
  const rows: Record<string, string | number>[] = []

  for (const order of orders) {
    const items = order.items?.length ? order.items : [null]
    const orderTotal = round2(Number(order.order_total) * scale)
    for (const item of items) {
      const lineTotal = item ? round2(Number(item.line_total) * scale) : ''
      rows.push({
        'Order Number': order.order_number,
        Project: options.projectOverride ?? order.project ?? '',
        'Order Date': new Date(order.created_at).toLocaleDateString(),
        'First Name': order.first_name,
        'Last Name': order.last_name,
        Email: order.email,
        Phone: order.shipping_phone,
        'Shipping Name': order.shipping_name,
        'Shipping Address': order.shipping_address,
        'Address 2': order.shipping_address2 || '',
        City: order.shipping_city,
        State: order.shipping_state || '',
        'Postal / ZIP': order.shipping_zip,
        Country: order.shipping_country,
        'Address Type': order.address_type,
        'VAT / EORI': order.vat_eori || '',
        'Product Name': item?.product_name || '',
        Color: item?.color || '',
        Size: item?.size || '',
        SKU: item?.sku || '',
        'Item #': item?.item_number || '',
        'Unit Price': item ? formatPrice(Number(item.unit_price)) : '',
        Quantity: item?.quantity ?? '',
        'Line Total': item ? formatPrice(lineTotal as number) : '',
        'Order Total': formatPrice(orderTotal),
      })
    }
  }

  return rows
}

export function buildProductCountRows(orders: OrderWithItems[]) {
  // One row per product + color + size combo so production can filter/sort easily.
  const counts = new Map<
    string,
    {
      name: string
      color: string
      size: string
      sku: string
      itemNumber: string
      quantity: number
    }
  >()

  for (const order of orders) {
    for (const item of order.items ?? []) {
      const name = item.product_name
      const color = item.color || ''
      const size = item.size || ''
      const sku = item.sku
      const itemNumber = item.item_number || ''
      const key = `${sku}::${color}::${size}`
      const existing = counts.get(key)
      if (existing) {
        existing.quantity += item.quantity
      } else {
        counts.set(key, { name, color, size, sku, itemNumber, quantity: item.quantity })
      }
    }
  }

  return Array.from(counts.values())
    .sort(
      (a, b) =>
        a.name.localeCompare(b.name) ||
        a.color.localeCompare(b.color) ||
        a.size.localeCompare(b.size) ||
        a.sku.localeCompare(b.sku)
    )
    .map((row) => ({
      'Product Name': row.name,
      Color: row.color,
      Size: row.size,
      SKU: row.sku,
      'Item #': row.itemNumber,
      Quantity: row.quantity,
    }))
}

export function giftExportFilename(date = new Date()): string {
  return `syk-it-gifts-orders-${date.toISOString().split('T')[0]}.xlsx`
}

export type { OrderItem }
