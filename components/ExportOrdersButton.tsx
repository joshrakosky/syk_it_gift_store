'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'
import { isSplitReportEmail } from '@/lib/budget'
import {
  FLEX_PROJECT,
  TENDERS_PROJECT,
  buildOrderDetailRows,
  buildProductCountRows,
  giftExportFilename,
} from '@/lib/export-orders'
import { fetchAllRows } from '@/lib/fetch-all-rows'
import { supabase } from '@/lib/supabase'
import type { Order, OrderItem, OrderWithItems } from '@/types'

const SHOW_EXPORT = process.env.NEXT_PUBLIC_SHOW_EXPORT !== 'false'
const EXPORT_PASSWORD = 'ADMIN'
const ACCENT = '#ffb81c'

export default function ExportOrdersButton() {
  const [loading, setLoading] = useState(false)
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')

  if (!SHOW_EXPORT) return null

  const closePasswordPrompt = () => {
    setShowPasswordPrompt(false)
    setPassword('')
    setPasswordError('')
  }

  const handleExportClick = () => {
    setPasswordError('')
    setShowPasswordPrompt(true)
  }

  const handlePasswordSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (password !== EXPORT_PASSWORD) {
      setPasswordError('Incorrect password. Please try again.')
      return
    }
    closePasswordPrompt()
    void exportToExcel()
  }

  const exportToExcel = async () => {
    try {
      setLoading(true)

      const orders = await fetchAllRows<Order>((from, to) =>
        supabase
          .from('syk_it_gifts_orders')
          .select('*')
          .order('created_at', { ascending: false })
          .range(from, to)
      )

      const items = await fetchAllRows<OrderItem>((from, to) =>
        supabase
          .from('syk_it_gifts_order_items')
          .select('*')
          .order('created_at', { ascending: true })
          .range(from, to)
      )

      const itemsByOrder = new Map<string, OrderItem[]>()
      for (const item of items) {
        const list = itemsByOrder.get(item.order_id) ?? []
        list.push(item)
        itemsByOrder.set(item.order_id, list)
      }

      const ordersWithItems: OrderWithItems[] = orders.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
      }))

      // Split Order Details by project. Raluca's single $400 order is mirrored 50/50 onto both sheets.
      const splitOrders = ordersWithItems.filter((o) => isSplitReportEmail(o.email))
      const flexOrders = ordersWithItems.filter(
        (o) => o.project === FLEX_PROJECT && !isSplitReportEmail(o.email)
      )
      const tendersOrders = ordersWithItems.filter(
        (o) => o.project === TENDERS_PROJECT && !isSplitReportEmail(o.email)
      )

      const flexRows = [
        ...buildOrderDetailRows(flexOrders),
        ...buildOrderDetailRows(splitOrders, {
          projectOverride: FLEX_PROJECT,
          amountScale: 0.5,
        }),
      ]
      const tendersRows = [
        ...buildOrderDetailRows(tendersOrders),
        ...buildOrderDetailRows(splitOrders, {
          projectOverride: TENDERS_PROJECT,
          amountScale: 0.5,
        }),
      ]

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(flexRows),
        'Order Details - Flex'
      )
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(tendersRows),
        'Order Details - Tenders'
      )
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(buildProductCountRows(ordersWithItems)),
        'Product Counts'
      )
      XLSX.writeFile(workbook, giftExportFilename())
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={handleExportClick}
        disabled={loading}
        className="fixed top-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full text-gray-900 shadow-md hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ backgroundColor: ACCENT }}
        title="Export all orders to Excel"
        aria-label="Export orders"
      >
        {loading ? (
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        )}
      </button>

      {showPasswordPrompt && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          onClick={closePasswordPrompt}
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Export Orders</h2>
              <button
                type="button"
                onClick={closePasswordPrompt}
                className="text-2xl font-bold text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <p className="mb-4 text-sm text-gray-600">
              Enter the admin password to export Order Details (Flex + Tenders) and Product Counts.
            </p>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label htmlFor="export-password" className="mb-1 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="export-password"
                  type="password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setPasswordError('')
                  }}
                  autoFocus
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#ffb81c]"
                  placeholder="Enter password"
                />
                {passwordError && <p className="mt-2 text-sm text-red-600">{passwordError}</p>}
              </div>

              <button
                type="submit"
                className="w-full rounded-md py-2 px-4 font-medium text-gray-900 transition-colors hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#ffb81c] focus:ring-offset-2"
                style={{ backgroundColor: ACCENT }}
              >
                Export
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
