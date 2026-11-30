-- Replace 20,000 mAh mophie (7124-15BK) with Power Boost 2.0 10,000 mAh (7124-29).

-- Retire the previous mophie SKU so it no longer appears in the storefront.
UPDATE syk_it_gifts_products
SET active = false
WHERE sku = 'SYKIT-PR-712415';

INSERT INTO syk_it_gifts_products (
  name,
  description,
  sku,
  item_number,
  price,
  price_by_size,
  image_url,
  available_sizes,
  size_chart_url,
  available_colors,
  sort_order,
  active
) VALUES (
  'mophie Power Boost 2.0 10,000 mAh Power Bank',
  NULL,
  'SYKIT-PR-712429',
  '7124-29',
  37.68,
  NULL,
  '/images/SYKIT-PR-712429_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYKIT-PR-712429-Black","image_url":"/images/SYKIT-PR-712429_Black.jpg"}]'::jsonb,
  220,
  true
)
ON CONFLICT (sku) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  item_number = EXCLUDED.item_number,
  price = EXCLUDED.price,
  price_by_size = EXCLUDED.price_by_size,
  image_url = EXCLUDED.image_url,
  available_sizes = EXCLUDED.available_sizes,
  size_chart_url = EXCLUDED.size_chart_url,
  available_colors = EXCLUDED.available_colors,
  sort_order = EXCLUDED.sort_order,
  active = EXCLUDED.active;
