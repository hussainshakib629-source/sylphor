/**
 * SYLPHOR Admin — 3D Rail Inventory & Add/Edit 3D Garment Drawer
 */
import { deleteProduct, uploadMediaAsset, upsertProduct } from '../js/api.js';
import { GarmentInspector3D } from '../js/three-wardrobe.js';
import { escapeHtml, formatPrice, getStatusLabel, sanitizeUrl, showToast } from '../js/utils.js';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const GARMENT_TYPES = ['coat', 'hoodie', 'sweater', 'shirt', 'dress', 'trousers', 'tee'];
const STATUS_OPTIONS = ['live_3d', 'in_stock', 'low_stock', 'draft'];

export function renderInventoryView(container, ctx) {
  const cur = ctx.data.settings?.currency_symbol || '$';
  const products = ctx.data.products || [];

  container.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head">
        <h2>3D Rail Inventory (${products.length})</h2>
        <button class="btn btn-primary btn-sm" id="inv-add-btn" type="button">+ Add / Edit 3D Garment</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Garment</th>
              <th>Type / 3D Media</th>
              <th>Colors</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${products
              .map((p) => {
                const badgeCls =
                  p.status === 'live_3d' || p.status === 'low_stock'
                    ? 'status-pill status-pill--crimson'
                    : 'status-pill status-pill--dark';
                return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:0.75rem;">
                        <img src="${escapeHtml(sanitizeUrl(p.front_image_url))}" alt="" style="width:44px;height:52px;object-fit:cover;border-radius:6px;background:var(--bg-primary);">
                        <div>
                          <strong>${escapeHtml(p.name)}</strong>
                          <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(p.category)}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style="text-transform:capitalize;">${escapeHtml(p.garment_type)}</span>
                      <div style="font-size:0.72rem;color:var(--text-muted);">
                        ${p.spin_gif_url ? 'GIF/Video Attached' : 'Procedural 3D'}
                        ${p.show_on_rail ? ' · On Rail' : ''}
                      </div>
                    </td>
                    <td>
                      <div style="display:flex;gap:4px;">
                        ${(p.colors || [])
                          .map(
                            (c) =>
                              `<span title="${escapeHtml(c.name)}" style="width:14px;height:14px;border-radius:99px;background:${escapeHtml(c.hex)};border:1px solid rgba(0,0,0,0.2);display:inline-block;"></span>`
                          )
                          .join('')}
                      </div>
                    </td>
                    <td>${Number(p.stock || 0)}</td>
                    <td><strong>${escapeHtml(formatPrice(p.price, cur))}</strong></td>
                    <td><span class="${badgeCls}">${escapeHtml(getStatusLabel(p.status))}</span></td>
                    <td>
                      <div style="display:flex;gap:0.4rem;">
                        <button class="btn btn-outline btn-sm" data-edit-prod="${escapeHtml(p.id)}" type="button">Edit</button>
                        <button class="btn btn-outline btn-sm" data-del-prod="${escapeHtml(p.id)}" type="button" style="color:var(--accent-crimson);">Delete</button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelector('#inv-add-btn').addEventListener('click', () => openGarmentDrawer(null, ctx));
  container.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = products.find((p) => p.id === btn.dataset.editProd);
      openGarmentDrawer(prod, ctx);
    });
  });
  container.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this garment from catalog?')) return;
      try {
        await deleteProduct(btn.dataset.delProd);
        showToast('Garment deleted');
        await ctx.reload();
      } catch (err) {
        showToast(err.message || 'Delete failed', 'crimson');
      }
    });
  });
}

