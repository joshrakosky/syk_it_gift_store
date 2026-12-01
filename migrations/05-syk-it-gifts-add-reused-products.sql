-- Add 3 products reused from syk_gift_store catalog (Kickstart, Sony, YETI Stackable).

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
) VALUES
(
  'OGIO Kickstart 22 Travel Bag',
  NULL,
  'SYKIT-AP-413007',
  '413007',
  190.00,
  NULL,
  '/images/SYKIT-AP-413007_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYKIT-AP-413007-Black","image_url":"/images/SYKIT-AP-413007_Black.jpg"},{"name":"Charcoal","sku":"SYKIT-AP-413007-Charcoal","image_url":"/images/SYKIT-AP-413007_Charcoal.jpg"}]'::jsonb,
  230,
  true
),
(
  'Sony SRS-XB100 Bluetooth Speaker',
  NULL,
  'SYKIT-PR-719556',
  '7195-56',
  78.11,
  NULL,
  '/images/SYKIT-PR-719556_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYKIT-PR-719556-Black","image_url":"/images/SYKIT-PR-719556_Black.jpg"}]'::jsonb,
  240,
  true
),
(
  'YETI 20 oz Rambler Stackable Cup',
  NULL,
  'SYKIT-PR-YETI2DT20SK',
  'YETI-2DT20SK',
  64.05,
  NULL,
  '/images/SYKIT-PR-YETI2DT20SK_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYKIT-PR-YETI2DT20SK-Black","image_url":"/images/SYKIT-PR-YETI2DT20SK_Black.jpg"},{"name":"White","sku":"SYKIT-PR-YETI2DT20SK-White","image_url":"/images/SYKIT-PR-YETI2DT20SK_White.jpg"}]'::jsonb,
  250,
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
