/**
 * SYLPHOR — Unified Supabase + Local Store Data & Auth API
 */
import { isSupabaseConfigured, STORAGE_BUCKETS } from './config.js';
import { getSupabase } from './supabase.js';
import { DEFAULT_STORE_DATA } from './store-data.js';
import { readFileAsDataUrl, slugify } from './utils.js';

const LOCAL_DB_KEY = 'sylphor_local_store_v2';
const LOCAL_ADMIN_KEY = 'sylphor_preview_admin_v1';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getLocalDb() {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        settings: { ...clone(DEFAULT_STORE_DATA.settings), ...(parsed.settings || {}) },
        navigation: parsed.navigation || clone(DEFAULT_STORE_DATA.navigation),
        products: parsed.products || clone(DEFAULT_STORE_DATA.products),
        lookbooks: parsed.lookbooks || clone(DEFAULT_STORE_DATA.lookbooks),
        orders: parsed.orders || clone(DEFAULT_STORE_DATA.orders),
        inquiries: parsed.inquiries || clone(DEFAULT_STORE_DATA.inquiries)
      };
    }
  } catch {
    // Fallback to defaults
  }
  const fresh = clone(DEFAULT_STORE_DATA);
  saveLocalDb(fresh);
  return fresh;
}

function saveLocalDb(db) {
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
}

export function resetLocalDb() {
  const fresh = clone(DEFAULT_STORE_DATA);
  saveLocalDb(fresh);
  return fresh;
}

export function exportLocalSnapshot() {
  return getLocalDb();
}

export function importLocalSnapshot(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid JSON backup file');
  const merged = {
    settings: { ...clone(DEFAULT_STORE_DATA.settings), ...(data.settings || {}) },
    navigation: Array.isArray(data.navigation) ? data.navigation : clone(DEFAULT_STORE_DATA.navigation),
    products: Array.isArray(data.products) ? data.products : clone(DEFAULT_STORE_DATA.products),
    lookbooks: Array.isArray(data.lookbooks) ? data.lookbooks : clone(DEFAULT_STORE_DATA.lookbooks),
    orders: Array.isArray(data.orders) ? data.orders : clone(DEFAULT_STORE_DATA.orders),
    inquiries: Array.isArray(data.inquiries) ? data.inquiries : clone(DEFAULT_STORE_DATA.inquiries)
  };
  saveLocalDb(merged);
  return merged;
}

