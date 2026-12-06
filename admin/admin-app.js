/**
 * SYLPHOR Admin Studio — Core Router, Overview, Lookbooks, Orders, Customers & Sync
 */
import {
  clearRuntimeSupabaseConfig,
  getEffectiveSupabaseCreds,
  isSupabaseConfigured,
  saveRuntimeSupabaseConfig,
  STORAGE_BUCKETS
} from '../js/config.js';
import { resetSupabaseClient } from '../js/supabase.js';
import {
  deleteInquiry,
  deleteLookbook,
  exportLocalSnapshot,
  getAdminSession,
  getAdminWorkspaceData,
  importLocalSnapshot,
  listBucketFiles,
  markInquiryRead,
  resetLocalDb,
  signOutAdmin,
  updateOrderStatus,
  uploadMediaAsset,
  upsertLookbook
} from '../js/api.js';
import { escapeHtml, formatPrice, getStatusLabel, sanitizeUrl, showToast } from '../js/utils.js';
import { openGarmentDrawer, renderInventoryView } from './inventory.js';
import { renderCustomizerView } from './customizer.js';

const ORDER_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

const state = {
  view: 'overview',
  data: null,
  session: null
};

function openDrawer(title) {
  document.getElementById('admin-drawer-title').textContent = title;
  const backdrop = document.getElementById('admin-drawer-backdrop');
  backdrop.classList.add('is-open');
  return document.getElementById('admin-drawer-body');
}

function closeDrawer() {
  document.getElementById('admin-drawer-backdrop').classList.remove('is-open');
}

async function reload() {
  state.data = await getAdminWorkspaceData();
  renderCurrentView();
}

