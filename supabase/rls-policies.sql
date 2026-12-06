-- =============================================================================
-- SYLPHOR — ROW LEVEL SECURITY POLICIES
-- File: supabase/rls-policies.sql (Run Step 2 after schema.sql)
-- =============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lookbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lookbook_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Admin registry: admin can read own row
DROP POLICY IF EXISTS "admin_users_read_self" ON public.admin_users;
CREATE POLICY "admin_users_read_self"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Site settings: public read, admin full access
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "site_settings_admin_all" ON public.site_settings;
CREATE POLICY "site_settings_admin_all"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Navigation links: public read visible, admin all
DROP POLICY IF EXISTS "nav_public_read" ON public.navigation_links;
CREATE POLICY "nav_public_read"
  ON public.navigation_links FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "nav_admin_all" ON public.navigation_links;
CREATE POLICY "nav_admin_all"
  ON public.navigation_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Products: public read published, admin all
DROP POLICY IF EXISTS "products_public_read" ON public.products;
CREATE POLICY "products_public_read"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "products_admin_all" ON public.products;
CREATE POLICY "products_admin_all"
  ON public.products FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Lookbooks & Lookbook items
DROP POLICY IF EXISTS "lookbooks_public_read" ON public.lookbooks;
CREATE POLICY "lookbooks_public_read"
  ON public.lookbooks FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "lookbooks_admin_all" ON public.lookbooks;
CREATE POLICY "lookbooks_admin_all"
  ON public.lookbooks FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "lookbook_items_public_read" ON public.lookbook_items;
CREATE POLICY "lookbook_items_public_read"
  ON public.lookbook_items FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "lookbook_items_admin_all" ON public.lookbook_items;
CREATE POLICY "lookbook_items_admin_all"
  ON public.lookbook_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Orders & Order Items: strictly admin-only read/update/delete; public creates via RPC create_sylphor_order
DROP POLICY IF EXISTS "orders_admin_all" ON public.orders;
CREATE POLICY "orders_admin_all"
  ON public.orders FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "order_items_admin_all" ON public.order_items;
CREATE POLICY "order_items_admin_all"
  ON public.order_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Inquiries: public insert (newsletter/contact), admin read/update/delete
DROP POLICY IF EXISTS "inquiries_public_insert" ON public.inquiries;
CREATE POLICY "inquiries_public_insert"
  ON public.inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "inquiries_admin_all" ON public.inquiries;
CREATE POLICY "inquiries_admin_all"
  ON public.inquiries FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "inquiries_admin_modify" ON public.inquiries;
CREATE POLICY "inquiries_admin_modify"
  ON public.inquiries FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "inquiries_admin_delete" ON public.inquiries;
CREATE POLICY "inquiries_admin_delete"
  ON public.inquiries FOR DELETE
  TO authenticated
  USING (public.is_admin());