// =============================================================================
// PUBLIC STOREFRONT BOOTSTRAP
// =============================================================================
export async function getStoreBootstrap({ includeDrafts = false } = {}) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    return {
      mode: 'local',
      settings: db.settings,
      navigation: db.navigation
        .filter((n) => includeDrafts || n.is_visible !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
      products: db.products
        .filter((p) => includeDrafts || p.is_published !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
      lookbooks: db.lookbooks
        .filter((l) => includeDrafts || l.is_published !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
    };
  }

  try {
    const [settingsRes, navRes, prodRes, lbRes, lbItemsRes] = await Promise.all([
      sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      sb.from('navigation_links').select('*').order('display_order', { ascending: true }),
      sb.from('products').select('*').order('display_order', { ascending: true }),
      sb.from('lookbooks').select('*').order('display_order', { ascending: true }),
      sb.from('lookbook_items').select('*').order('display_order', { ascending: true })
    ]);

    if (settingsRes.error) throw settingsRes.error;

    const defaults = clone(DEFAULT_STORE_DATA);
    const settings = { ...defaults.settings, ...(settingsRes.data || {}) };
    const navigation = (navRes.data || []).filter((n) => includeDrafts || n.is_visible);

    const defaultBySlug = Object.fromEntries(defaults.products.map((p) => [p.slug, p]));
    const products = (prodRes.data || [])
      .filter((p) => includeDrafts || p.is_published)
      .map((p) => {
        const fallback = defaultBySlug[p.slug];
        return {
          ...p,
          front_image_url: p.front_image_url || fallback?.front_image_url || '',
          back_image_url: p.back_image_url || fallback?.back_image_url || '',
          spin_gif_url: p.spin_gif_url || fallback?.spin_gif_url || '',
          colors: Array.isArray(p.colors) ? p.colors : [],
          sizes: Array.isArray(p.sizes) ? p.sizes : ['S', 'M', 'L']
        };
      });

    const itemsByLb = {};
    (lbItemsRes.data || []).forEach((item) => {
      if (!itemsByLb[item.lookbook_id]) itemsByLb[item.lookbook_id] = [];
      itemsByLb[item.lookbook_id].push(item.product_id);
    });

    const lookbooks = (lbRes.data || [])
      .filter((l) => includeDrafts || l.is_published)
      .map((l, idx) => ({
        ...l,
        model_image_url:
          l.model_image_url || defaults.lookbooks[idx % defaults.lookbooks.length]?.model_image_url || '',
        product_ids: itemsByLb[l.id] || []
      }));

    return { mode: 'supabase', settings, navigation, products, lookbooks };
  } catch (err) {
    console.warn('Supabase read failed, using local fallback:', err.message);
    const db = getLocalDb();
    return {
      mode: 'local-fallback',
      settings: db.settings,
      navigation: db.navigation,
      products: db.products,
      lookbooks: db.lookbooks
    };
  }
}

// =============================================================================
// PUBLIC CHECKOUT & INQUIRIES
// =============================================================================
export async function placeOrder(payload) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    const shipFee = Number(db.settings.shipping_fee ?? 25);
    const freeThresh = Number(db.settings.free_shipping_threshold ?? 450);
    const subtotal = payload.items.reduce(
      (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 1),
      0
    );
    const shipping_fee = subtotal >= freeThresh ? 0 : shipFee;
    const total = subtotal + shipping_fee;
    const order = {
      id: `ord-${Date.now()}`,
      order_code: `#SYL-${Math.floor(10000 + Math.random() * 90000)}`,
      customer_name: payload.customer_name,
      customer_email: payload.customer_email,
      customer_phone: payload.customer_phone,
      shipping_address: payload.shipping_address,
      city: payload.city || '',
      payment_method: payload.payment_method || 'Cash on Delivery',
      notes: payload.notes || '',
      subtotal,
      shipping_fee,
      total,
      status: 'pending',
      created_at: new Date().toISOString(),
      order_items: payload.items
    };
    db.orders.unshift(order);
    saveLocalDb(db);
    return order;
  }

  const { data, error } = await sb.rpc('create_sylphor_order', {
    p_customer_name: payload.customer_name,
    p_customer_email: payload.customer_email,
    p_customer_phone: payload.customer_phone,
    p_shipping_address: payload.shipping_address,
    p_city: payload.city || '',
    p_payment_method: payload.payment_method || 'Cash on Delivery',
    p_notes: payload.notes || '',
    p_items: payload.items
  });
  if (error) throw error;
  return data;
}

export async function submitInquiry(payload) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    const record = {
      id: `inq-${Date.now()}`,
      type: payload.type || 'newsletter',
      name: payload.name || '',
      email: payload.email,
      subject: payload.subject || 'Newsletter Subscription',
      message: payload.message || '',
      is_read: false,
      created_at: new Date().toISOString()
    };
    db.inquiries.unshift(record);
    saveLocalDb(db);
    return record;
  }
  const { error } = await sb.from('inquiries').insert({
    type: payload.type || 'newsletter',
    name: payload.name || '',
    email: payload.email,
    subject: payload.subject || 'Newsletter Subscription',
    message: payload.message || ''
  });
  if (error) throw error;
  return { ok: true };
}

// =============================================================================
// ADMIN AUTHENTICATION
// =============================================================================
export async function getAdminSession() {
  if (!isSupabaseConfigured()) {
    const active = sessionStorage.getItem(LOCAL_ADMIN_KEY) === '1';
    return active ? { mode: 'local', email: 'studio-preview@sylphor.com' } : null;
  }
  const sb = await getSupabase();
  if (!sb) return null;
  const { data: sessionData } = await sb.auth.getSession();
  const session = sessionData?.session;
  if (!session) return null;

  const { data: adminRow, error } = await sb
    .from('admin_users')
    .select('user_id, email')
    .eq('user_id', session.user.id)
    .maybeSingle();

  if (error || !adminRow) return null;
  return { mode: 'supabase', email: adminRow.email, userId: adminRow.user_id };
}