function renderOverview(container) {
  const orders = state.data.orders || [];
  const products = state.data.products || [];
  const cur = state.data.settings?.currency_symbol || '$';
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const activeOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length;
  const railCount = products.filter((p) => p.show_on_rail !== false).length;

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Revenue</div><div class="kpi-val">${escapeHtml(formatPrice(totalRevenue, cur))}</div></div>
      <div class="kpi-card"><div class="kpi-label">Active Orders</div><div class="kpi-val">${activeOrders}</div></div>
      <div class="kpi-card"><div class="kpi-label">Items on 3D Rail</div><div class="kpi-val">${railCount}</div></div>
      <div class="kpi-card"><div class="kpi-label">Lookbooks</div><div class="kpi-val">${(state.data.lookbooks || []).length}</div></div>
    </div>

    <div class="admin-card">
      <div class="admin-card-head">
        <h2>Recent Orders &amp; Checkout</h2>
        <button class="btn btn-outline btn-sm" id="ov-all-orders" type="button">Manage All Orders</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>
            ${orders
              .slice(0, 6)
              .map(
                (o) => `
                <tr>
                  <td><strong>${escapeHtml(o.order_code)}</strong></td>
                  <td>${escapeHtml(o.customer_name)}</td>
                  <td>${escapeHtml(formatPrice(o.total, cur))}</td>
                  <td>${escapeHtml(o.payment_method)}</td>
                  <td><span class="status-pill ${o.status === 'paid' ? 'status-pill--crimson' : ''}">${escapeHtml(getStatusLabel(o.status))}</span></td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  container.querySelector('#ov-all-orders').addEventListener('click', () => switchView('orders'));
}

function renderLookbooksView(container) {
  const lookbooks = state.data.lookbooks || [];
  const products = state.data.products || [];
  container.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head">
        <h2>Editorial Lookbooks (${lookbooks.length})</h2>
        <button class="btn btn-primary btn-sm" id="lb-add-btn" type="button">+ New Lookbook</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Lookbook</th><th>Season</th><th>Linked Garments</th><th>Actions</th></tr></thead>
          <tbody>
            ${lookbooks
              .map(
                (l) => `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:0.75rem;">
                      <img src="${escapeHtml(sanitizeUrl(l.model_image_url))}" alt="" style="width:46px;height:56px;object-fit:cover;border-radius:6px;">
                      <strong>${escapeHtml(l.title)}</strong>
                    </div>
                  </td>
                  <td>${escapeHtml(l.season)}</td>
                  <td>${(l.product_ids || []).length} pieces</td>
                  <td>
                    <button class="btn btn-outline btn-sm" data-edit-lb="${escapeHtml(l.id)}" type="button">Edit</button>
                    <button class="btn btn-outline btn-sm" data-del-lb="${escapeHtml(l.id)}" type="button" style="color:var(--accent-crimson);">Delete</button>
                  </td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  function openLbDrawer(existing) {
    const draft = existing
      ? JSON.parse(JSON.stringify(existing))
      : {
          title: '',
          season: 'WINTER ARCHIVE 26',
          subtitle: '',
          model_image_url: '',
          model_image_path: '',
          cta_label: 'NEXT',
          display_order: lookbooks.length + 1,
          is_published: true,
          product_ids: []
        };
    const body = openDrawer(existing ? 'EDIT LOOKBOOK' : 'NEW LOOKBOOK');
    body.innerHTML = `
      <form id="lb-form" style="display:flex;flex-direction:column;gap:0.85rem;">
        <div class="form-field"><label class="form-label">Lookbook Title *</label><input class="form-input" name="title" required value="${escapeHtml(draft.title)}"></div>
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Season Badge</label><input class="form-input" name="season" value="${escapeHtml(draft.season)}"></div>
          <div class="form-field"><label class="form-label">Next Button Text</label><input class="form-input" name="cta_label" value="${escapeHtml(draft.cta_label || 'NEXT')}"></div>
        </div>
        <div class="form-field"><label class="form-label">Subtitle</label><textarea class="form-textarea" name="subtitle">${escapeHtml(draft.subtitle)}</textarea></div>
        <div class="form-field">
          <label class="form-label">Editorial Model Photo</label>
          <div class="upload-box">
            <input type="file" id="up-lb-img" accept="image/*">
            <input class="form-input" name="model_image_url" value="${escapeHtml(draft.model_image_url)}">
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">Linked Garments ("Complete The Look")</label>
          <div style="display:flex;flex-direction:column;gap:0.4rem;max-height:190px;overflow-y:auto;border:1px solid var(--border-color);padding:0.65rem;border-radius:8px;">
            ${products
              .map(
                (p) => `
                <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.84rem;">
                  <input type="checkbox" name="product_ids" value="${escapeHtml(p.id)}" ${(draft.product_ids || []).includes(p.id) ? 'checked' : ''}>
                  <span>${escapeHtml(p.name)}</span>
                </label>
              `
              )
              .join('')}
          </div>
        </div>
        <button class="btn btn-primary" type="submit">Save Lookbook</button>
      </form>
    `;

    const form = body.querySelector('#lb-form');
    form.querySelector('#up-lb-img').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const res = await uploadMediaAsset('lookbooks', f, draft.model_image_path);
      form.elements.model_image_url.value = res.url;
      draft.model_image_path = res.path;
      showToast('Lookbook photo uploaded');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await upsertLookbook({
        ...draft,
        title: fd.get('title'),
        season: fd.get('season'),
        cta_label: fd.get('cta_label'),
        subtitle: fd.get('subtitle'),
        model_image_url: fd.get('model_image_url'),
        product_ids: fd.getAll('product_ids')
      });
      closeDrawer();
      showToast('Lookbook saved');
      await reload();
    });
  }

  container.querySelector('#lb-add-btn').addEventListener('click', () => openLbDrawer(null));
  container.querySelectorAll('[data-edit-lb]').forEach((b) => {
    b.addEventListener('click', () => openLbDrawer(lookbooks.find((x) => x.id === b.dataset.editLb)));
  });
  container.querySelectorAll('[data-del-lb]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!confirm('Delete this lookbook?')) return;
      await deleteLookbook(b.dataset.delLb);
      showToast('Lookbook deleted');
      await reload();
    });
  });
}

function renderOrdersView(container) {
  const orders = state.data.orders || [];
  const cur = state.data.settings?.currency_symbol || '$';
  container.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head"><h2>Orders &amp; Checkout Management (${orders.length})</h2></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Address</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            ${orders
              .map(
                (o) => `
                <tr>
                  <td><strong>${escapeHtml(o.order_code)}</strong><div style="font-size:0.72rem;color:var(--text-muted);">${new Date(o.created_at).toLocaleDateString()}</div></td>
                  <td>${escapeHtml(o.customer_name)}<div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(o.customer_phone)} · ${escapeHtml(o.customer_email)}</div></td>
                  <td style="max-width:220px;font-size:0.8rem;">${escapeHtml(o.shipping_address)} ${escapeHtml(o.city)}</td>
                  <td style="font-size:0.78rem;">${(o.order_items || []).map((i) => `${escapeHtml(i.product_name)} (${escapeHtml(i.selected_size)} ×${i.quantity})`).join('<br>')}</td>
                  <td><strong>${escapeHtml(formatPrice(o.total, cur))}</strong></td>
                  <td>
                    <select class="form-select" data-order-status="${escapeHtml(o.id)}" style="min-width:120px;">
                      ${ORDER_STATUSES.map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${getStatusLabel(st)}</option>`).join('')}
                    </select>
                  </td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-order-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      await updateOrderStatus(sel.dataset.orderStatus, sel.value);
      showToast(`Order status updated to ${getStatusLabel(sel.value)}`);
      await reload();
    });
  });
}

