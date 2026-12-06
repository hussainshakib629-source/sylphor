/**
 * SYLPHOR — Public 3D Luxury Storefront Controller
 */
import { getStoreBootstrap, placeOrder, submitInquiry } from './api.js';
import { GarmentInspector3D, WardrobeRail3D } from './three-wardrobe.js';
import {
  applyThemeTokens,
  escapeHtml,
  formatPrice,
  sanitizeUrl,
  showToast
} from './utils.js';

const CART_KEY = 'sylphor_cart_v1';

const state = {
  settings: null,
  navigation: [],
  products: [],
  lookbooks: [],
  lookbookIdx: 0,
  railCategory: 'All',
  railFocusedProduct: null,
  inspectorProduct: null,
  inspectorColor: null,
  inspectorSize: 'M',
  searchQuery: '',
  cart: [],
  rail3D: null,
  inspector3D: null
};

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    state.cart = raw ? JSON.parse(raw) || [] : [];
  } catch {
    state.cart = [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  updateBagCountBadge();
}

function currency() {
  return state.settings?.currency_symbol || '$';
}

// =============================================================================
// CUSTOMIZABLE BRANDING, HEADER, SECTIONS & FOOTER
// =============================================================================
function renderCustomizableBranding() {
  const s = state.settings;
  applyThemeTokens(s.theme_tokens || {});
  document.title = `${s.brand_name || 'SYLPHOR'} — ${s.brand_tagline || '3D Luxury Fashion'}`;

  if (s.favicon_url) {
    const fav = document.getElementById('site-favicon');
    if (fav) fav.href = sanitizeUrl(s.favicon_url);
  }

  // Announcement Bar
  const annEl = document.getElementById('announcement-bar');
  const showAnn = s.announcement_enabled && s.section_visibility?.announcement !== false;
  annEl.style.display = showAnn ? 'block' : 'none';
  annEl.textContent = s.announcement_text || '';

  // Sticky Header & Search visibility
  const headerEl = document.getElementById('site-header');
  headerEl.classList.toggle('is-sticky', s.header_sticky !== false);
  const searchBtn = document.getElementById('search-toggle-btn');
  searchBtn.style.display = s.header_show_search === false ? 'none' : 'inline-flex';
  document.getElementById('header-bag-label').textContent = s.header_bag_label || 'BAG';

  // Brand Logo (Custom Image OR Monogram + Wordmark)
  const logoWrap = document.getElementById('brand-logo-wrap');
  const customLogo = sanitizeUrl(s.logo_light_url || s.logo_dark_url);
  if (s.logo_mode === 'custom_image' && customLogo) {
    logoWrap.innerHTML = `<img class="brand-custom-logo" src="${escapeHtml(customLogo)}" alt="${escapeHtml(s.brand_name)}">`;
  } else {
    logoWrap.innerHTML = `
      <img class="brand-monogram" src="./assets/images/sylphor-monogram.svg" alt="${escapeHtml(s.brand_name)} Monogram">
      <span class="brand-wordmark">${escapeHtml(s.brand_name || 'SYLPHOR')}</span>
    `;
  }

  // Navigation Links (Desktop + Mobile Drawer with Admin link)
  const navHtml = state.navigation
    .map(
      (n) =>
        `<li><a class="nav-link" href="${escapeHtml(sanitizeUrl(n.href) || '#')}">${escapeHtml(n.label)}</a></li>`
    )
    .join('');
  document.getElementById('header-nav-list').innerHTML = navHtml;
  document.getElementById('mobile-nav-list').innerHTML =
    navHtml + `<li><a class="nav-link" href="./admin/index.html">Admin Studio</a></li>`;

  // Hero & Section Copy
  document.getElementById('hero-badge').textContent = s.hero_badge || '';
  document.getElementById('hero-title').textContent = s.hero_title || '';
  document.getElementById('hero-subtitle').textContent = s.hero_subtitle || '';
  document.getElementById('hero-cta-primary').textContent = s.hero_cta_primary || 'ENTER 3D RAIL';
  document.getElementById('hero-cta-secondary').textContent = s.hero_cta_secondary || 'VIEW COLLECTION';
  document.getElementById('rail-title').textContent = s.rail_title || 'The Rail';
  document.getElementById('rail-subtitle').textContent = s.rail_subtitle || '';
  document.getElementById('inspector-heading').textContent = s.inspector_title || '3D GARMENT INSPECTOR';
  document.getElementById('collection-title').textContent = s.collection_title || 'CURATED ARCHIVE';
  document.getElementById('collection-subtitle').textContent = s.collection_subtitle || '';

  // Atelier
  document.getElementById('atelier-badge').textContent = s.atelier_badge || 'THE MAISON';
  document.getElementById('atelier-title').textContent = s.atelier_title || '';
  document.getElementById('atelier-body').textContent = s.atelier_body || '';
  const atelierImg = document.getElementById('atelier-image');
  atelierImg.src = sanitizeUrl(s.atelier_image_url) || state.lookbooks[0]?.model_image_url || './assets/images/lookbook-1.jpg';

  // Newsletter & Footer
  document.getElementById('newsletter-title').textContent = s.newsletter_title || '';
  document.getElementById('newsletter-subtitle').textContent = s.newsletter_subtitle || '';
  document.getElementById('footer-brand-name').textContent = s.brand_name || 'SYLPHOR';
  document.getElementById('footer-bio').textContent = s.footer_bio || '';
  document.getElementById('footer-contact-line').textContent = [
    s.footer_email,
    s.footer_phone,
    s.footer_address
  ]
    .filter(Boolean)
    .join(' · ');
  document.getElementById('footer-copyright').textContent = s.footer_copyright || '';

  const cols = Array.isArray(s.footer_columns) ? s.footer_columns : [];
  for (let i = 0; i < 3; i += 1) {
    const el = document.getElementById(`footer-col-${i}`);
    const col = cols[i];
    if (!col) {
      el.innerHTML = '';
      continue;
    }
    el.innerHTML = `
      <h4>${escapeHtml(col.title)}</h4>
      <ul class="footer-links">
        ${(col.links || [])
          .map(
            (l) =>
              `<li><a href="${escapeHtml(sanitizeUrl(l.href) || '#')}">${escapeHtml(l.label)}</a></li>`
          )
          .join('')}
      </ul>
    `;
  }

  const socials = s.social_links || {};
  document.getElementById('footer-socials').innerHTML = Object.entries(socials)
    .filter(([, url]) => Boolean(url))
    .map(
      ([k, url]) =>
        `<a href="${escapeHtml(sanitizeUrl(url))}" target="_blank" rel="noopener noreferrer" style="text-transform:uppercase;letter-spacing:0.1em;">${escapeHtml(k)}</a>`
    )
    .join('');

  // Section Visibility Toggles
  const vis = s.section_visibility || {};
  document.getElementById('lookbook').style.display = vis.hero_lookbook === false ? 'none' : '';
  document.getElementById('the-rail').style.display = vis.the_rail === false ? 'none' : '';
  document.getElementById('collection').style.display = vis.collection_grid === false ? 'none' : '';
  document.getElementById('atelier').style.display = vis.atelier_story === false ? 'none' : '';
  document.getElementById('newsletter-section').style.display = vis.newsletter === false ? 'none' : '';
  document.getElementById('footer').style.display = vis.footer === false ? 'none' : '';
}

// =============================================================================
// LOOKBOOK & VIDEO-1 GARMENT-INTO-BAG DROP ANIMATION
// =============================================================================
function getActiveLookItems() {
  const lbs = state.lookbooks;
  if (!lbs.length) return [];
  const idx = state.lookbookIdx % lbs.length;
  const lb = lbs[idx];
  const byId = Object.fromEntries(state.products.map((p) => [p.id, p]));
  let items = (lb.product_ids || []).map((id) => byId[id]).filter(Boolean);
  if (!items.length) items = state.products.slice(0, 3);
  return items;
}

function renderLookbook() {
  const lbs = state.lookbooks;
  if (!lbs.length) return;
  const idx = state.lookbookIdx % lbs.length;
  const lb = lbs[idx];

  const imgEl = document.getElementById('lookbook-image');
  imgEl.style.opacity = '0.35';
  imgEl.src = sanitizeUrl(lb.model_image_url) || './assets/images/lookbook-1.jpg';
  requestAnimationFrame(() => {
    imgEl.style.opacity = '1';
  });

  document.getElementById('lookbook-season').textContent = lb.season || '';
  document.getElementById('lookbook-title').textContent = lb.title || '';
  document.getElementById('lookbook-subtitle').textContent = lb.subtitle || '';
  document.getElementById('lookbook-next-btn').textContent =
    lb.cta_label || state.settings?.lookbook_next_label || 'NEXT';
  document.getElementById('lookbook-counter').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(lbs.length).padStart(2, '0')}`;

  document.getElementById('lookbook-dots').innerHTML = lbs
    .map(
      (_, i) =>
        `<button class="lookbook-dot ${i === idx ? 'is-active' : ''}" data-lb-idx="${i}" type="button" aria-label="Look ${i + 1}"></button>`
    )
    .join('');

  const items = getActiveLookItems();
  const cur = currency();
  const totalSum = items.reduce((s, p) => s + Number(p.price || 0), 0);
  document.getElementById('complete-look-total').textContent = formatPrice(totalSum, cur);

  document.getElementById('look-cards-list').innerHTML = items
    .map((p) => {
      const sizes = p.sizes?.length ? p.sizes : ['S', 'M', 'L'];
      const defaultSize = sizes.includes('M') ? 'M' : sizes[0];
      return `
        <article class="look-item-card" data-look-product="${escapeHtml(p.id)}">
          <img class="look-item-thumb" src="${escapeHtml(sanitizeUrl(p.front_image_url))}" alt="${escapeHtml(p.name)}" data-inspect-id="${escapeHtml(p.id)}">
          <div class="look-item-info">
            <h3>${escapeHtml(p.name)}</h3>
            <div class="look-item-price">${escapeHtml(formatPrice(p.price, cur))}</div>
            <div class="size-pills-row">
              ${sizes
                .map(
                  (sz) =>
                    `<button type="button" class="size-pill ${sz === defaultSize ? 'is-selected' : ''}" data-pick-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="look-item-actions">
            <button type="button" class="btn btn-primary btn-sm" data-look-add="${escapeHtml(p.id)}">ADD</button>
            <button type="button" class="btn btn-outline btn-sm" data-inspect-id="${escapeHtml(p.id)}">3D</button>
          </div>
        </article>
      `;
    })
    .join('');
}