export async function signInAdmin(email, password) {
  if (!isSupabaseConfigured()) {
    sessionStorage.setItem(LOCAL_ADMIN_KEY, '1');
    return { mode: 'local', email: email || 'studio-preview@sylphor.com' };
  }
  const sb = await getSupabase();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const { data: adminRow, error: adminErr } = await sb
    .from('admin_users')
    .select('user_id, email')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (adminErr || !adminRow) {
    await sb.auth.signOut();
    throw new Error('This account is not authorized in admin_users.');
  }
  return { mode: 'supabase', email: adminRow.email, userId: adminRow.user_id };
}

export function enterPreviewAdminMode() {
  sessionStorage.setItem(LOCAL_ADMIN_KEY, '1');
}

export async function signOutAdmin() {
  sessionStorage.removeItem(LOCAL_ADMIN_KEY);
  const sb = await getSupabase();
  if (sb) await sb.auth.signOut();
}

export async function sendAdminPasswordReset(email) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Connect Supabase first to send password reset emails.');
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.href
  });
  if (error) throw error;
}

// =============================================================================
// ADMIN CRUD OPERATIONS
// =============================================================================
export async function getAdminWorkspaceData() {
  const boot = await getStoreBootstrap({ includeDrafts: true });
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    return {
      ...boot,
      orders: db.orders,
      inquiries: db.inquiries
    };
  }
  const [ordersRes, inquiriesRes] = await Promise.all([
    sb
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false }),
    sb.from('inquiries').select('*').order('created_at', { ascending: false })
  ]);
  return {
    ...boot,
    orders: ordersRes.data || [],
    inquiries: inquiriesRes.data || []
  };
}

export async function saveSiteSettings(partialSettings) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    db.settings = { ...db.settings, ...partialSettings };
    saveLocalDb(db);
    return db.settings;
  }
  const payload = { id: 1, ...partialSettings };
  const { data, error } = await sb
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function saveNavigationLinks(links) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    db.navigation = links.map((l, i) => ({
      id: l.id || `nav-${Date.now()}-${i}`,
      label: l.label,
      href: l.href,
      display_order: i + 1,
      is_visible: l.is_visible !== false
    }));
    saveLocalDb(db);
    return db.navigation;
  }
  await sb.from('navigation_links').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  const rows = links.map((l, i) => ({
    label: l.label,
    href: l.href,
    display_order: i + 1,
    is_visible: l.is_visible !== false
  }));
  const { data, error } = await sb.from('navigation_links').insert(rows).select();
  if (error) throw error;
  return data;
}

export async function upsertProduct(product) {
  const cleanSlug = slugify(product.slug || product.name) || `garment-${Date.now()}`;
  const record = {
    ...product,
    slug: cleanSlug,
    price: Number(product.price || 0),
    compare_at_price: product.compare_at_price ? Number(product.compare_at_price) : null,
    stock: Number(product.stock ?? 0),
    display_order: Number(product.display_order ?? 1),
    colors: Array.isArray(product.colors) ? product.colors : [],
    sizes: Array.isArray(product.sizes) ? product.sizes : ['S', 'M', 'L']
  };

  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    const idx = db.products.findIndex((p) => p.id === record.id);
    if (idx >= 0) {
      db.products[idx] = { ...db.products[idx], ...record };
      saveLocalDb(db);
      return db.products[idx];
    }
    const created = { ...record, id: `prod-${Date.now()}` };
    db.products.push(created);
    saveLocalDb(db);
    return created;
  }

  const dbPayload = { ...record };
  if (!dbPayload.id || String(dbPayload.id).startsWith('prod-')) {
    delete dbPayload.id;
  }
  const { data, error } = await sb.from('products').upsert(dbPayload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    db.products = db.products.filter((p) => p.id !== id);
    db.lookbooks.forEach((l) => {
      l.product_ids = (l.product_ids || []).filter((pid) => pid !== id);
    });
    saveLocalDb(db);
    return;
  }
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function upsertLookbook(lookbook) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    const idx = db.lookbooks.findIndex((l) => l.id === lookbook.id);
    if (idx >= 0) {
      db.lookbooks[idx] = { ...db.lookbooks[idx], ...lookbook };
      saveLocalDb(db);
      return db.lookbooks[idx];
    }
    const created = { ...lookbook, id: `lb-${Date.now()}` };
    db.lookbooks.push(created);
    saveLocalDb(db);
    return created;
  }

  const productIds = lookbook.product_ids || [];
  const payload = {
    title: lookbook.title,
    season: lookbook.season,
    subtitle: lookbook.subtitle,
    model_image_url: lookbook.model_image_url || '',
    model_image_path: lookbook.model_image_path || '',
    cta_label: lookbook.cta_label || 'NEXT',
    display_order: Number(lookbook.display_order || 1),
    is_published: lookbook.is_published !== false
  };
  if (lookbook.id && !String(lookbook.id).startsWith('lb-')) {
    payload.id = lookbook.id;
  }

  const { data: savedLb, error } = await sb.from('lookbooks').upsert(payload).select().single();
  if (error) throw error;

  await sb.from('lookbook_items').delete().eq('lookbook_id', savedLb.id);
  if (productIds.length) {
    const rows = productIds.map((pid, idx) => ({
      lookbook_id: savedLb.id,
      product_id: pid,
      display_order: idx + 1
    }));
    await sb.from('lookbook_items').insert(rows);
  }
  return { ...savedLb, product_ids: productIds };
}

