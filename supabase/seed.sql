-- =============================================================================
-- SYLPHOR — INITIAL SEED DATA
-- File: supabase/seed.sql (Run Step 4 after storage-policies.sql)
-- =============================================================================

INSERT INTO public.site_settings (id, brand_name)
VALUES (1, 'SYLPHOR')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.navigation_links (label, href, display_order, is_visible)
SELECT * FROM (VALUES
  ('Lookbook', '#lookbook', 1, true),
  ('The Rail', '#the-rail', 2, true),
  ('Collection', '#collection', 3, true),
  ('Atelier', '#atelier', 4, true),
  ('Contact', '#footer', 5, true)
) AS v(label, href, display_order, is_visible)
WHERE NOT EXISTS (SELECT 1 FROM public.navigation_links);

INSERT INTO public.products (
  slug, name, category, price, compare_at_price, stock, status, garment_type,
  description, fabric_care, colors, sizes, show_on_rail, is_featured, is_published, display_order
) VALUES
(
  'sylphor-wool-coat',
  'Sylphor Double-Breasted Wool Coat',
  'Outerwear',
  890.00, 1050.00, 18, 'live_3d', 'coat',
  'Architectural double-breasted overcoat tailored from brushed Italian virgin wool with structured shoulders and horn buttons.',
  '100% Virgin Wool · Cupro Lining · Specialist Dry Clean',
  '[{"name":"Camel Taupe","hex":"#9E8770"},{"name":"Obsidian","hex":"#141414"},{"name":"Crimson","hex":"#B91C1C"}]'::jsonb,
  '["XS","S","M","L","XL"]'::jsonb,
  true, true, true, 1
),
(
  'atelier-fleece-hoodie',
  'Atelier Heavyweight Hoodie',
  'Knitwear',
  390.00, NULL, 34, 'live_3d', 'hoodie',
  'Boxy heavyweight organic cotton fleece hoodie with double-lined sculpted hood, concealed kangaroo pocket, and tonal matte drawcords.',
  '480 GSM Organic Cotton Fleece · Cold Gentle Wash',
  '[{"name":"Terracotta Rust","hex":"#C4633B"},{"name":"Obsidian","hex":"#141414"},{"name":"Heather Slate","hex":"#6B6D70"}]'::jsonb,
  '["XS","S","M","L","XL"]'::jsonb,
  true, true, true, 2
),
(
  'crimson-silk-slip-dress',
  'Crimson Mulberry Silk Slip Dress',
  'Dresses',
  640.00, 720.00, 7, 'low_stock', 'dress',
  'Bias-cut liquid mulberry silk slip dress with sculpted cowl neckline and delicate hand-rolled spaghetti straps.',
  '100% 22-Momme Mulberry Silk · Dry Clean Only',
  '[{"name":"Sylphor Crimson","hex":"#B91C1C"},{"name":"Obsidian","hex":"#141414"},{"name":"Ivory Pearl","hex":"#EFECE6"}]'::jsonb,
  '["XS","S","M","L"]'::jsonb,
  true, true, true, 3
),
(
  'heather-cashmere-knit',
  'Heather Cashmere Knit Sweater',
  'Knitwear',
  420.00, NULL, 22, 'in_stock', 'sweater',
  'Relaxed crew-neck knit spun from fine Mongolian cashmere with ribbed architectural cuffs and dropped shoulder seam.',
  '100% Grade-A Cashmere · Hand Wash Cold',
  '[{"name":"Oatmeal Heather","hex":"#DFDAD0"},{"name":"Charcoal","hex":"#2A2A2A"},{"name":"Camel","hex":"#B09475"}]'::jsonb,
  '["XS","S","M","L","XL"]'::jsonb,
  true, true, true, 4
),
(
  'architectural-poplin-shirt',
  'Architectural Poplin Overshirt',
  'Tops',
  310.00, NULL, 26, 'live_3d', 'shirt',
  'Crisp high-twist Egyptian cotton poplin shirt with concealed placket, elongated cuffs, and curved shirttail hem.',
  '100% Long-Staple Egyptian Cotton · Machine Wash Cold',
  '[{"name":"Gallery White","hex":"#F7F6F2"},{"name":"Ice Blue","hex":"#CBD5E1"},{"name":"Obsidian","hex":"#141414"}]'::jsonb,
  '["XS","S","M","L","XL"]'::jsonb,
  true, false, true, 5
),
(
  'tailored-pleated-trousers',
  'Tailored Wide-Pleat Trousers',
  'Trousers',
  460.00, NULL, 15, 'in_stock', 'trousers',
  'High-waisted double-pleated wide-leg trousers cut from fluid Japanese wool-gabardine with crisp front crease.',
  '100% Japanese Wool Gabardine · Dry Clean',
  '[{"name":"Obsidian","hex":"#141414"},{"name":"Espresso","hex":"#3E322B"},{"name":"Stone","hex":"#CFC8BC"}]'::jsonb,
  '["XS","S","M","L","XL"]'::jsonb,
  true, true, true, 6
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.lookbooks (title, season, subtitle, cta_label, display_order, is_published)
SELECT * FROM (VALUES
  ('Look 01 — Monolith Tailoring', 'WINTER ARCHIVE 26', 'Structured camel virgin wool paired with fine oatmeal cashmere and wide-pleat gabardine trousers.', 'NEXT', 1, true),
  ('Look 02 — Sculpted Street Atelier', 'WINTER ARCHIVE 26', '480 GSM terracotta organic fleece layered beneath crisp architectural poplin and obsidian tailoring.', 'NEXT', 2, true),
  ('Look 03 — Crimson Nocturne', 'CAPSULE EDITION', 'Liquid mulberry silk in signature Sylphor Crimson balanced with structured outerwear.', 'NEXT', 3, true)
) AS v(title, season, subtitle, cta_label, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.lookbooks);

-- Link products to lookbooks
INSERT INTO public.lookbook_items (lookbook_id, product_id, display_order)
SELECT l.id, p.id, x.ord
FROM (VALUES
  (1, 'sylphor-wool-coat', 1),
  (1, 'heather-cashmere-knit', 2),
  (1, 'tailored-pleated-trousers', 3),
  (2, 'atelier-fleece-hoodie', 1),
  (2, 'architectural-poplin-shirt', 2),
  (2, 'tailored-pleated-trousers', 3),
  (3, 'crimson-silk-slip-dress', 1),
  (3, 'sylphor-wool-coat', 2),
  (3, 'architectural-poplin-shirt', 3)
) AS x(lb_order, prod_slug, ord)
JOIN public.lookbooks l ON l.display_order = x.lb_order
JOIN public.products p ON p.slug = x.prod_slug
ON CONFLICT (lookbook_id, product_id) DO NOTHING;