export async function openGarmentDrawer(existing, ctx) {
  const isNew = !existing;
  const draft = existing
    ? JSON.parse(JSON.stringify(existing))
    : {
        name: '',
        category: 'Outerwear',
        price: 350,
        compare_at_price: '',
        stock: 20,
        status: 'live_3d',
        garment_type: 'coat',
        description: '',
        fabric_care: '100% Virgin Wool · Dry Clean Only',
        front_image_url: '',
        front_image_path: '',
        back_image_url: '',
        back_image_path: '',
        spin_gif_url: '',
        spin_gif_path: '',
        model_3d_url: '',
        model_3d_path: '',
        colors: [
          { name: 'Obsidian', hex: '#141414' },
          { name: 'Warm Camel', hex: '#9E8770' },
          { name: 'Crimson', hex: '#B91C1C' }
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        show_on_rail: true,
        is_featured: true,
        is_published: true,
        display_order: (ctx.data.products?.length || 0) + 1
      };

  const drawerBody = ctx.openDrawer(isNew ? 'ADD 3D GARMENT' : 'EDIT 3D GARMENT');
  drawerBody.innerHTML = `
    <div style="background:var(--bg-primary);border:1px solid var(--border-color);border-radius:10px;padding:0.65rem;text-align:center;">
      <canvas id="admin-garment-preview" style="width:100%;height:190px;display:block;"></canvas>
      <div style="font-size:0.72rem;color:var(--text-muted);">Live 3D Silhouette Preview (drag to rotate)</div>
    </div>

    <form id="garment-form" style="display:flex;flex-direction:column;gap:0.85rem;">
      <div class="form-field">
        <label class="form-label">Garment Name *</label>
        <input class="form-input" name="name" required value="${escapeHtml(draft.name)}" placeholder="e.g. Sylphor Wool Coat">
      </div>

      <div class="form-grid">
        <div class="form-field">
          <label class="form-label">Category</label>
          <input class="form-input" name="category" value="${escapeHtml(draft.category)}" placeholder="Outerwear / Knitwear / Dresses">
        </div>
        <div class="form-field">
          <label class="form-label">3D Garment Shape</label>
          <select class="form-select" name="garment_type" id="g-type-select">
            ${GARMENT_TYPES.map((t) => `<option value="${t}" ${draft.garment_type === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="form-grid">
        <div class="form-field">
          <label class="form-label">Price *</label>
          <input class="form-input" name="price" type="number" step="0.01" required value="${escapeHtml(draft.price)}">
        </div>
        <div class="form-field">
          <label class="form-label">Stock Quantity</label>
          <input class="form-input" name="stock" type="number" min="0" value="${escapeHtml(draft.stock)}">
        </div>
        <div class="form-field">
          <label class="form-label">Status</label>
          <select class="form-select" name="status">
            ${STATUS_OPTIONS.map((s) => `<option value="${s}" ${draft.status === s ? 'selected' : ''}>${getStatusLabel(s)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="form-grid">
        <div class="form-field">
          <label class="form-label">Front Image / Texture</label>
          <div class="upload-box">
            <input type="file" id="up-front" accept="image/*" style="font-size:0.76rem;max-width:100%;">
            <input class="form-input" name="front_image_url" value="${escapeHtml(draft.front_image_url)}" placeholder="Or paste URL">
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">Back Image / Texture</label>
          <div class="upload-box">
            <input type="file" id="up-back" accept="image/*" style="font-size:0.76rem;max-width:100%;">
            <input class="form-input" name="back_image_url" value="${escapeHtml(draft.back_image_url)}" placeholder="Or paste URL">
          </div>
        </div>
      </div>

      <div class="form-field">
        <label class="form-label">360° GIF / Spin Video Upload (Optional)</label>
        <div class="upload-box">
          <input type="file" id="up-gif" accept="image/gif,image/webp,video/mp4,video/webm" style="font-size:0.76rem;max-width:100%;">
          <input class="form-input" name="spin_gif_url" value="${escapeHtml(draft.spin_gif_url)}" placeholder="GIF or MP4 URL for 360° view">
        </div>
      </div>

      <div class="form-field">
        <label class="form-label">3D Model (.GLB / .GLTF) Upload (Optional)</label>
        <div class="upload-box">
          <input type="file" id="up-glb" accept=".glb,.gltf" style="font-size:0.76rem;max-width:100%;">
          <input class="form-input" name="model_3d_url" value="${escapeHtml(draft.model_3d_url)}" placeholder="Optional .glb URL">
        </div>
      </div>

      <div class="form-field">
        <label class="form-label">Color Swatches</label>
        <div id="swatches-editor" style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;"></div>
        <div style="display:flex;gap:0.4rem;margin-top:0.4rem;">
          <input type="color" id="new-swatch-hex" value="#B91C1C" style="width:42px;height:34px;border:none;background:none;cursor:pointer;">
          <input class="form-input" id="new-swatch-name" placeholder="Color name (e.g. Crimson)" style="flex:1;">
          <button class="btn btn-outline btn-sm" type="button" id="add-swatch-btn">Add Color</button>
        </div>
      </div>

      <div class="form-field">
        <label class="form-label">Available Sizes</label>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          ${ALL_SIZES.map(
            (sz) => `
            <label style="display:inline-flex;align-items:center;gap:0.35rem;border:1px solid var(--border-color);padding:0.35rem 0.65rem;border-radius:6px;cursor:pointer;">
              <input type="checkbox" name="sizes" value="${sz}" ${(draft.sizes || []).includes(sz) ? 'checked' : ''}>
              <span>${sz}</span>
            </label>
          `
          ).join('')}
        </div>
      </div>

      <div class="form-field">
        <label class="form-label">Description</label>
        <textarea class="form-textarea" name="description">${escapeHtml(draft.description)}</textarea>
      </div>

      <div class="form-field">
        <label class="form-label">Fabric &amp; Care</label>
        <input class="form-input" name="fabric_care" value="${escapeHtml(draft.fabric_care)}">
      </div>

      <div style="display:flex;gap:1rem;flex-wrap:wrap;">
        <label style="display:flex;align-items:center;gap:0.4rem;font-size:0.84rem;">
          <input type="checkbox" name="show_on_rail" ${draft.show_on_rail !== false ? 'checked' : ''}> Show on 3D Rail
        </label>
        <label style="display:flex;align-items:center;gap:0.4rem;font-size:0.84rem;">
          <input type="checkbox" name="is_published" ${draft.is_published !== false ? 'checked' : ''}> Published
        </label>
      </div>

      <button class="btn btn-primary" type="submit" style="width:100%;">SAVE TO DATABASE</button>
    </form>
  `;

  // Live 3D preview inside drawer
  const previewCanvas = drawerBody.querySelector('#admin-garment-preview');
  const preview3D = new GarmentInspector3D(previewCanvas);
  await preview3D.init();
  preview3D.setGarment(draft, draft.colors?.[0]?.hex || '#141414');

  const form = drawerBody.querySelector('#garment-form');
  form.querySelector('#g-type-select').addEventListener('change', (e) => {
    draft.garment_type = e.target.value;
    preview3D.setGarment(draft, draft.colors?.[0]?.hex || '#141414');
  });

  function renderSwatches() {
    const wrap = form.querySelector('#swatches-editor');
    wrap.innerHTML = draft.colors
      .map(
        (c, idx) => `
        <span style="display:inline-flex;align-items:center;gap:0.35rem;border:1px solid var(--border-color);padding:0.25rem 0.55rem;border-radius:99px;font-size:0.78rem;">
          <span style="width:12px;height:12px;border-radius:99px;background:${escapeHtml(c.hex)};"></span>
          ${escapeHtml(c.name)}
          <button type="button" data-rm-swatch="${idx}" style="border:none;background:none;cursor:pointer;color:var(--accent-crimson);font-weight:700;">&times;</button>
        </span>
      `
      )
      .join('');
    wrap.querySelectorAll('[data-rm-swatch]').forEach((b) => {
      b.addEventListener('click', () => {
        draft.colors.splice(Number(b.dataset.rmSwatch), 1);
        renderSwatches();
      });
    });
  }
  renderSwatches();

  form.querySelector('#add-swatch-btn').addEventListener('click', () => {
    const hex = form.querySelector('#new-swatch-hex').value;
    const name = form.querySelector('#new-swatch-name').value.trim() || hex;
    draft.colors.push({ name, hex });
    form.querySelector('#new-swatch-name').value = '';
    renderSwatches();
    preview3D.setColor(hex);
  });

  async function wireUpload(inputId, bucket, urlField, pathField) {
    form.querySelector(inputId).addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        showToast('Uploading media...');
        const res = await uploadMediaAsset(bucket, file, draft[pathField]);
        form.elements[urlField].value = res.url;
        draft[urlField] = res.url;
        draft[pathField] = res.path;
        showToast('Upload complete');
      } catch (err) {
        showToast(err.message || 'Upload failed', 'crimson');
      }
    });
  }
  wireUpload('#up-front', 'garments', 'front_image_url', 'front_image_path');
  wireUpload('#up-back', 'garments', 'back_image_url', 'back_image_path');
  wireUpload('#up-gif', 'garment-media-3d', 'spin_gif_url', 'spin_gif_path');
  wireUpload('#up-glb', 'garment-media-3d', 'model_3d_url', 'model_3d_path');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const sizes = fd.getAll('sizes');
    try {
      await upsertProduct({
        ...draft,
        name: fd.get('name'),
        category: fd.get('category'),
        garment_type: fd.get('garment_type'),
        price: Number(fd.get('price')),
        stock: Number(fd.get('stock')),
        status: fd.get('status'),
        front_image_url: fd.get('front_image_url'),
        back_image_url: fd.get('back_image_url'),
        spin_gif_url: fd.get('spin_gif_url'),
        model_3d_url: fd.get('model_3d_url'),
        description: fd.get('description'),
        fabric_care: fd.get('fabric_care'),
        sizes: sizes.length ? sizes : ['M'],
        show_on_rail: form.elements.show_on_rail.checked,
        is_published: form.elements.is_published.checked
      });
      preview3D.dispose();
      ctx.closeDrawer();
      showToast('Garment saved to database');
      await ctx.reload();
    } catch (err) {
      showToast(err.message || 'Save failed', 'crimson');
    }
  });
}
