'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import CatalogImage from '@/components/CatalogImage'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import { formatPrice } from '@/lib/products'
import {
  cartTotal,
  clearCheckoutSession,
  getCart,
  getShipping,
  getUserProject,
  setOrderNumber,
} from '@/lib/session'
import { useRequireEmail } from '@/lib/use-require-email'
import type { CartLine, ShippingInfo } from '@/types'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

export default function ReviewPage() {
  const router = useRouter()
  const { email, project, ready: authReady } = useRequireEmail()
  const [cart, setCartState] = useState<CartLine[]>([])
  const [shipping, setShippingState] = useState<ShippingInfo | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authReady) return
    const cartData = getCart()
    const shippingData = getShipping()
    if (cartData.length === 0) {
      router.push('/products')
      return
    }
    if (!shippingData) {
      router.push('/shipping')
      return
    }
    setCartState(cartData)
    setShippingState(shippingData)
  }, [authReady, router])

  const handleSubmit = async () => {
    if (!shipping || cart.length === 0) return
    const orderProject = project || getUserProject()
    if (!orderProject) {
      setError('Missing project. Please sign in again.')
      return
    }
    setError('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: shipping.email,
          project: orderProject,
          firstName: shipping.firstName,
          lastName: shipping.lastName,
          phone: shipping.phone,
          address: shipping.address,
          address2: shipping.address2,
          city: shipping.city,
          state: shipping.state,
          zip: shipping.zip,
          country: shipping.country,
          addressType: shipping.addressType,
          vatEori: shipping.vatEori,
          items: cart.map((line) => ({
            productId: line.productId,
            sku: line.sku,
            color: line.color,
            size: line.size,
            quantity: line.qty,
          })),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit order')
      }

      const orderData = await response.json()
      setOrderNumber(orderData.order_number)
      clearCheckoutSession()
      router.push('/confirmation')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to submit order. Please try again.'
      setError(message)
      setSubmitting(false)
    }
  }

  if (!authReady || !email || !shipping || cart.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: BG }}>
        <p className="text-xl text-white">Loading...</p>
      </div>
    )
  }

  const total = cartTotal(cart)

  return (
    <div className="relative min-h-screen px-3 pb-10 pt-14 sm:px-4 sm:pt-12" style={{ backgroundColor: BG }}>
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 mx-auto max-w-3xl rounded-lg bg-white p-5 shadow-lg sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="font-display mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">Review Your Order</h1>
          <p className="text-gray-600">Confirm your gifts and shipping details before submitting</p>
          {project && (
            <p className="mt-2 text-sm text-gray-500">
              Project: <span className="font-medium text-gray-800">{project}</span>
            </p>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-6">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Items</h2>
          <div className="space-y-3">
            {cart.map((line) => (
              <div
                key={`${line.productId}|${line.color}|${line.size}`}
                className="flex gap-3 rounded-md border border-gray-100 p-3"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
                  <CatalogImage src={line.imageUrl} alt={line.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{line.name}</p>
                  <p className="text-sm text-gray-500">
                    {[line.color, line.size].filter(Boolean).join(' · ')}
                    {line.qty > 1 ? ` · Qty ${line.qty}` : ''}
                  </p>
                  <p className="text-sm text-gray-700">
                    {formatPrice(line.unitPrice)}
                    {line.qty > 1 ? ` × ${line.qty} = ${formatPrice(line.unitPrice * line.qty)}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-right font-semibold text-gray-900">
            Product total: {formatPrice(total)}
          </p>
        </section>

        <section className="mb-8 rounded-md bg-gray-50 p-4 text-sm text-gray-700">
          <h2 className="mb-2 text-lg font-semibold text-gray-900">Ship to</h2>
          <p className="font-medium text-gray-900">
            {shipping.firstName} {shipping.lastName}
          </p>
          <p>{shipping.address}</p>
          {shipping.address2 && <p>{shipping.address2}</p>}
          <p>
            {shipping.city}
            {shipping.state ? `, ${shipping.state}` : ''} {shipping.zip}
          </p>
          <p>{shipping.country}</p>
          <p className="mt-2">
            {shipping.phone} · {shipping.email}
          </p>
          <p className="mt-1 capitalize">
            {shipping.addressType} address
            {shipping.vatEori ? ` · VAT/EORI: ${shipping.vatEori}` : ''}
          </p>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => router.push('/shipping')}
            disabled={submitting}
            className="rounded-md border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-md px-6 py-3 font-medium text-gray-900 hover:opacity-90 disabled:opacity-50 sm:flex-1"
            style={{ backgroundColor: ACCENT }}
          >
            {submitting ? 'Submitting...' : 'Submit order'}
          </button>
        </div>
      </div>
    </div>
  )
}