let bagDropTimer = null;
function triggerHangingBagDrop(product, sourceEl) {
  const stage = document.getElementById('bag-drop-stage');
  const flyLayer = document.getElementById('flying-garment-layer');
  stage.classList.remove('is-catching');
  stage.classList.add('is-dropping');

  // Spawn flying garment thumbnail swooping into the SYLPHOR shopping bag
  if (product?.front_image_url) {
    const fly = document.createElement('img');
    fly.src = sanitizeUrl(product.front_image_url);
    fly.alt = '';
    fly.className = 'flying-garment-img';

    const srcRect = sourceEl?.getBoundingClientRect();
    const startX = srcRect ? srcRect.left + srcRect.width * 0.5 - 40 : window.innerWidth * 0.48;
    const startY = srcRect ? srcRect.top + srcRect.height * 0.5 - 45 : window.innerHeight * 0.45;
    const bagRect = stage.getBoundingClientRect();
    const endX = (bagRect.left || window.innerWidth - 115) + 32;
    const endY = 128;

    fly.style.left = `${startX}px`;
    fly.style.top = `${startY}px`;
    flyLayer.appendChild(fly);

    requestAnimationFrame(() => {
      fly.style.transform = `translate3d(${endX - startX}px, ${endY - startY}px, 0) scale(0.32) rotate(-10deg)`;
      fly.style.opacity = '0.08';
    });

    setTimeout(() => {
      stage.classList.add('is-catching');
      fly.remove();
    }, 520);
  }

  clearTimeout(bagDropTimer);
  bagDropTimer = setTimeout(() => {
    stage.classList.remove('is-dropping', 'is-catching');
  }, 1650);
}

