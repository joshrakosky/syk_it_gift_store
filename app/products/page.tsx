'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import CatalogImage from '@/components/CatalogImage'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import { budgetForEmail, canAfford, remainingBudget } from '@/lib/budget'
import {
  fetchActiveProducts,
  formatCatalogPrice,
  formatPrice,
  getMinPrice,
  getPriceForSize,
  getProductColor,
  getProductStyle,
  previewImage,
  productRequiresColor,
  productRequiresSize,
  stylesPresentInCatalog,
  type GiftProduct,
  type ProductStyle,
} from '@/lib/products'
import {
  cartItemCount,
  cartLineKey,
  cartTotal,
  getCart,
  setCart,
} from '@/lib/session'
import { useRequireEmail } from '@/lib/use-require-email'
import type { CartLine } from '@/types'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

type CardSelection = { color: string; size: string }

export default function ProductsPage() {
  const router = useRouter()
  const { email, ready: authReady } = useRequireEmail()
  const [products, setProducts] = useState<GiftProduct[]>([])
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selections, setSelections] = useState<Record<string, CardSelection>>({})
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [styleFilter, setStyleFilter] = useState<ProductStyle | ''>('')
  const [cart, setCartState] = useState<CartLine[]>([])
  const [showCart, setShowCart] = useState(false)
  // Qty chosen in the product modal (reset to 1 each time a card opens).
  const [addQty, setAddQty] = useState(1)

  useEffect(() => {
    if (!authReady) return
    setCartState(getCart())
  }, [authReady])

  useEffect(() => {
    if (!authReady) return
    let cancelled = false
    fetchActiveProducts()
      .then((rows) => {
        if (!cancelled) setProducts(rows)
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Failed to load products'
        if (!cancelled) setLoadError(message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authReady])

  // Raluca (dual-project) gets $400; everyone else $200.
  const budget = budgetForEmail(email)
  const spent = cartTotal(cart)
  const remaining = remainingBudget(spent, budget)
  const activeProduct = products.find((product) => product.id === activeId) ?? null
  const pick = activeId ? selections[activeId] : undefined
  const activeColorName = activeProduct
    ? pick?.color || activeProduct.available_colors?.[0]?.name
    : undefined

  const updateSelection = (productId: string, patch: Partial<CardSelection>) => {
    setSelections((prev) => {
      const current = prev[productId] ?? { color: '', size: '' }
      return { ...prev, [productId]: { ...current, ...patch } }
    })
    setError('')
  }

  const openProduct = (product: GiftProduct) => {
    setError('')
    setAddQty(1)
    if (productRequiresColor(product) && !selections[product.id]?.color) {
      updateSelection(product.id, { color: product.available_colors![0].name })
    }
    setActiveId(product.id)
  }

  const closeProduct = () => {
    setActiveId(null)
    setAddQty(1)
    setError('')
  }

  const persistCart = (next: CartLine[]) => {
    setCart(next)
    setCartState(next)
  }

  const handleAddToCart = () => {
    if (!activeProduct) return
    const current = selections[activeProduct.id] ?? { color: '', size: '' }
    const needsColor = productRequiresColor(activeProduct)
    const needsSize = productRequiresSize(activeProduct)
    const colorMatch = needsColor ? getProductColor(activeProduct, current.color) : undefined

    if (needsColor && !colorMatch) {
      setError('Please choose a color')
      return
    }
    if (needsSize && !current.size) {
      setError('Please choose a size')
      return
    }

    const unitPrice = getPriceForSize(activeProduct, needsSize ? current.size : undefined)
    const qty = Math.max(1, Math.floor(addQty) || 1)
    const lineCost = Math.round(unitPrice * qty * 100) / 100
    if (!canAfford(spent, lineCost, budget)) {
      setError(
        `Adding ${qty} would exceed your ${formatPrice(budget)} budget. Try a lower quantity.`
      )
      return
    }

    const line: CartLine = {
      productId: activeProduct.id,
      name: activeProduct.name,
      sku: activeProduct.sku,
      imageUrl: previewImage(activeProduct, current.color),
      size: needsSize ? current.size : undefined,
      color: needsColor ? current.color : undefined,
      unitPrice,
      qty,
    }

    const key = cartLineKey(line)
    const existing = cart.find((row) => cartLineKey(row) === key)
    let next: CartLine[]
    if (existing) {
      next = cart.map((row) =>
        cartLineKey(row) === key ? { ...row, qty: row.qty + qty } : row
      )
    } else {
      next = [...cart, line]
    }

    persistCart(next)
    setError('')
    closeProduct()
  }

  /** Max units of the open product that still fit the remaining budget. */
  const maxAffordableQty = (() => {
    if (!activeProduct) return 1
    const unitPrice = getPriceForSize(
      activeProduct,
      productRequiresSize(activeProduct) ? pick?.size : undefined
    )
    if (unitPrice <= 0) return 99
    return Math.max(1, Math.floor(remaining / unitPrice + 0.001))
  })()

  // If size/price changes and qty no longer fits, pull it back down.
  useEffect(() => {
    if (activeId && addQty > maxAffordableQty) {
      setAddQty(maxAffordableQty)
    }
  }, [activeId, addQty, maxAffordableQty])

  const updateQty = (key: string, qty: number) => {
    if (qty <= 0) {
      persistCart(cart.filter((row) => cartLineKey(row) !== key))
      return
    }
    const target = cart.find((row) => cartLineKey(row) === key)
    if (!target) return
    const delta = (qty - target.qty) * target.unitPrice
    if (delta > 0 && !canAfford(spent, delta, budget)) {
      setError(`That quantity would exceed your ${formatPrice(budget)} budget.`)
      return
    }
    persistCart(cart.map((row) => (cartLineKey(row) === key ? { ...row, qty } : row)))
    setError('')
  }

  const handleContinue = () => {
    if (cart.length === 0) {
      setError('Add at least one product to continue')
      return
    }
    if (spent > budget) {
      setError(`Cart total exceeds the ${formatPrice(budget)} budget`)
      return
    }
    router.push('/shipping')
  }

  // Hide empty category chips (e.g. Drinkware) when this catalog has no matching SKUs.
  const availableStyles = useMemo(() => stylesPresentInCatalog(products), [products])

  // Only show items that still fit the remaining budget so shoppers can max spend easily.
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      if (getMinPrice(product) > remaining + 0.001) return false
      if (styleFilter && getProductStyle(product) !== styleFilter) return false
      if (!query) return true
      const colorNames = (product.available_colors ?? []).map((color) => color.name).join(' ')
      const haystack = `${product.name} ${product.sku} ${colorNames}`.toLowerCase()
      return haystack.includes(query)
    })
  }, [products, search, styleFilter, remaining])

  if (!authReady || !email) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: BG }}>
        <p className="text-xl text-white">Loading...</p>
      </div>
    )
  }

  return (
    <div
      className="relative flex h-[100dvh] flex-col overflow-hidden px-3 pt-14 sm:px-4 sm:pt-10"
      style={{ backgroundColor: BG }}
    >
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
        {/* Frozen controls — title, nav, budget, search/filters stay put while products scroll. */}
        <div className="shrink-0 pb-3" style={{ backgroundColor: BG }}>
          <div className="mb-4 text-center sm:mb-5">
            <h1 className="font-display mb-2 text-2xl font-bold text-white sm:text-3xl md:text-4xl">
              Choose Your Gifts
            </h1>
            <p className="text-sm text-white/80 sm:text-base">
              Select products within your {formatPrice(budget)} budget
            </p>
          </div>

          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <button
              type="button"
              onClick={() => router.push('/instructions')}
              className="w-full rounded-md border border-white/40 px-4 py-2.5 font-medium !text-white hover:bg-white/10 sm:w-auto sm:px-5"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={cart.length === 0}
              className="w-full rounded-md px-4 py-2.5 font-medium !text-gray-900 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-5"
              style={{ backgroundColor: ACCENT }}
            >
              Continue to shipping →
            </button>
          </div>

          <div className="mb-3 rounded-lg bg-white/10 p-3 text-white backdrop-blur-sm sm:mb-4 sm:p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                Spent: <strong>{formatPrice(spent)}</strong>
              </span>
              <span>
                Remaining: <strong>{formatPrice(remaining)}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowCart(true)}
                className="rounded-md px-3 py-1.5 font-medium !text-gray-900"
                style={{ backgroundColor: ACCENT }}
              >
                Cart ({cartItemCount(cart)})
              </button>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (spent / budget) * 100)}%`,
                  backgroundColor: ACCENT,
                }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-md border border-gray-300 px-4 py-3 sm:max-w-xs sm:py-2"
            />
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
              <button
                type="button"
                onClick={() => setStyleFilter('')}
                className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium ${
                  !styleFilter ? 'bg-[#ffb81c] !text-gray-900' : 'bg-white/10 !text-white'
                }`}
              >
                All
              </button>
              {availableStyles.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setStyleFilter(style)}
                  className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium ${
                    styleFilter === style ? 'bg-[#ffb81c] !text-gray-900' : 'bg-white/10 !text-white'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable product grid only */}
        <div className="min-h-0 flex-1 overflow-y-auto pb-6">
          {loading && <p className="text-center text-white">Loading products...</p>}
          {loadError && <p className="text-center text-red-300">{loadError}</p>}

          {!loading && !loadError && visibleProducts.length === 0 && (
            <div className="mb-4 rounded-lg bg-white p-8 text-center text-gray-700">
              <p className="font-medium text-gray-900">
                {remaining <= 0
                  ? 'Your budget is fully used — open the cart to review or continue to shipping.'
                  : 'No products fit your remaining budget or current filters.'}
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Remaining: {formatPrice(remaining)}
              </p>
            </div>
          )}

          {!loading && !loadError && visibleProducts.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => openProduct(product)}
                  className="group rounded-lg bg-white p-2 text-left shadow-lg transition-shadow duration-200 hover:shadow-[0_0_22px_rgba(255,184,28,0.55)] focus:outline-none focus:ring-4 focus:ring-[#ffb81c] sm:p-3"
                >
                  <h2 className="font-display mb-2 min-h-[2.5rem] text-xs font-bold leading-snug text-gray-900 sm:text-sm">
                    {product.name}
                  </h2>
                  <div className="aspect-square w-full overflow-hidden rounded-md bg-gray-100">
                    <CatalogImage
                      src={previewImage(product)}
                      fallbacks={(product.available_colors ?? []).map((color) => color.image_url)}
                      alt={product.name}
                      className="block h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-700">{formatCatalogPrice(product)}</p>
                </button>
              ))}
            </div>
          )}

          {error && !activeProduct && (
            <p className="mt-4 text-center text-sm text-red-300">{error}</p>
          )}
        </div>
      </div>

      {/* Product detail modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          onClick={closeProduct}
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-4 shadow-xl sm:rounded-lg sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-gray-900 sm:text-xl">
                {activeProduct.name}
              </h2>
              <button
                type="button"
                onClick={closeProduct}
                className="min-h-11 min-w-11 text-2xl leading-none text-gray-500"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="mb-4 aspect-square max-h-[40vh] overflow-hidden rounded-md bg-gray-100 sm:max-h-none">
              <CatalogImage
                src={previewImage(activeProduct, activeColorName)}
                alt={activeProduct.name}
                className="h-full w-full object-contain"
              />
            </div>
            {activeProduct.description && (
              <p className="mb-4 text-sm text-gray-600">{activeProduct.description}</p>
            )}
            <p className="mb-4 font-semibold text-gray-900">
              {formatPrice(
                getPriceForSize(
                  activeProduct,
                  productRequiresSize(activeProduct) ? pick?.size : undefined
                )
              )}
              {addQty > 1 && (
                <span className="ml-2 text-sm font-normal text-gray-600">
                  × {addQty} ={' '}
                  {formatPrice(
                    getPriceForSize(
                      activeProduct,
                      productRequiresSize(activeProduct) ? pick?.size : undefined
                    ) * addQty
                  )}
                </span>
              )}
            </p>

            {productRequiresColor(activeProduct) && (
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-gray-700">Color</p>
                <div className="flex flex-wrap gap-2">
                  {activeProduct.available_colors!.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => updateSelection(activeProduct.id, { color: color.name })}
                      className={`rounded-md border px-3 py-2 text-sm font-medium text-gray-900 ${
                        pick?.color === color.name
                          ? 'border-[#ffb81c] bg-[#ffb81c]/25'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {productRequiresSize(activeProduct) && (
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-gray-700">Size</p>
                <div className="flex flex-wrap gap-2">
                  {activeProduct.available_sizes!.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => updateSelection(activeProduct.id, { size })}
                      className={`min-w-11 rounded-md border px-3 py-2 text-sm font-medium text-gray-900 ${
                        pick?.size === size
                          ? 'border-[#ffb81c] bg-[#ffb81c]/25'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty stepper — budget-capped so shoppers can add multiples of one SKU. */}
            <div className="mb-4">
              <label htmlFor="add-qty" className="mb-2 block text-sm font-medium text-gray-700">
                Quantity
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="flex h-11 w-11 items-center justify-center rounded-md border border-gray-300 text-lg font-medium text-gray-900"
                  onClick={() => setAddQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  id="add-qty"
                  type="number"
                  min={1}
                  max={maxAffordableQty}
                  value={addQty}
                  onChange={(e) => {
                    const next = Math.floor(Number(e.target.value))
                    if (!Number.isFinite(next)) {
                      setAddQty(1)
                      return
                    }
                    setAddQty(Math.min(maxAffordableQty, Math.max(1, next)))
                    setError('')
                  }}
                  className="w-20 rounded-md border border-gray-300 px-3 py-2 text-center font-medium text-gray-900"
                />
                <button
                  type="button"
                  className="flex h-11 w-11 items-center justify-center rounded-md border border-gray-300 text-lg font-medium text-gray-900 disabled:opacity-40"
                  onClick={() => setAddQty((q) => Math.min(maxAffordableQty, q + 1))}
                  disabled={addQty >= maxAffordableQty}
                  aria-label="Increase quantity"
                >
                  +
                </button>
                <span className="text-xs text-gray-500">Up to {maxAffordableQty} in budget</span>
              </div>
            </div>

            {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full rounded-md py-3 font-medium text-gray-900 hover:opacity-90"
              style={{ backgroundColor: ACCENT }}
            >
              Add {addQty > 1 ? `${addQty} to cart` : 'to cart'}
            </button>
          </div>
        </div>
      )}

      {/* Cart drawer — full-width sheet on phones */}
      {showCart && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch"
          onClick={() => setShowCart(false)}
          style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
        >
          <div
            className="flex h-[90vh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-xl sm:h-full sm:rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="font-display text-lg font-bold text-gray-900">Your cart</h2>
              <button
                type="button"
                onClick={() => setShowCart(false)}
                className="min-h-11 min-w-11 text-2xl text-gray-500"
                aria-label="Close cart"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 && <p className="text-gray-600">Cart is empty.</p>}
              {cart.map((line) => {
                const key = cartLineKey(line)
                return (
                  <div key={key} className="mb-4 flex gap-3 border-b border-gray-100 pb-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
                      <CatalogImage
                        src={line.imageUrl}
                        alt={line.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{line.name}</p>
                      <p className="text-xs text-gray-500">
                        {[line.color, line.size].filter(Boolean).join(' · ')}
                      </p>
                      <p className="text-sm text-gray-700">{formatPrice(line.unitPrice)}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="flex h-10 w-10 items-center justify-center rounded border border-gray-300 text-gray-800"
                          onClick={() => updateQty(key, line.qty - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm text-gray-900">{line.qty}</span>
                        <button
                          type="button"
                          className="flex h-10 w-10 items-center justify-center rounded border border-gray-300 text-gray-800"
                          onClick={() => updateQty(key, line.qty + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <p className="mb-3 text-sm text-gray-700">
                Total: <strong>{formatPrice(spent)}</strong> · Remaining:{' '}
                <strong>{formatPrice(remaining)}</strong>
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowCart(false)
                  handleContinue()
                }}
                disabled={cart.length === 0}
                className="w-full rounded-md py-3 font-medium text-gray-900 disabled:opacity-50"
                style={{ backgroundColor: ACCENT }}
              >
                Continue to shipping →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
