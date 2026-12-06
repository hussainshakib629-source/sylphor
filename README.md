# SYLPHOR — 3D Luxury Fashion E-Commerce & Complete Admin CMS

Full-stack 3D interactive fashion storefront and complete customization admin studio built with **HTML5, CSS3, Vanilla ES Modules, Three.js (WebGL), and Supabase (PostgreSQL, Auth, Storage, RLS)**.

## Quick Deploy (Vercel + Supabase)
1. **Database**: In Supabase SQL Editor, run in order:
   - `supabase/schema.sql`
   - `supabase/rls-policies.sql`
   - `supabase/storage-policies.sql`
   - `supabase/seed.sql`
2. **Admin Account**: Create a user in Supabase Authentication, then run:
   ```sql
   INSERT INTO public.admin_users (user_id, email)
   VALUES ('YOUR-USER-UUID', 'admin@sylphor.com')
   ON CONFLICT (user_id) DO NOTHING;
   ```
3. **Connect**: Either add your public `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/config.js`, or open `/admin/login.html` and paste them directly in **Connect Supabase Database**.
4. **Vercel**: Import this GitHub repository in Vercel (Framework Preset: `Other`, Output Directory: `.`) and click **Deploy**.
