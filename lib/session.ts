// Client-only session helpers for the Stryker IT gift store flow.
// Keys live in sessionStorage: email+project gate → cart → shipping → order number.

import type { CartLine, ShippingInfo } from '@/types'
import type { SwagProject } from '@/lib/allowlist'

const EMAIL_KEY = 'userEmail'
const PROJECT_KEY = 'userProject'
const CART_KEY = 'cart'
const SHIPPING_KEY = 'shipping'
const ORDER_KEY = 'orderNumber'

export function getUserEmail(): string | null {
  if (typeof window === 'undefined') return null
  const email = sessionStorage.getItem(EMAIL_KEY)
  return email && email.trim() ? email.trim().toLowerCase() : null
}

export function setUserEmail(email: string): void {
  sessionStorage.setItem(EMAIL_KEY, email.trim().toLowerCase())
}

export function getUserProject(): SwagProject | null {
  if (typeof window === 'undefined') return null
  const project = sessionStorage.getItem(PROJECT_KEY)
  if (project === 'Flex Swag Tracker' || project === 'Tenders Swag Tracker') {
    return project
  }
  return null
}

export function setUserProject(project: SwagProject): void {
  sessionStorage.setItem(PROJECT_KEY, project)
}

/** Stable cart line key so color/size variants do not collide. */
export function cartLineKey(line: Pick<CartLine, 'productId' | 'color' | 'size'>): string {
  return [line.productId, line.color || '', line.size || ''].join('|')
}

export function getCart(): CartLine[] {
  if (typeof window === 'undefined') return []
  const raw = sessionStorage.getItem(CART_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((row): row is CartLine => {
      return (
        !!row &&
        typeof row === 'object' &&
        typeof (row as CartLine).productId === 'string' &&
        typeof (row as CartLine).sku === 'string' &&
        typeof (row as CartLine).name === 'string' &&
        typeof (row as CartLine).unitPrice === 'number' &&
        typeof (row as CartLine).qty === 'number' &&
        (row as CartLine).qty > 0
      )
    })
  } catch {
    return []
  }
}

export function setCart(cart: CartLine[]): void {
  sessionStorage.setItem(CART_KEY, JSON.stringify(cart))
}

export function cartItemCount(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.qty, 0)
}

export function cartTotal(cart: CartLine[]): number {
  return Math.round(cart.reduce((sum, line) => sum + line.unitPrice * line.qty, 0) * 100) / 100
}

export function getShipping(): ShippingInfo | null {
  if (typeof window === 'undefined') return null
  const raw = sessionStorage.getItem(SHIPPING_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as ShippingInfo
  } catch {
    return null
  }
}

export function setShipping(shipping: ShippingInfo): void {
  sessionStorage.setItem(SHIPPING_KEY, JSON.stringify(shipping))
}

export function getOrderNumber(): string | null {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem(ORDER_KEY)
}

export function setOrderNumber(orderNumber: string): void {
  sessionStorage.setItem(ORDER_KEY, orderNumber)
}

/** Clear shopper cart + shipping after a successful submit (keep email/project until they leave). */
export function clearCheckoutSession(): void {
  sessionStorage.removeItem(CART_KEY)
  sessionStorage.removeItem(SHIPPING_KEY)
}

export function clearFullSession(): void {
  sessionStorage.removeItem(EMAIL_KEY)
  sessionStorage.removeItem(PROJECT_KEY)
  sessionStorage.removeItem(CART_KEY)
  sessionStorage.removeItem(SHIPPING_KEY)
  sessionStorage.removeItem(ORDER_KEY)
}
