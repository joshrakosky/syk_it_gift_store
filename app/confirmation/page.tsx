'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import { clearFullSession, getOrderNumber } from '@/lib/session'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

export default function ConfirmationPage() {
  const router = useRouter()
  const [orderNumber, setOrderNumberState] = useState('')

  useEffect(() => {
    const orderNum = getOrderNumber()
    if (!orderNum) {
      router.push('/')
      return
    }
    setOrderNumberState(orderNum)
  }, [router])

  const handleClose = () => {
    clearFullSession()
    router.push('/')
  }

  if (!orderNumber) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: BG }}>
        <p className="text-xl text-white">Loading...</p>
      </div>
    )
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center px-3 py-14 sm:px-4"
      style={{ backgroundColor: BG }}
    >
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 w-full max-w-md rounded-lg bg-white p-6 text-center shadow-lg sm:p-8">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 transition-colors hover:text-gray-600 focus:outline-none"
          aria-label="Close"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-6">
          <div
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-gray-900"
            style={{ backgroundColor: ACCENT }}
          >
            ✓
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Order Confirmed</h1>
          <p className="text-gray-600">Thank you for your Stryker gift order</p>
        </div>

        <div className="mb-6 rounded-lg bg-gray-50 p-6">
          <p className="mb-2 text-sm text-gray-600">Your order number</p>
          <p className="text-2xl font-bold text-gray-900">{orderNumber}</p>
        </div>

        <p className="mb-6 text-sm text-gray-600">
          Screenshot this page or email yourself the order number below.
        </p>

        <a
          href={`mailto:?subject=Stryker IT Gift Store Order Confirmation - ${orderNumber}&body=Thank you for your order!%0D%0A%0D%0AYour Order Number: ${orderNumber}%0D%0A`}
          onClick={() => {
            setTimeout(() => clearFullSession(), 100)
          }}
          className="inline-block w-full rounded-md px-6 py-2 text-center font-medium text-gray-900 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#ffb81c] focus:ring-offset-2"
          style={{ backgroundColor: ACCENT }}
        >
          Email order confirmation
        </a>
      </div>
    </div>
  )
}
