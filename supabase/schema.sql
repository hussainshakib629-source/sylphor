-- =============================================================================
-- SYLPHOR — 3D LUXURY FASHION E-COMMERCE & ADMIN CMS
-- File: supabase/schema.sql
-- Execution order: 1. schema.sql -> 2. rls-policies.sql -> 3. storage-policies.sql -> 4. seed.sql
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 0. ADMIN USERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.admin_users au WHERE au.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 1. SITE SETTINGS (Singleton row id = 1: Full Website & Theme Customizer)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name text NOT NULL DEFAULT 'SYLPHOR',
  brand_tagline text NOT NULL DEFAULT '3D Architectural Tailoring & Digital Wardrobe',
  logo_mode text NOT NULL DEFAULT 'monogram_text' CHECK (logo_mode IN ('monogram_text', 'custom_image')),
  logo_light_url text DEFAULT '',
  logo_light_path text DEFAULT '',
  logo_dark_url text DEFAULT '',
  logo_dark_path text DEFAULT '',
  favicon_url text DEFAULT '',
  favicon_path text DEFAULT '',
  bag_label text NOT NULL DEFAULT 'SYLPHOR',

  announcement_enabled boolean NOT NULL DEFAULT true,
  announcement_text text NOT NULL DEFAULT 'AUTUMN / WINTER ARCHIVE — COMPLIMENTARY EXPRESS SHIPPING OVER $450',

  header_sticky boolean NOT NULL DEFAULT true,
  header_show_search boolean NOT NULL DEFAULT true,
  header_bag_label text NOT NULL DEFAULT 'BAG',

  hero_badge text NOT NULL DEFAULT 'LOOKBOOK 01 — WINTER ATELIER',
  hero_title text NOT NULL DEFAULT 'Architectural Silhouettes in Motion.',
  hero_subtitle text NOT NULL DEFAULT 'Explore garments suspended on our interactive 3D studio rail. Inspect every cut in 360 degrees before placing it in your bag.',
  hero_cta_primary text NOT NULL DEFAULT 'ENTER 3D RAIL',
  hero_cta_secondary text NOT NULL DEFAULT 'VIEW COLLECTION',
  lookbook_next_label text NOT NULL DEFAULT 'NEXT',
  rail_badge_label text NOT NULL DEFAULT 'VIEW',

  rail_title text NOT NULL DEFAULT 'THE RAIL — 3D WARDROBE',
  rail_subtitle text NOT NULL DEFAULT 'Drag, scroll, or swipe across the brushed steel rail. Click any garment to open the 360° Garment Inspector.',
  inspector_title text NOT NULL DEFAULT '3D GARMENT INSPECTOR',
  collection_title text NOT NULL DEFAULT 'CURATED ARCHIVE',
  collection_subtitle text NOT NULL DEFAULT 'Precision-cut wardrobe essentials engineered for movement, depth, and longevity.',

  atelier_badge text NOT NULL DEFAULT 'THE MAISON',
  atelier_title text NOT NULL DEFAULT 'Tailored for Three Dimensions.',
  atelier_body text NOT NULL DEFAULT 'Every SYLPHOR piece is photographed front and back, modeled for real-time 3D drape inspection, and crafted in small numbered runs from Italian wool, brushed organic fleece, and mulberry silk.',
  atelier_image_url text DEFAULT '',
  atelier_image_path text DEFAULT '',

  footer_bio text NOT NULL DEFAULT 'SYLPHOR is a contemporary luxury fashion house uniting architectural tailoring with interactive 3D wardrobe curation.',
  footer_email text NOT NULL DEFAULT 'concierge@sylphor.com',
  footer_phone text NOT NULL DEFAULT '+880 1700-000000',
  footer_address text NOT NULL DEFAULT 'Atelier 04, Gulshan Avenue, Dhaka & Milan',
  footer_copyright text NOT NULL DEFAULT '© 2026 SYLPHOR MAISON. ALL RIGHTS RESERVED.',
  newsletter_title text NOT NULL DEFAULT 'PRIVATE ARCHIVE ACCESS',
  newsletter_subtitle text NOT NULL DEFAULT 'Receive private runway invitations, numbered drop alerts, and atelier notes.',
  social_links jsonb NOT NULL DEFAULT '{"instagram":"https://instagram.com","tiktok":"https://tiktok.com","youtube":"https://youtube.com","pinterest":"https://pinterest.com"}'::jsonb,
  footer_columns jsonb NOT NULL DEFAULT '[
    {"title":"WARDROBE","links":[{"label":"Lookbook","href":"#lookbook"},{"label":"The 3D Rail","href":"#the-rail"},{"label":"Curated Archive","href":"#collection"}]},
    {"title":"MAISON","links":[{"label":"Atelier Story","href":"#atelier"},{"label":"3D Care Guide","href":"#atelier"},{"label":"Admin Studio","href":"./admin/index.html"}]},
    {"title":"CLIENT SERVICES","links":[{"label":"Shipping & Returns","href":"#footer"},{"label":"Private Concierge","href":"#footer"},{"label":"Terms & Privacy","href":"#footer"}]}
  ]'::jsonb,

  currency_symbol text NOT NULL DEFAULT '$',
  shipping_fee numeric(10,2) NOT NULL DEFAULT 25.00,
  free_shipping_threshold numeric(10,2) NOT NULL DEFAULT 450.00,

  theme_tokens jsonb NOT NULL DEFAULT '{
    "bgCanvas":"#EAE7E1",
    "bgPrimary":"#F6F5F2",
    "surfaceWhite":"#FFFFFF",
    "textPrimary":"#141414",
    "textMuted":"#5B5955",
    "accentCrimson":"#B91C1C",
    "borderColor":"#E2DED6"
  }'::jsonb,

  section_visibility jsonb NOT NULL DEFAULT '{
    "announcement": true,
    "hero_lookbook": true,
    "the_rail": true,
    "collection_grid": true,
    "atelier_story": true,
    "newsletter": true,
    "footer": true
  }'::jsonb,

  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. NAVIGATION LINKS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.navigation_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  href text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_navigation_links_order ON public.navigation_links(is_visible, display_order);

