# Stryker IT Gift Store

Invite-only gift selection for Stryker IT (Flex Swag Tracker / Tenders Swag Tracker). Cloned from the SYK gift store pattern with a multi-item `$200` budget cart, project-aware allowlist, and international shipping fields.

## Flow

Login (email allowlist → project if dual-listed) → Instructions → Products → Shipping → Review → Confirmation

## Setup

1. `npm install`
2. Copy `.env.local` from a sibling store on the shared Supabase project (`mmyntylranudwezcnios`), or set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Apply migrations in order (SQL editor or MCP):
   - `migrations/01-syk-it-gifts-schema.sql`
   - `migrations/02-syk-it-gifts-seed-products.sql`
4. `npm run dev` → http://localhost:3000
5. Test with `josh.rakosky@proforma.com`

## Tables

- `syk_it_gifts_products`
- `syk_it_gifts_orders` (includes `project`)
- `syk_it_gifts_order_items`

## Export

Password-gated Excel button (password `ADMIN`):

- **Order Details - Flex**
- **Order Details - Tenders**
- **Product Counts** (combined)

Hide with `NEXT_PUBLIC_SHOW_EXPORT=false`.

## Catalog

Foundation seed includes 9 products already available from the gift store catalog. Remaining styles (polo, 1/4-zips, fleece, transcend, power bank) are added later via spreadsheet upsert on `sku` + images under `public/images/`.
