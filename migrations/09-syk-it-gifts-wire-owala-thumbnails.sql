-- Wire Owala Freesip (OWAL-DB24) thumbnails into available_colors + primary image.

UPDATE syk_it_gifts_products
SET
  image_url = '/images/SYKIT-PR-OWALDB24_ShyMarshmellow.jpg',
  available_colors = '[
    {"name":"Shy Marshmellow","sku":"SYKIT-PR-OWALDB24-ShyMarshmellow","image_url":"/images/SYKIT-PR-OWALDB24_ShyMarshmellow.jpg"},
    {"name":"Very Very Dark","sku":"SYKIT-PR-OWALDB24-VeryVeryDark","image_url":"/images/SYKIT-PR-OWALDB24_VeryVeryDark.jpg"}
  ]'::jsonb
WHERE sku = 'SYKIT-PR-OWALDB24';
