/**
 * SYLPHOR — Public Application Configuration
 * Only place your public Supabase URL and public Publishable / Anon Key here.
 * NEVER place a service_role key or database password in frontend code.
 */

const STORAGE_RUNTIME_KEY = 'sylphor_supabase_runtime_v1';

export function getRuntimeSupabaseConfig() {
  const winCfg = (typeof window !== 'undefined' && window.__SYLPHOR_CONFIG__) || {};
  let stored = {};
  try {
    const raw = localStorage.getItem(STORAGE_RUNTIME_KEY);
    if (raw) stored = JSON.parse(raw) || {};
  } catch {
    stored = {};
  }
  return {
    SUPABASE_URL: (winCfg.SUPABASE_URL || stored.SUPABASE_URL || '').trim(),
    SUPABASE_ANON_KEY: (winCfg.SUPABASE_ANON_KEY || stored.SUPABASE_ANON_KEY || '').trim()
  };
}

export function saveRuntimeSupabaseConfig(url, anonKey) {
  localStorage.setItem(
    STORAGE_RUNTIME_KEY,
    JSON.stringify({
      SUPABASE_URL: String(url || '').trim(),
      SUPABASE_ANON_KEY: String(anonKey || '').trim()
    })
  );
}

export function clearRuntimeSupabaseConfig() {
  localStorage.removeItem(STORAGE_RUNTIME_KEY);
}

export const APP_CONFIG = {
  // Replace with your own public Supabase URL & Anon Key for live production,
  // or connect directly via Admin -> Media & Sync without editing files.
  SUPABASE_URL: 'https://mwrkjuzznfghqqvpvgmr.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13cmtqdXp6bmZnaHFxdnB2Z21yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxOTg4ODUsImV4cCI6MjExMTc3NDg4NX0.0aKcyk8qREFppputJCWQ-Q61ZkRw_Q_Uh_OKps9K3j8',
  BRAND_DEFAULT: 'SYLPHOR'
};

export function getEffectiveSupabaseCreds() {
  const runtime = getRuntimeSupabaseConfig();
  return {
    url: runtime.SUPABASE_URL || APP_CONFIG.SUPABASE_URL,
    anonKey: runtime.SUPABASE_ANON_KEY || APP_CONFIG.SUPABASE_ANON_KEY
  };
}

export function isSupabaseConfigured() {
  const { url, anonKey } = getEffectiveSupabaseCreds();
  return Boolean(
    url.startsWith('https://') &&
      anonKey.length > 20 &&
      !url.includes('your-project-id') &&
      !anonKey.includes('your-supabase')
  );
}

export const STORAGE_BUCKETS = {
  'brand-assets': {
    label: 'Brand & Logo Assets',
    maxBytes: 5 * 1024 * 1024,
    accept: 'image/jpeg,image/png,image/webp,image/svg+xml,image/x-icon'
  },
  garments: {
    label: 'Garment Front/Back Images',
    maxBytes: 15 * 1024 * 1024,
    accept: 'image/jpeg,image/png,image/webp,image/gif,image/svg+xml'
  },
  'garment-media-3d': {
    label: '360° GIF / Video / .GLB 3D Models',
    maxBytes: 50 * 1024 * 1024,
    accept: 'image/gif,image/webp,video/mp4,video/webm,.glb,.gltf'
  },
  lookbooks: {
    label: 'Lookbook Editorial Photos',
    maxBytes: 15 * 1024 * 1024,
    accept: 'image/jpeg,image/png,image/webp,image/svg+xml'
  }
};
