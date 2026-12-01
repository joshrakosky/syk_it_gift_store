-- Rename Owala SKU/item # to match vendor: OWAL-DB24 → SYKIT-PR-OWALDB24.

UPDATE syk_it_gifts_products
SET
  sku = 'SYKIT-PR-OWALDB24',
  item_number = 'OWAL-DB24',
  name = 'Owala 24 oz Freesip Bottle'
WHERE sku = 'SYKIT-PR-OWALA24';
