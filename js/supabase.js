/**
 * SYLPHOR — Official Supabase Client Loader (@supabase/supabase-js v2)
 */
import { getEffectiveSupabaseCreds, isSupabaseConfigured } from './config.js';

let clientInstance = null;
let cachedSignature = '';

async function loadCreateClient() {
  if (typeof window !== 'undefined' && window.supabase?.createClient) {
    return window.supabase.createClient;
  }
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  return mod.createClient;
}

export async function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  const { url, anonKey } = getEffectiveSupabaseCreds();
  const sig = `${url}|${anonKey}`;
  if (clientInstance && cachedSignature === sig) {
    return clientInstance;
  }
  const createClient = await loadCreateClient();
  clientInstance = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  cachedSignature = sig;
  return clientInstance;
}

export function resetSupabaseClient() {
  clientInstance = null;
  cachedSignature = '';
}