function renderCustomersView(container) {
  const inquiries = state.data.inquiries || [];
  const orders = state.data.orders || [];
  container.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head"><h2>Newsletter &amp; Inquiries (${inquiries.length})</h2></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Type</th><th>Email</th><th>Subject / Message</th><th>Actions</th></tr></thead>
          <tbody>
            ${inquiries
              .map(
                (inq) => `
                <tr>
                  <td><span class="status-pill">${escapeHtml(inq.type)}</span></td>
                  <td><strong>${escapeHtml(inq.email)}</strong></td>
                  <td>${escapeHtml(inq.subject)} — ${escapeHtml(inq.message)}</td>
                  <td>
                    <button class="btn btn-outline btn-sm" data-read-inq="${escapeHtml(inq.id)}" type="button">${inq.is_read ? 'Read' : 'Mark Read'}</button>
                    <button class="btn btn-outline btn-sm" data-del-inq="${escapeHtml(inq.id)}" type="button" style="color:var(--accent-crimson);">Delete</button>
                  </td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="admin-card">
      <div class="admin-card-head"><h2>Customer Directory (${orders.length} Orders)</h2></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th></tr></thead>
          <tbody>
            ${orders
              .map(
                (o) => `<tr><td>${escapeHtml(o.customer_name)}</td><td>${escapeHtml(o.customer_email)}</td><td>${escapeHtml(o.customer_phone)}</td><td>${escapeHtml(o.city)}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  container.querySelectorAll('[data-read-inq]').forEach((b) => {
    b.addEventListener('click', async () => {
      await markInquiryRead(b.dataset.readInq, true);
      await reload();
    });
  });
  container.querySelectorAll('[data-del-inq]').forEach((b) => {
    b.addEventListener('click', async () => {
      await deleteInquiry(b.dataset.delInq);
      await reload();
    });
  });
}

async function renderMediaSyncView(container) {
  const { url, anonKey } = getEffectiveSupabaseCreds();
  const buckets = Object.keys(STORAGE_BUCKETS);

  container.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head"><h2>Supabase Database &amp; Storage Connection</h2></div>
      <form id="sync-sb-form" style="display:flex;flex-direction:column;gap:0.85rem;">
        <div class="form-grid">
          <div class="form-field"><label class="form-label">Supabase Project URL</label><input class="form-input" name="url" value="${escapeHtml(url)}" placeholder="https://xxxx.supabase.co"></div>
          <div class="form-field"><label class="form-label">Supabase Anon / Publishable Key</label><input class="form-input" name="anonKey" value="${escapeHtml(anonKey)}" placeholder="eyJ..."></div>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" type="submit">Connect Supabase</button>
          <button class="btn btn-outline btn-sm" id="sync-clear-btn" type="button">Switch to Local Mode</button>
        </div>
      </form>
    </div>

    <div class="admin-card">
      <div class="admin-card-head"><h2>Backup &amp; Restore Storefront Data</h2></div>
      <div style="display:flex;gap:0.65rem;flex-wrap:wrap;align-items:center;">
        <button class="btn btn-outline btn-sm" id="export-json-btn" type="button">Export Store JSON</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          Import Store JSON <input type="file" id="import-json-input" accept="application/json" style="display:none;">
        </label>
        <button class="btn btn-crimson btn-sm" id="reset-local-btn" type="button">Reset Local Demo Data</button>
      </div>
    </div>

    <div class="admin-card">
      <div class="admin-card-head"><h2>Supabase Storage Media Library</h2></div>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.85rem;">
        <select class="form-select" id="media-bucket-sel" style="max-width:260px;">
          ${buckets.map((b) => `<option value="${b}">${escapeHtml(STORAGE_BUCKETS[b].label)} (${b})</option>`).join('')}
        </select>
        <input type="file" id="media-direct-upload" class="form-input" style="max-width:300px;">
      </div>
      <div id="media-files-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:0.8rem;"></div>
    </div>
  `;

  container.querySelector('#sync-sb-form').addEventListener('submit', (e) => {
    e.preventDefault();
    saveRuntimeSupabaseConfig(e.target.elements.url.value, e.target.elements.anonKey.value);
    resetSupabaseClient();
    showToast('Supabase configuration saved — reloading...');
    setTimeout(() => window.location.reload(), 600);
  });

  container.querySelector('#sync-clear-btn').addEventListener('click', () => {
    clearRuntimeSupabaseConfig();
    resetSupabaseClient();
    window.location.reload();
  });

  container.querySelector('#export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(exportLocalSnapshot(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sylphor-backup-${Date.now()}.json`;
    a.click();
  });

  container.querySelector('#import-json-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    importLocalSnapshot(JSON.parse(text));
    showToast('Backup imported');
    await reload();
  });

  container.querySelector('#reset-local-btn').addEventListener('click', async () => {
    if (!confirm('Reset local demo catalog & settings to SYLPHOR defaults?')) return;
    resetLocalDb();
    showToast('Defaults restored');
    await reload();
  });

  const bucketSel = container.querySelector('#media-bucket-sel');
  async function loadBucket() {
    const listEl = container.querySelector('#media-files-list');
    if (!isSupabaseConfigured()) {
      listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.84rem;grid-column:1/-1;">Connect Supabase above to browse remote Storage buckets.</p>`;
      return;
    }
    const files = await listBucketFiles(bucketSel.value);
    listEl.innerHTML = files.length
      ? files
          .map(
            (f) => `
            <div style="border:1px solid var(--border-color);border-radius:8px;padding:0.5rem;font-size:0.74rem;word-break:break-all;">
              <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-crimson);font-weight:600;">${escapeHtml(f.name)}</a>
            </div>
          `
          )
          .join('')
      : `<p style="color:var(--text-muted);font-size:0.84rem;">No files in this bucket yet.</p>`;
  }
  bucketSel.addEventListener('change', loadBucket);
  container.querySelector('#media-direct-upload').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      await uploadMediaAsset(bucketSel.value, f);
      showToast('Uploaded to bucket');
      loadBucket();
    } catch (err) {
      showToast(err.message || 'Upload failed', 'crimson');
    }
  });
  loadBucket();
}