// =============================================================================
// THE RAIL (STUDIO HANGING WARDROBE)
// =============================================================================
function getRailProducts() {
  const railAll = state.products.filter((p) => p.show_on_rail !== false);
  if (state.railCategory === 'All') return railAll;
  return railAll.filter((p) => p.category === state.railCategory);
}

function renderRailFilters() {
  const cats = ['All', ...new Set(state.products.map((p) => p.category).filter(Boolean))];
  document.getElementById('rail-filters').innerHTML = cats
    .map(
      (cat) =>
        `<button class="filter-pill ${state.railCategory === cat ? 'is-active' : ''}" data-rail-cat="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`
    )
    .join('');
}

function updateRailFocusDisplay(product) {
  state.railFocusedProduct = product || null;
  if (!product) {
    document.getElementById('rail-focus-name').textContent = 'No garments in this category';
    document.getElementById('rail-focus-desc').textContent = '';
    return;
  }
  document.getElementById('rail-focus-name').textContent = product.name;
  document.getElementById('rail-focus-desc').textContent = `${product.category} · ${formatPrice(
    product.price,
    currency()
  )}`;
}

async function initRail3D() {
  const stage = document.getElementById('wardrobe-rail-stage');
  const railProducts = getRailProducts();
  state.rail3D = new WardrobeRail3D({
    stage,
    products: railProducts,
    badgeLabel: state.settings?.rail_badge_label || 'VIEW',
    onFocusChange: (prod) => updateRailFocusDisplay(prod),
    onSelectProduct: (prod) => openInspector(prod)
  });
  await state.rail3D.init();
}