export async function deleteLookbook(id) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    db.lookbooks = db.lookbooks.filter((l) => l.id !== id);
    saveLocalDb(db);
    return;
  }
  const { error } = await sb.from('lookbooks').delete().eq('id', id);
  if (error) throw error;
}

export async function updateOrderStatus(orderId, status) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    const ord = db.orders.find((o) => o.id === orderId);
    if (ord) ord.status = status;
    saveLocalDb(db);
    return ord;
  }
  const { data, error } = await sb
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function markInquiryRead(id, isRead = true) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    const inq = db.inquiries.find((x) => x.id === id);
    if (inq) inq.is_read = isRead;
    saveLocalDb(db);
    return;
  }
  const { error } = await sb.from('inquiries').update({ is_read: isRead }).eq('id', id);
  if (error) throw error;
}

export async function deleteInquiry(id) {
  const sb = await getSupabase();
  if (!sb) {
    const db = getLocalDb();
    db.inquiries = db.inquiries.filter((x) => x.id !== id);
    saveLocalDb(db);
    return;
  }
  const { error } = await sb.from('inquiries').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// MEDIA UPLOAD (Supabase Storage + Local Preview DataURL)
// =============================================================================
export async function uploadMediaAsset(bucket, file, previousPath = '') {
  const rules = STORAGE_BUCKETS[bucket];
  if (rules && file.size > rules.maxBytes) {
    throw new Error(`File exceeds ${Math.round(rules.maxBytes / (1024 * 1024))} MB limit.`);
  }

  const sb = await getSupabase();
  if (!sb) {
    if (file.size > 2.5 * 1024 * 1024) {
      throw new Error(
        'In Local Preview mode, files must be under 2.5 MB. Connect Supabase to upload up to 50 MB GIFs/GLB models.'
      );
    }
    const dataUrl = await readFileAsDataUrl(file);
    return { url: dataUrl, path: '' };
  }

  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  const safeBase = slugify(file.name.replace(/\.[^.]+$/, '')) || 'asset';
  const filePath = `${Date.now()}-${safeBase}.${ext}`;

  const { error: uploadErr } = await sb.storage.from(bucket).upload(filePath, file, {
    cacheControl: '3600',
    upsert: false
  });
  if (uploadErr) throw uploadErr;

  if (previousPath && previousPath !== filePath) {
    sb.storage.from(bucket).remove([previousPath]).catch(() => {});
  }

  const { data } = sb.storage.from(bucket).getPublicUrl(filePath);
  return { url: data.publicUrl, path: filePath };
}

export async function listBucketFiles(bucket) {
  const sb = await getSupabase();
  if (!sb) return [];
  const { data, error } = await sb.storage.from(bucket).list('', {
    limit: 50,
    sortBy: { column: 'created_at', order: 'desc' }
  });
  if (error) return [];
  return (data || [])
    .filter((f) => f.name && !f.name.startsWith('.'))
    .map((f) => ({
      name: f.name,
      path: f.name,
      size: f.metadata?.size || 0,
      url: sb.storage.from(bucket).getPublicUrl(f.name).data.publicUrl
    }));
}
