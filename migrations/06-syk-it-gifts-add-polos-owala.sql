-- Port Authority Silk Touch polos (K540/L540) + Owala 24 oz Freesip.
-- Thumbnails pending — ImageComingSoon until art is dropped in public/images.
-- Polo upcharges: 2XL +$2, 3XL +$4, 4XL +$5; men's also 5XL +$7, 6XL +$8.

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
  'Port Authority Silk Touch Performance Polo',
  NULL,
  'SYKIT-AP-K540',
  'K540',
  25.11,
  '{"2XL":27.11,"3XL":29.11,"4XL":30.11,"5XL":32.11,"6XL":33.11}'::jsonb,
  '/images/ImageComingSoon.jpg',
  ARRAY['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'],
  NULL,
  NULL,
  260,
  true
),
(
  'Port Authority Women''s Silk Touch Performance Polo',
  NULL,
  'SYKIT-AP-L540',
  'L540',
  25.11,
  '{"2XL":27.11,"3XL":29.11,"4XL":30.11}'::jsonb,
  '/images/ImageComingSoon.jpg',
  ARRAY['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
  NULL,
  NULL,
  270,
  true
),
(
  'Owala 24 oz Freesip Bottle',
  NULL,
  'SYKIT-PR-OWALDB24',
  'OWAL-DB24',
  60.92,
  NULL,
  '/images/ImageComingSoon.jpg',
  NULL,
  NULL,
  NULL,
  280,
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