// =============================================================================
// CURATED COLLECTION GRID
// =============================================================================
function renderCollectionGrid() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = state.products.filter((p) => {
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });

  const cur = currency();
  const grid = document.getElementById('collection-grid');
  if (!list.length) {
    grid.innerHTML = `<p style="color:var(--text-muted);">No matching garments found.</p>`;
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const badgeLabel =
        p.status === 'low_stock'
          ? 'Low Stock'
          : p.spin_gif_url
            ? '360° GIF'
            : p.status === 'live_3d'
              ? '3D Ready'
              : '';
      const badgeClass = p.status === 'low_stock' ? 'product-badge product-badge--crimson' : 'product-badge';
      return `
        <article class="product-card">
          <div class="product-card-media" data-inspect-id="${escapeHtml(p.id)}">
            <img src="${escapeHtml(sanitizeUrl(p.front_image_url))}" alt="${escapeHtml(p.name)}" loading="lazy">
            ${badgeLabel ? `<span class="${badgeClass}">${escapeHtml(badgeLabel)}</span>` : ''}
          </div>
          <div class="product-card-body">
            <div class="product-card-cat">${escapeHtml(p.category)}</div>
            <h3 class="product-card-title">${escapeHtml(p.name)}</h3>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <strong>${escapeHtml(formatPrice(p.price, cur))}</strong>
              <div class="swatch-dots">
                ${(p.colors || [])
                  .slice(0, 4)
                  .map(
                    (c) =>
                      `<span class="swatch-dot" style="background:${escapeHtml(c.hex)}" title="${escapeHtml(c.name)}"></span>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="product-card-footer">
              <button class="btn btn-outline btn-sm" data-inspect-id="${escapeHtml(p.id)}" type="button" style="flex:1;">360° View</button>
              <button class="btn btn-primary btn-sm" data-quick-add="${escapeHtml(p.id)}" type="button" style="flex:1;">ADD</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// =============================================================================
// 3D GARMENT INSPECTOR MODAL
// =============================================================================
function setInspectorActiveTab(btnId) {
  ['insp-view-3d', 'insp-view-front', 'insp-view-back', 'insp-view-gif'].forEach((id) => {
    document.getElementById(id)?.classList.toggle('is-active', id === btnId);
  });
}

async function openInspector(product) {
  if (!product) return;
  state.inspectorProduct = product;
  state.inspectorColor = product.colors?.[0] || { name: 'Signature', hex: '#141414' };
  const sizes = product.sizes?.length ? product.sizes : ['S', 'M', 'L'];
  state.inspectorSize = sizes.includes('M') ? 'M' : sizes[0];

  document.getElementById('inspector-category').textContent = product.category || '';
  document.getElementById('inspector-product-name').textContent = product.name || '';
  document.getElementById('inspector-price').textContent = formatPrice(product.price, currency());
  document.getElementById('inspector-compare-price').textContent = product.compare_at_price
    ? formatPrice(product.compare_at_price, currency())
    : '';
  document.getElementById('inspector-desc').textContent = product.description || '';
  document.getElementById('inspector-fabric').textContent = product.fabric_care || '';
  document.getElementById('inspector-color-name').textContent = state.inspectorColor.name;

  document.getElementById('inspector-swatches').innerHTML = (product.colors || [])
    .map(
      (c, i) =>
        `<button type="button" class="inspector-swatch-btn ${i === 0 ? 'is-selected' : ''}" style="background:${escapeHtml(c.hex)}" data-swatch-idx="${i}" title="${escapeHtml(c.name)}"></button>`
    )
    .join('');

  document.getElementById('inspector-sizes').innerHTML = sizes
    .map(
      (sz) =>
        `<button type="button" class="size-pill ${sz === state.inspectorSize ? 'is-selected' : ''}" data-insp-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
    )
    .join('');

  // Optional 360° GIF / Video Toggle
  const gifBtn = document.getElementById('insp-view-gif');
  const gifStage = document.getElementById('inspector-gif-stage');
  const canvas3d = document.getElementById('inspector-3d-canvas');
  gifStage.classList.remove('is-active');
  canvas3d.style.display = 'block';
  setInspectorActiveTab('insp-view-3d');

  const mediaUrl = sanitizeUrl(product.spin_gif_url);
  if (mediaUrl) {
    gifBtn.style.display = 'inline-flex';
    const isVideo = /\.(mp4|webm)$/i.test(mediaUrl) || mediaUrl.startsWith('data:video/');
    gifStage.innerHTML = isVideo
      ? `<video src="${escapeHtml(mediaUrl)}" autoplay loop muted playsinline controls></video>`
      : `<img src="${escapeHtml(mediaUrl)}" alt="${escapeHtml(product.name)} 360 spin">`;
  } else {
    gifBtn.style.display = 'none';
    gifStage.innerHTML = '';
  }

  // Blur background rail while inspecting (Video 1 effect)
  state.rail3D?.setBlurred(true);

  const backdrop = document.getElementById('inspector-modal-backdrop');
  backdrop.classList.add('is-open');
  backdrop.setAttribute('aria-hidden', 'false');

  if (!state.inspector3D) {
    state.inspector3D = new GarmentInspector3D(canvas3d);
    await state.inspector3D.init();
  }
  await state.inspector3D.setGarment(product, state.inspectorColor.hex);
  state.inspector3D.autoRotate = true;
  document.getElementById('insp-spin-toggle').textContent = 'Pause Spin';
}

function closeInspector() {
  state.rail3D?.setBlurred(false);
  const backdrop = document.getElementById('inspector-modal-backdrop');
  backdrop.classList.remove('is-open');
  backdrop.setAttribute('aria-hidden', 'true');
}

// =============================================================================
// SHOPPING BAG & CHECKOUT
// =============================================================================
function addToCart(product, size, colorObj, sourceEl) {
  if (!product) return;
  const chosenSize = size || (product.sizes?.includes('M') ? 'M' : product.sizes?.[0] || 'M');
  const chosenColor = colorObj?.name || product.colors?.[0]?.name || 'Signature';

  const existing = state.cart.find(
    (item) =>
      item.product_id === product.id &&
      item.selected_size === chosenSize &&
      item.selected_color === chosenColor
  );
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      product_id: product.id,
      product_name: product.name,
      unit_price: Number(product.price),
      quantity: 1,
      selected_size: chosenSize,
      selected_color: chosenColor,
      image_url: product.front_image_url || ''
    });
  }
  saveCart();
  triggerHangingBagDrop(product, sourceEl);
  showToast(`${product.name} (${chosenSize}) added to your bag`);
}

function updateBagCountBadge() {
  const totalQty = state.cart.reduce((s, x) => s + x.quantity, 0);
  const pill = document.getElementById('bag-count-pill');
  pill.textContent = totalQty;
  pill.classList.toggle('has-items', totalQty > 0);
}

function renderBagDrawer() {
  const body = document.getElementById('bag-drawer-body');
  const foot = document.getElementById('bag-drawer-foot');
  const cur = currency();

  if (!state.cart.length) {
    body.innerHTML = `
      <div style="text-align:center;padding:3rem 1rem;color:var(--text-muted);">
        <p style="font-family:var(--font-serif);font-size:1.5rem;color:var(--text-primary);margin-bottom:0.4rem;">Your bag is empty</p>
        <p style="font-size:0.88rem;">Select garments from the Lookbook or 3D Wardrobe Rail.</p>
      </div>
    `;
    foot.style.display = 'none';
    return;
  }

  foot.style.display = 'block';
  body.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="bag-line-item">
        <img src="${escapeHtml(sanitizeUrl(item.image_url))}" alt="${escapeHtml(item.product_name)}">
        <div>
          <strong style="font-family:var(--font-serif);font-size:1.08rem;">${escapeHtml(item.product_name)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(item.selected_color)} · Size ${escapeHtml(item.selected_size)}</div>
          <div class="qty-box">
            <button type="button" data-bag-qty="${idx}" data-delta="-1">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-bag-qty="${idx}" data-delta="1">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700;">${escapeHtml(formatPrice(item.unit_price * item.quantity, cur))}</div>
          <button type="button" data-bag-remove="${idx}" style="border:none;background:none;color:var(--accent-crimson);font-size:0.74rem;cursor:pointer;margin-top:0.4rem;">Remove</button>
        </div>
      </div>
    `
    )
    .join('');

  const subtotal = state.cart.reduce((s, x) => s + x.unit_price * x.quantity, 0);
  const threshold = Number(state.settings?.free_shipping_threshold ?? 450);
  const shipFee = subtotal >= threshold ? 0 : Number(state.settings?.shipping_fee ?? 25);
  const total = subtotal + shipFee;

  document.getElementById('bag-subtotal').textContent = formatPrice(subtotal, cur);
  document.getElementById('bag-shipping').textContent =
    shipFee === 0 ? 'Complimentary' : formatPrice(shipFee, cur);
  document.getElementById('bag-total').textContent = formatPrice(total, cur);
}

function openBagDrawer() {
  renderBagDrawer();
  document.getElementById('checkout-form').style.display = 'none';
  document.getElementById('checkout-start-btn').style.display = 'block';
  const backdrop = document.getElementById('bag-drawer-backdrop');
  backdrop.classList.add('is-open');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeBagDrawer() {
  const backdrop = document.getElementById('bag-drawer-backdrop');
  backdrop.classList.remove('is-open');
  backdrop.setAttribute('aria-hidden', 'true');
}

// =============================================================================
// EVENT WIRING
// =============================================================================
function bindEvents() {
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-nav-drawer').classList.toggle('is-open');
  });

  document.getElementById('mobile-nav-list').addEventListener('click', () => {
    document.getElementById('mobile-nav-drawer').classList.remove('is-open');
  });

  document.getElementById('search-toggle-btn').addEventListener('click', () => {
    const wrap = document.getElementById('search-bar-wrap');
    wrap.classList.toggle('is-open');
    if (wrap.classList.contains('is-open')) {
      document.getElementById('store-search-input').focus();
    }
  });

  document.getElementById('search-clear-btn').addEventListener('click', () => {
    state.searchQuery = '';
    document.getElementById('store-search-input').value = '';
    document.getElementById('search-bar-wrap').classList.remove('is-open');
    renderCollectionGrid();
  });

  document.getElementById('store-search-input').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCollectionGrid();
  });

  // Lookbook Controls
  document.getElementById('lookbook-next-btn').addEventListener('click', () => {
    state.lookbookIdx = (state.lookbookIdx + 1) % Math.max(1, state.lookbooks.length);
    renderLookbook();
  });

  document.getElementById('lookbook-dots').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lb-idx]');
    if (!btn) return;
    state.lookbookIdx = Number(btn.dataset.lbIdx);
    renderLookbook();
  });

  document.getElementById('look-cards-list').addEventListener('click', (e) => {
    const sizeBtn = e.target.closest('[data-pick-size]');
    if (sizeBtn) {
      const card = sizeBtn.closest('.look-item-card');
      card.querySelectorAll('.size-pill').forEach((b) => b.classList.remove('is-selected'));
      sizeBtn.classList.add('is-selected');
      return;
    }
    const addBtn = e.target.closest('[data-look-add]');
    if (addBtn) {
      const prod = state.products.find((p) => p.id === addBtn.dataset.lookAdd);
      const card = addBtn.closest('.look-item-card');
      const selectedSize = card.querySelector('.size-pill.is-selected')?.dataset.pickSize;
      addToCart(prod, selectedSize, prod?.colors?.[0], addBtn);
      return;
    }
    const inspectBtn = e.target.closest('[data-inspect-id]');
    if (inspectBtn) {
      const prod = state.products.find((p) => p.id === inspectBtn.dataset.inspectId);
      openInspector(prod);
    }
  });

  document.getElementById('complete-look-add-all').addEventListener('click', (e) => {
    const items = getActiveLookItems();
    if (!items.length) return;
    items.forEach((p, idx) => {
      const card = document.querySelector(`[data-look-product="${p.id}"]`);
      const sz = card?.querySelector('.size-pill.is-selected')?.dataset.pickSize || 'M';
      addToCart(p, sz, p.colors?.[0], idx === 0 ? e.currentTarget : null);
    });
    showToast(`Added all ${items.length} pieces to your bag`);
  });

  // 3D Rail Controls
  document.getElementById('rail-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rail-cat]');
    if (!btn) return;
    state.railCategory = btn.dataset.railCat;
    renderRailFilters();
    state.rail3D?.populateProducts(getRailProducts());
  });
  document.getElementById('rail-prev-btn').addEventListener('click', () => state.rail3D?.step(-1));
  document.getElementById('rail-next-btn').addEventListener('click', () => state.rail3D?.step(1));
  document.getElementById('rail-inspect-btn').addEventListener('click', () =>
    openInspector(state.railFocusedProduct)
  );
  document.getElementById('rail-quick-add-btn').addEventListener('click', (e) =>
    addToCart(state.railFocusedProduct, 'M', state.railFocusedProduct?.colors?.[0], e.currentTarget)
  );

  // Collection Grid Actions
  document.getElementById('collection-grid').addEventListener('click', (e) => {
    const inspectEl = e.target.closest('[data-inspect-id]');
    if (inspectEl) {
      const prod = state.products.find((p) => p.id === inspectEl.dataset.inspectId);
      openInspector(prod);
      return;
    }
    const addEl = e.target.closest('[data-quick-add]');
    if (addEl) {
      const prod = state.products.find((p) => p.id === addEl.dataset.quickAdd);
      addToCart(prod, 'M', prod?.colors?.[0], addEl);
    }
  });

  // 3D Inspector Modal
  document.getElementById('inspector-close-btn').addEventListener('click', closeInspector);
  document.getElementById('inspector-modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'inspector-modal-backdrop') closeInspector();
  });

  document.getElementById('inspector-swatches').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-swatch-idx]');
    if (!btn || !state.inspectorProduct) return;
    const idx = Number(btn.dataset.swatchIdx);
    const color = state.inspectorProduct.colors[idx];
    if (!color) return;
    state.inspectorColor = color;
    document.getElementById('inspector-color-name').textContent = color.name;
    document
      .querySelectorAll('.inspector-swatch-btn')
      .forEach((b) => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    state.inspector3D?.setColor(color.hex);
  });

  document.getElementById('inspector-sizes').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-insp-size]');
    if (!btn) return;
    state.inspectorSize = btn.dataset.inspSize;
    document
      .querySelectorAll('#inspector-sizes .size-pill')
      .forEach((b) => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
  });

  document.getElementById('insp-view-3d').addEventListener('click', () => {
    document.getElementById('inspector-gif-stage').classList.remove('is-active');
    document.getElementById('inspector-3d-canvas').style.display = 'block';
    setInspectorActiveTab('insp-view-3d');
    if (state.inspector3D) state.inspector3D.autoRotate = true;
    document.getElementById('insp-spin-toggle').textContent = 'Pause Spin';
  });
  document.getElementById('insp-view-front').addEventListener('click', () => {
    document.getElementById('inspector-gif-stage').classList.remove('is-active');
    document.getElementById('inspector-3d-canvas').style.display = 'block';
    setInspectorActiveTab('insp-view-front');
    state.inspector3D?.snapView('front');
    document.getElementById('insp-spin-toggle').textContent = 'Resume Spin';
  });
  document.getElementById('insp-view-back').addEventListener('click', () => {
    document.getElementById('inspector-gif-stage').classList.remove('is-active');
    document.getElementById('inspector-3d-canvas').style.display = 'block';
    setInspectorActiveTab('insp-view-back');
    state.inspector3D?.snapView('back');
    document.getElementById('insp-spin-toggle').textContent = 'Resume Spin';
  });
  document.getElementById('insp-view-gif').addEventListener('click', () => {
    document.getElementById('inspector-3d-canvas').style.display = 'none';
    document.getElementById('inspector-gif-stage').classList.add('is-active');
    setInspectorActiveTab('insp-view-gif');
  });
  document.getElementById('insp-spin-toggle').addEventListener('click', (e) => {
    const active = state.inspector3D?.toggleAutoRotate();
    e.target.textContent = active ? 'Pause Spin' : 'Resume Spin';
  });

  document.getElementById('inspector-add-btn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.textContent = 'ADDING...';
    btn.disabled = true;
    setTimeout(() => {
      addToCart(state.inspectorProduct, state.inspectorSize, state.inspectorColor, btn);
      btn.textContent = 'ADD TO BAG';
      btn.disabled = false;
      closeInspector();
    }, 320);
  });

  // Bag Drawer & Checkout
  document.getElementById('bag-open-btn').addEventListener('click', openBagDrawer);
  document.getElementById('bag-close-btn').addEventListener('click', closeBagDrawer);
  document.getElementById('bag-drawer-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'bag-drawer-backdrop') closeBagDrawer();
  });

  document.getElementById('bag-drawer-body').addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-bag-qty]');
    if (qtyBtn) {
      const idx = Number(qtyBtn.dataset.bagQty);
      const delta = Number(qtyBtn.dataset.delta);
      if (state.cart[idx]) {
        state.cart[idx].quantity += delta;
        if (state.cart[idx].quantity <= 0) state.cart.splice(idx, 1);
        saveCart();
        renderBagDrawer();
      }
      return;
    }
    const remBtn = e.target.closest('[data-bag-remove]');
    if (remBtn) {
      state.cart.splice(Number(remBtn.dataset.bagRemove), 1);
      saveCart();
      renderBagDrawer();
    }
  });

  document.getElementById('checkout-start-btn').addEventListener('click', () => {
    document.getElementById('checkout-start-btn').style.display = 'none';
    document.getElementById('checkout-form').style.display = 'flex';
  });

  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'PLACING ORDER...';
    try {
      const order = await placeOrder({
        customer_name: fd.get('customer_name'),
        customer_email: fd.get('customer_email'),
        customer_phone: fd.get('customer_phone'),
        shipping_address: fd.get('shipping_address'),
        city: fd.get('city'),
        payment_method: fd.get('payment_method'),
        notes: fd.get('notes'),
        items: state.cart
      });
      state.cart = [];
      saveCart();
      document.getElementById('bag-drawer-foot').style.display = 'none';
      document.getElementById('bag-drawer-body').innerHTML = `
        <div style="padding:2rem 1rem;text-align:center;">
          <p class="eyebrow">ORDER CONFIRMED</p>
          <h3 style="font-family:var(--font-serif);font-size:2rem;margin:0.3rem 0;">${escapeHtml(order.order_code)}</h3>
          <p style="color:var(--text-muted);font-size:0.9rem;">
            Thank you. Your SYLPHOR order has been recorded and sent to our Atelier team.
          </p>
          <button class="btn btn-primary" type="button" onclick="document.getElementById('bag-close-btn').click()" style="margin-top:1rem;">Continue Browsing</button>
        </div>
      `;
      showToast(`Order ${order.order_code} confirmed`);
    } catch (err) {
      showToast(err.message || 'Could not place order', 'crimson');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'PLACE ORDER NOW';
    }
  });

  // Newsletter
  document.getElementById('newsletter-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('newsletter-email');
    try {
      await submitInquiry({
        type: 'newsletter',
        email: input.value.trim(),
        subject: 'Private Archive Newsletter',
        message: 'Joined from Storefront Footer'
      });
      input.value = '';
      showToast('Welcome to the SYLPHOR Private Archive.');
    } catch (err) {
      showToast(err.message || 'Subscription failed', 'crimson');
    }
  });
}

async function boot() {
  loadCart();
  updateBagCountBadge();
  const data = await getStoreBootstrap();
  state.settings = data.settings;
  state.navigation = data.navigation;
  state.products = data.products;
  state.lookbooks = data.lookbooks;

  renderCustomizableBranding();
  renderLookbook();
  renderRailFilters();
  renderCollectionGrid();
  bindEvents();
  await initRail3D();
}

boot();
