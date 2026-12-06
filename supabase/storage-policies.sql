-- =============================================================================
-- SYLPHOR — SUPABASE STORAGE BUCKETS & POLICIES
-- File: supabase/storage-policies.sql (Run Step 3 after rls-policies.sql)
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('brand-assets', 'brand-assets', true, 5242880, ARRAY['image/jpeg','image/png','image/webp','image/svg+xml','image/x-icon']),
  ('garments', 'garments', true, 15728640, ARRAY['image/jpeg','image/png','image/webp','image/gif','image/svg+xml']),
  ('garment-media-3d', 'garment-media-3d', true, 52428800, ARRAY['image/gif','image/webp','video/mp4','video/webm','model/gltf-binary','model/gltf+json','application/octet-stream']),
  ('lookbooks', 'lookbooks', true, 15728640, ARRAY['image/jpeg','image/png','image/webp','image/svg+xml'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for storefront media
DROP POLICY IF EXISTS "sylphor_storage_public_read" ON storage.objects;
CREATE POLICY "sylphor_storage_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('brand-assets', 'garments', 'garment-media-3d', 'lookbooks'));

-- Admin-only insert, update, delete
DROP POLICY IF EXISTS "sylphor_storage_admin_insert" ON storage.objects;
CREATE POLICY "sylphor_storage_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('brand-assets', 'garments', 'garment-media-3d', 'lookbooks')
  );

DROP POLICY IF EXISTS "sylphor_storage_admin_update" ON storage.objects;
CREATE POLICY "sylphor_storage_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND bucket_id IN ('brand-assets', 'garments', 'garment-media-3d', 'lookbooks'))
  WITH CHECK (public.is_admin() AND bucket_id IN ('brand-assets', 'garments', 'garment-media-3d', 'lookbooks'));

DROP POLICY IF EXISTS "sylphor_storage_admin_delete" ON storage.objects;
CREATE POLICY "sylphor_storage_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (public.is_admin() AND bucket_id IN ('brand-assets', 'garments', 'garment-media-3d', 'lookbooks'));
