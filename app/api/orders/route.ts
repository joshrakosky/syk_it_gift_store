import { NextRequest, NextResponse } from 'next/server'
import {
  allowsMultipleOrders,
  getAllowlistEntries,
  isAllowlistedEmail,
  normalizeEmail,
  type SwagProject,
} from '@/lib/allowlist'
import { budgetForEmail, isSplitReportEmail } from '@/lib/budget'
import {
  getPriceForSize,
  getProductColor,
  productRequiresColor,
  productRequiresSize,
  toGiftProduct,
} from '@/lib/products'
import { DEFAULT_SHIPPING_COUNTRY, stateRequiredForCountry } from '@/lib/shipping'
import { supabase } from '@/lib/supabase'

function supabaseMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  if (error instanceof Error) return error.message
  return 'Failed to create order'
}

interface IncomingItem {
  productId?: string
  sku?: string
  color?: string
  size?: string
  quantity?: number
}

// Sequential order numbers: SYKIT-001, SYKIT-002, ...
async function generateOrderNumber(): Promise<string> {
  const { data: orders, error } = await supabase
    .from('syk_it_gifts_orders')
    .select('order_number')
    .order('created_at', { ascending: false })
    .limit(1)

  if (error) {
    console.error('Error fetching last order number:', error)
    throw error
  }

  if (!orders || orders.length === 0) {
    return 'SYKIT-001'
  }

  const match = String(orders[0].order_number).match(/SYKIT-(\d+)/i)
  if (match) {
    const nextNumber = parseInt(match[1], 10) + 1
    return `SYKIT-${String(nextNumber).padStart(3, '0')}`
  }

  return 'SYKIT-001'
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json(
        {
          error:
            'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then redeploy.',
        },
        { status: 500 }
      )
    }

    const body = await request.json()
    const {
      email,
      firstName,
      lastName,
      phone,
      address,
      address2,
      city,
      state,
      zip,
      country,
      addressType,
      vatEori,
      items,
    } = body as {
      email?: string
      firstName?: string
      lastName?: string
      phone?: string
      address?: string
      address2?: string
      city?: string
      state?: string
      zip?: string
      country?: string
      addressType?: string
      vatEori?: string
      items?: IncomingItem[]
    }

    if (!email || !firstName || !lastName || !phone || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    if (!address?.trim() || !city?.trim() || !zip?.trim()) {
      return NextResponse.json({ error: 'Missing shipping address fields' }, { status: 400 })
    }

    const shipCountry = String(country || DEFAULT_SHIPPING_COUNTRY).trim() || DEFAULT_SHIPPING_COUNTRY
    if (stateRequiredForCountry(shipCountry) && !state?.trim()) {
      return NextResponse.json({ error: 'State is required for USA addresses' }, { status: 400 })
    }

    const normalizedType = addressType === 'business' ? 'business' : addressType === 'home' ? 'home' : null
    if (!normalizedType) {
      return NextResponse.json({ error: 'Address type must be home or business' }, { status: 400 })
    }
    if (normalizedType === 'business' && !String(vatEori || '').trim()) {
      return NextResponse.json({ error: 'VAT/EORI is required for business addresses' }, { status: 400 })
    }

    const normalizedEmail = normalizeEmail(email)
    if (!isAllowlistedEmail(normalizedEmail)) {
      return NextResponse.json({ error: 'This email is not on the invite list.' }, { status: 403 })
    }

    // Project is assigned server-side from the allowlist (hidden from the storefront).
    const allowlistProjects = Array.from(
      new Set(getAllowlistEntries(normalizedEmail).map((entry) => entry.project))
    ) as SwagProject[]
    if (allowlistProjects.length === 0) {
      return NextResponse.json({ error: 'This email is not on the invite list.' }, { status: 403 })
    }

    // Raluca: one $400 order total (export later splits 50/50 across Flex + Tenders).
    if (isSplitReportEmail(normalizedEmail) && !allowsMultipleOrders(normalizedEmail)) {
      const { data: existingAny, error: existingAnyError } = await supabase
        .from('syk_it_gifts_orders')
        .select('order_number')
        .eq('email', normalizedEmail)
        .limit(1)
        .maybeSingle()
      if (existingAnyError) throw existingAnyError
      if (existingAny) {
        return NextResponse.json(
          { error: 'This email has already been used to place an order. Only one order is allowed per email.' },
          { status: 409 }
        )
      }
    }

    let orderProject: SwagProject | null = null
    if (allowsMultipleOrders(normalizedEmail) || isSplitReportEmail(normalizedEmail)) {
      // Test + split-report emails: store primary (first) project; export mirrors for budgeting.
      orderProject = allowlistProjects[0]
    } else {
      for (const candidate of allowlistProjects) {
        const { data: existingForProject, error: existingLookupError } = await supabase
          .from('syk_it_gifts_orders')
          .select('order_number')
          .eq('email', normalizedEmail)
          .eq('project', candidate)
          .maybeSingle()
        if (existingLookupError) throw existingLookupError
        if (!existingForProject) {
          orderProject = candidate
          break
        }
      }
      if (!orderProject) {
        return NextResponse.json(
          { error: 'This email has already been used to place an order. Only one order is allowed per email.' },
          { status: 409 }
        )
      }
    }

    // Resolve each line against the live catalog (never trust browser prices).
    const resolvedLines: {
      product_id: string
      product_name: string
      sku: string
      item_number: string | null
      color: string | null
      size: string | null
      unit_price: number
      quantity: number
      line_total: number
    }[] = []

    let orderTotal = 0

    for (const item of items) {
      const productId = item.productId
      const sku = item.sku
      const qty = Number(item.quantity)
      if (!productId || !sku || !Number.isInteger(qty) || qty < 1) {
        return NextResponse.json({ error: 'Invalid cart line' }, { status: 400 })
      }

      const { data: productRow, error: productError } = await supabase
        .from('syk_it_gifts_products')
        .select('*')
        .eq('id', productId)
        .eq('active', true)
        .maybeSingle()

      if (productError) throw productError
      if (!productRow) {
        return NextResponse.json({ error: 'Invalid product selection' }, { status: 400 })
      }

      const product = toGiftProduct(productRow as Record<string, unknown>)
      const colorMatch =
        typeof item.color === 'string' ? getProductColor(product, item.color) : undefined

      if (sku !== product.sku) {
        return NextResponse.json({ error: 'Invalid product SKU' }, { status: 400 })
      }
      if (productRequiresColor(product) && !colorMatch) {
        return NextResponse.json({ error: 'Invalid color selection' }, { status: 400 })
      }
      if (productRequiresSize(product)) {
        if (typeof item.size !== 'string' || !product.available_sizes?.includes(item.size)) {
          return NextResponse.json({ error: 'Invalid size' }, { status: 400 })
        }
      }

      const unitPrice = getPriceForSize(product, typeof item.size === 'string' ? item.size : undefined)
      const lineTotal = Math.round(unitPrice * qty * 100) / 100
      orderTotal = Math.round((orderTotal + lineTotal) * 100) / 100

      resolvedLines.push({
        product_id: product.id,
        product_name: product.name,
        sku,
        item_number: product.item_number,
        color: productRequiresColor(product) ? String(item.color) : null,
        size: productRequiresSize(product) ? String(item.size) : null,
        unit_price: unitPrice,
        quantity: qty,
        line_total: lineTotal,
      })
    }

    // Raluca gets $400; all other invitees stay at $200.
    const budgetLimit = budgetForEmail(normalizedEmail)
    if (orderTotal > budgetLimit + 0.001) {
      return NextResponse.json(
        { error: `Order total exceeds the $${budgetLimit} budget.` },
        { status: 400 }
      )
    }

    const orderNumber = await generateOrderNumber()
    const legalFirst = String(firstName).trim()
    const legalLast = String(lastName).trim()

    const { data: order, error: orderError } = await supabase
      .from('syk_it_gifts_orders')
      .insert({
        order_number: orderNumber,
        email: normalizedEmail,
        project: orderProject,
        first_name: legalFirst,
        last_name: legalLast,
        shipping_name: `${legalFirst} ${legalLast}`,
        shipping_address: String(address).trim(),
        shipping_address2: address2 ? String(address2).trim() || null : null,
        shipping_city: String(city).trim(),
        shipping_state: state ? String(state).trim() || null : null,
        shipping_zip: String(zip).trim(),
        shipping_country: shipCountry,
        shipping_phone: String(phone).trim(),
        shipping_email: normalizedEmail,
        address_type: normalizedType,
        vat_eori: normalizedType === 'business' ? String(vatEori).trim() : null,
        budget_limit: budgetLimit,
        order_total: orderTotal,
      })
      .select()
      .single()

    if (orderError) {
      const duplicate =
        orderError.message?.includes('duplicate key') ||
        orderError.message?.includes('idx_syk_it_gifts_orders_one_per_email_project')
      if (duplicate) {
        return NextResponse.json(
          {
            error:
              'This email has already been used to place an order. Only one order is allowed per email.',
          },
          { status: 409 }
        )
      }
      throw orderError
    }

    const itemRows = resolvedLines.map((line) => ({
      order_id: order.id,
      ...line,
    }))

    const { error: itemsError } = await supabase.from('syk_it_gifts_order_items').insert(itemRows)
    if (itemsError) {
      // Best-effort cleanup so a partial order does not block the email forever.
      await supabase.from('syk_it_gifts_orders').delete().eq('id', order.id)
      throw itemsError
    }

    return NextResponse.json({
      success: true,
      order_number: orderNumber,
      order_id: order.id,
      order_total: orderTotal,
    })
  } catch (error: unknown) {
    console.error('Order creation error:', error)
    const message = supabaseMessage(error)
    if (message.includes('syk_it_gifts_orders') && message.includes('does not exist')) {
      return NextResponse.json(
        {
          error:
            'Orders table is missing. Run migrations/01-syk-it-gifts-schema.sql in the Supabase SQL editor.',
        },
        { status: 500 }
      )
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
