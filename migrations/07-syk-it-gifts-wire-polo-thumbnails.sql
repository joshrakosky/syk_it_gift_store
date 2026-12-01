-- Wire Silk Touch polo thumbnails (K540 / L540) into available_colors + primary image.

UPDATE syk_it_gifts_products
SET
  image_url = '/images/SYKIT-AP-K540_Black.jpg',
  available_colors = '[
    {"name":"Black","sku":"SYKIT-AP-K540-Black","image_url":"/images/SYKIT-AP-K540_Black.jpg"},
    {"name":"Gusty Grey","sku":"SYKIT-AP-K540-GustyGrey","image_url":"/images/SYKIT-AP-K540_GustyGrey.jpg"},
    {"name":"Steel Grey","sku":"SYKIT-AP-K540-SteelGrey","image_url":"/images/SYKIT-AP-K540_SteelGrey.jpg"},
    {"name":"White","sku":"SYKIT-AP-K540-White","image_url":"/images/SYKIT-AP-K540_White.jpg"}
  ]'::jsonb
WHERE sku = 'SYKIT-AP-K540';

UPDATE syk_it_gifts_products
SET
  image_url = '/images/SYKIT-AP-L540_Black.jpg',
  available_colors = '[
    {"name":"Black","sku":"SYKIT-AP-L540-Black","image_url":"/images/SYKIT-AP-L540_Black.jpg"},
    {"name":"Steel Grey","sku":"SYKIT-AP-L540-SteelGrey","image_url":"/images/SYKIT-AP-L540_SteelGrey.jpg"},
    {"name":"White","sku":"SYKIT-AP-L540-White","image_url":"/images/SYKIT-AP-L540_White.jpg"}
  ]'::jsonb
WHERE sku = 'SYKIT-AP-L540';