function renderCurrentView() {
  const container = document.getElementById('admin-content');
  const titleMap = {
    overview: 'Overview',
    inventory: '3D Rail Inventory',
    lookbooks: 'Lookbooks',
    orders: 'Orders & Checkout',
    customers: 'Customers & Inquiries',
    customizer: 'Website Customizer',
    media: 'Media & Database Sync'
  };
  document.getElementById('admin-page-title').textContent = titleMap[state.view] || 'Overview';

  const ctx = { data: state.data, reload, openDrawer, closeDrawer };
  if (state.view === 'overview') renderOverview(container);
  else if (state.view === 'inventory') renderInventoryView(container, ctx);
  else if (state.view === 'lookbooks') renderLookbooksView(container);
  else if (state.view === 'orders') renderOrdersView(container);
  else if (state.view === 'customers') renderCustomersView(container);
  else if (state.view === 'customizer') renderCustomizerView(container, ctx);
  else if (state.view === 'media') renderMediaSyncView(container);
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll('.admin-nav-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.view === view);
  });
  document.getElementById('admin-sidebar').classList.remove('is-open');
  renderCurrentView();
}

async function bootAdmin() {
  const session = await getAdminSession();
  if (!session) {
    window.location.href = './login.html';
    return;
  }
  state.session = session;
  const modePill = document.getElementById('admin-mode-pill');
  modePill.textContent = session.mode === 'supabase' ? 'Supabase Live' : 'Local Studio Preview';
  if (session.mode === 'supabase') modePill.classList.add('status-pill--crimson');

  document.getElementById('admin-nav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-view]');
    if (btn) switchView(btn.dataset.view);
  });
  document.getElementById('mobile-sidebar-toggle').addEventListener('click', () => {
    document.getElementById('admin-sidebar').classList.toggle('is-open');
  });
  document.getElementById('admin-drawer-close').addEventListener('click', closeDrawer);
  document.getElementById('admin-logout-btn').addEventListener('click', async () => {
    await signOutAdmin();
    window.location.href = './login.html';
  });

  state.data = await getAdminWorkspaceData();
  document.getElementById('quick-add-garment-btn').addEventListener('click', () => {
    openGarmentDrawer(null, { data: state.data, reload, openDrawer, closeDrawer });
  });
  renderCurrentView();
}

bootAdmin();