-- -----------------------------------------------------------------------------
-- 3. PRODUCTS (3D Garment Catalog)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Outerwear',
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  compare_at_price numeric(10,2) NULL,
  stock integer NOT NULL DEFAULT 10 CHECK (stock >= 0),
  status text NOT NULL DEFAULT 'live_3d' CHECK (status IN ('live_3d', 'in_stock', 'low_stock', 'draft')),
  garment_type text NOT NULL DEFAULT 'coat' CHECK (garment_type IN ('coat', 'hoodie', 'sweater', 'shirt', 'dress', 'trousers', 'tee')),
  description text DEFAULT '',
  fabric_care text DEFAULT '100% Virgin Wool / Dry Clean Only',
  front_image_url text DEFAULT '',
  front_image_path text DEFAULT '',
  back_image_url text DEFAULT '',
  back_image_path text DEFAULT '',
  spin_gif_url text DEFAULT '',
  spin_gif_path text DEFAULT '',
  model_3d_url text DEFAULT '',
  model_3d_path text DEFAULT '',
  colors jsonb NOT NULL DEFAULT '[{"name":"Obsidian","hex":"#141414"},{"name":"Warm Camel","hex":"#A98E71"}]'::jsonb,
  sizes jsonb NOT NULL DEFAULT '["XS","S","M","L","XL"]'::jsonb,
  show_on_rail boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_published_order ON public.products(is_published, display_order);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. LOOKBOOKS & LOOKBOOK ITEMS (Editorial Slider + Complete The Look)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lookbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  season text NOT NULL DEFAULT 'AUTUMN / WINTER 2026',
  subtitle text DEFAULT '',
  model_image_url text DEFAULT '',
  model_image_path text DEFAULT '',
  cta_label text NOT NULL DEFAULT 'NEXT',
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_lookbooks_updated_at ON public.lookbooks;
CREATE TRIGGER trg_lookbooks_updated_at
  BEFORE UPDATE ON public.lookbooks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.lookbook_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lookbook_id uuid NOT NULL REFERENCES public.lookbooks(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  UNIQUE(lookbook_id, product_id)
);

-- -----------------------------------------------------------------------------
-- 5. ORDERS & ORDER ITEMS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  shipping_address text NOT NULL,
  city text NOT NULL DEFAULT '',
  payment_method text NOT NULL DEFAULT 'Cash on Delivery',
  notes text DEFAULT '',
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  shipping_fee numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NULL REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10,2) NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  selected_size text NOT NULL DEFAULT 'M',
  selected_color text NOT NULL DEFAULT 'Obsidian',
  image_url text DEFAULT ''
);

-- Atomic public order creation RPC (safe without public SELECT on orders)
CREATE OR REPLACE FUNCTION public.create_sylphor_order(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address text,
  p_city text,
  p_payment_method text,
  p_notes text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_order_code text;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
  v_threshold numeric(10,2) := 450;
  v_total numeric(10,2) := 0;
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_unit_price numeric(10,2);
  v_name text;
  v_img text;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty';
  END IF;

  SELECT COALESCE(shipping_fee, 25), COALESCE(free_shipping_threshold, 450)
  INTO v_shipping, v_threshold
  FROM public.site_settings
  WHERE id = 1;

  v_order_code := '#SYL-' || lpad((floor(random() * 90000) + 10000)::text, 5, '0');

  INSERT INTO public.orders (
    order_code, customer_name, customer_email, customer_phone,
    shipping_address, city, payment_method, notes, status
  )
  VALUES (
    v_order_code,
    trim(p_customer_name),
    trim(p_customer_email),
    trim(p_customer_phone),
    trim(p_shipping_address),
    COALESCE(trim(p_city), ''),
    COALESCE(NULLIF(trim(p_payment_method), ''), 'Cash on Delivery'),
    COALESCE(trim(p_notes), ''),
    'pending'
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := GREATEST(1, COALESCE((v_item->>'quantity')::integer, 1));
    SELECT id, name, price, front_image_url
    INTO v_prod
    FROM public.products
    WHERE id = NULLIF(v_item->>'product_id', '')::uuid
      AND is_published = true;

    IF FOUND THEN
      v_unit_price := v_prod.price;
      v_name := v_prod.name;
      v_img := COALESCE(v_prod.front_image_url, '');
    ELSE
      v_unit_price := GREATEST(0, COALESCE((v_item->>'unit_price')::numeric, 0));
      v_name := COALESCE(v_item->>'product_name', 'SYLPHOR Garment');
      v_img := COALESCE(v_item->>'image_url', '');
    END IF;

    v_subtotal := v_subtotal + (v_unit_price * v_qty);

    INSERT INTO public.order_items (
      order_id, product_id, product_name, unit_price, quantity, selected_size, selected_color, image_url
    ) VALUES (
      v_order_id,
      CASE WHEN FOUND THEN v_prod.id ELSE NULL END,
      v_name,
      v_unit_price,
      v_qty,
      COALESCE(v_item->>'selected_size', 'M'),
      COALESCE(v_item->>'selected_color', 'Obsidian'),
      v_img
    );
  END LOOP;

  IF v_subtotal >= v_threshold THEN
    v_shipping := 0;
  END IF;
  v_total := v_subtotal + v_shipping;

  UPDATE public.orders
  SET subtotal = v_subtotal, shipping_fee = v_shipping, total = v_total
  WHERE id = v_order_id;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_code', v_order_code,
    'subtotal', v_subtotal,
    'shipping_fee', v_shipping,
    'total', v_total
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_sylphor_order(text, text, text, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_sylphor_order(text, text, text, text, text, text, text, jsonb) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 6. INQUIRIES & NEWSLETTER SUBSCRIBERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'newsletter' CHECK (type IN ('newsletter', 'contact')),
  name text DEFAULT '',
  email text NOT NULL,
  subject text DEFAULT '',
  message text DEFAULT '',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries(created_at DESC);
