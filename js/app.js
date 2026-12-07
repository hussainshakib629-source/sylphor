/**
 * SYLPHOR — Minimalist 3D Wardrobe Storefront (Dhaka, Bangladesh)
 * Supports Live Language Switch (EN / বাংলা) & Currency Switch (৳ BDT / $ USD).
 */
import { getStoreBootstrap, placeOrder } from './api.js';
import { DEFAULT_STORE_DATA } from './store-data.js';
import { GarmentInspector3D, WardrobeRail3D } from './three-wardrobe.js';
import {
  applyThemeTokens,
  escapeHtml,
  sanitizeUrl,
  showToast
} from './utils.js';

const CART_KEY = 'sylphor_cart_v2';
const PREFS_KEY = 'sylphor_prefs_v1';
const BDT_RATE = 120;

const I18N = {
  en: {
    lookbook: 'Lookbook',
    rail: 'The Rail',
    admin: 'Admin',
    bag: 'BAG',
    completeLook: 'COMPLETE THE LOOK',
    totalLook: 'TOTAL LOOK',
    addAll: 'ADD ALL',
    add: 'ADD',
    view3d: '360° VIEW',
    viewBadge: 'VIEW',
    next: 'NEXT',
    all: 'All',
    color: 'COLOR',
    size: 'SIZE',
    addToBag: 'ADD TO BAG',
    adding: 'ADDING...',
    yourBag: 'YOUR BAG',
    close: 'Close',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    checkout: 'CHECKOUT',
    placeOrder: 'PLACE ORDER',
    placing: 'PLACING...',
    emptyBag: 'Your bag is empty',
    emptySub: 'Add pieces from Lookbook or The Rail.',
    remove: 'Remove',
    front: 'Front',
    back: 'Back',
    spin: 'Spin',
    pause: 'Pause',
    gif: 'GIF',
    location: 'Dhaka, Bangladesh',
    contact: 'concierge@sylphor.com · Gulshan Avenue, Dhaka',
    copyright: '© 2026 SYLPHOR · Dhaka, Bangladesh',
    addedToast: 'Added to bag',
    orderConfirmed: 'ORDER CONFIRMED',
    orderThanks: 'Thank you. Your order has been received by our Dhaka studio.',
    continueBtn: 'Continue',
    namePh: 'Full Name *',
    emailPh: 'Email Address *',
    phonePh: 'Phone Number *',
    addrPh: 'Delivery Address (Dhaka, Bangladesh) *',
    cityPh: 'City'
  },
  bn: {
    lookbook: 'লুকবুক',
    rail: 'দ্য র‍্যাক',
    admin: 'অ্যাডমিন',
    bag: 'ব্যাগ',
    completeLook: 'সম্পূর্ণ লুক',
    totalLook: 'মোট মূল্য',
    addAll: 'সব যোগ করুন',
    add: 'যোগ করুন',
    view3d: '৩৬০° দেখুন',
    viewBadge: 'দেখুন',
    next: 'পরবর্তী',
    all: 'সবগুলো',
    color: 'রঙ',
    size: 'সাইজ',
    addToBag: 'ব্যাগে যোগ করুন',
    adding: 'যোগ হচ্ছে...',
    yourBag: 'আপনার ব্যাগ',
    close: 'বন্ধ',
    subtotal: 'মোট',
    shipping: 'ডেলিভারি চার্জ',
    free: 'ফ্রি',
    total: 'সর্বমোট',
    checkout: 'অর্ডার করুন',
    placeOrder: 'অর্ডার নিশ্চিত করুন',
    placing: 'অর্ডার হচ্ছে...',
    emptyBag: 'আপনার ব্যাগ খালি',
    emptySub: 'লুকবুক বা হ্যাঙ্গার র‍্যাক থেকে পছন্দের পোশাক যোগ করুন।',
    remove: 'মুছুন',
    front: 'সামনে',
    back: 'পেছনে',
    spin: 'ঘোরান',
    pause: 'থামান',
    gif: 'GIF',
    location: 'ঢাকা, বাংলাদেশ',
    contact: 'concierge@sylphor.com · গুলশান এভিনিউ, ঢাকা',
    copyright: '© ২০২৬ SYLPHOR · ঢাকা, বাংলাদেশ',
    addedToast: 'ব্যাগে যোগ হয়েছে',
    orderConfirmed: 'অর্ডার নিশ্চিত হয়েছে',
    orderThanks: 'ধন্যবাদ। আপনার অর্ডারটি আমাদের ঢাকা স্টুডিওতে গৃহীত হয়েছে।',
    continueBtn: 'কেনাকাটা চালিয়ে যান',
    namePh: 'আপনার পূর্ণ নাম *',
    emailPh: 'ইমেইল ঠিকানা *',
    phonePh: 'মোবাইল নম্বর *',
    addrPh: 'ডেলিভারি ঠিকানা (ঢাকা, বাংলাদেশ) *',
    cityPh: 'শহর'
  }
};

const CAT_BN = {
  Outerwear: 'আউটারওয়্যার',
  Knitwear: 'নিটওয়্যার',
  Dresses: 'ড্রেস',
  Tops: 'টপস ও শার্ট',
  Trousers: 'ট্রাউজার'
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const p = raw ? JSON.parse(raw) : {};
    return {
      lang: p.lang === 'bn' ? 'bn' : 'en',
      currency: p.currency === 'USD' ? 'USD' : 'BDT'
    };
  } catch {
    return { lang: 'en', currency: 'BDT' };
  }
}

function savePrefs() {
  localStorage.setItem(PREFS_KEY, JSON.stringify({ lang: state.lang, currency: state.currency }));
}

const initialPrefs = loadPrefs();

const state = {
  lang: initialPrefs.lang,
  currency: initialPrefs.currency,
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
  cart: [],
  rail3D: null,
  inspector3D: null
};

function t(key) {
  return I18N[state.lang]?.[key] || I18N.en[key] || key;
}

function formatMoney(usdAmount) {
  const base = Number(usdAmount || 0);
  if (state.currency === 'BDT') {
    const bdt = Math.round(base * BDT_RATE);
    return `৳${bdt.toLocaleString('en-IN')}`;
  }
  return `$${base.toLocaleString('en-US', { minimumFractionDigits: base % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

function pName(prod) {
  if (!prod) return '';
  return state.lang === 'bn' && prod.name_bn ? prod.name_bn : prod.name;
}

function pCat(prod) {
  if (!prod) return '';
  if (state.lang === 'bn') return prod.category_bn || CAT_BN[prod.category] || prod.category;
  return prod.category;
}

function pDesc(prod) {
  if (!prod) return '';
  return state.lang === 'bn' && prod.description_bn ? prod.description_bn : prod.description;
}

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

// =============================================================================
// BRANDING, BILINGUAL TEXT & MINIMALIST LAYOUT
// =============================================================================
function applyTranslationsAndBranding() {
  const s = state.settings;
  applyThemeTokens(s.theme_tokens || {});
  document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
  document.title = `${s.brand_name || 'SYLPHOR'} — ${t('location')}`;

  if (s.favicon_url) {
    const fav = document.getElementById('site-favicon');
    if (fav) fav.href = sanitizeUrl(s.favicon_url);
  }

  // Brand Logo
  const logoWrap = document.getElementById('brand-logo-wrap');
  const customLogo = sanitizeUrl(s.logo_light_url || s.logo_dark_url);
  if (s.logo_mode === 'custom_image' && customLogo) {
    logoWrap.innerHTML = `<img class="brand-custom-logo" src="${escapeHtml(customLogo)}" alt="${escapeHtml(s.brand_name)}">`;
  } else {
    logoWrap.innerHTML = `
      <img class="brand-monogram" src="./assets/images/sylphor-monogram.svg" alt="${escapeHtml(s.brand_name)}">
      <span class="brand-wordmark">${escapeHtml(s.brand_name || 'SYLPHOR')}</span>
    `;
  }

  // Nav links
  const navHtml = `
    <li><a class="nav-link" href="#lookbook">${escapeHtml(t('lookbook'))}</a></li>
    <li><a class="nav-link" href="#the-rail">${escapeHtml(t('rail'))}</a></li>
  `;
  document.getElementById('header-nav-list').innerHTML = navHtml;
  document.getElementById('mobile-nav-list').innerHTML =
    navHtml + `<li><a class="nav-link" href="./admin/index.html">${escapeHtml(t('admin'))}</a></li>`;

  // Header controls
  document.getElementById('lang-toggle-btn').textContent = state.lang === 'en' ? 'বাংলা' : 'EN';
  document.getElementById('currency-toggle-btn').textContent = state.currency === 'BDT' ? '৳ BDT' : '$ USD';
  document.getElementById('header-admin-link').textContent = t('admin');
  document.getElementById('header-bag-label').textContent = t('bag');

  // Section headings & buttons
  document.getElementById('complete-look-heading').textContent = t('completeLook');
  document.getElementById('complete-total-label').textContent = t('totalLook');
  document.getElementById('complete-look-add-all').textContent = t('addAll');
  document.getElementById('rail-title').textContent = state.lang === 'bn' ? t('rail') : (s.rail_title || t('rail'));
  document.getElementById('rail-inspect-btn').textContent = t('view3d');
  document.getElementById('rail-quick-add-btn').textContent = t('add');

  // Footer (Dhaka, Bangladesh only)
  document.getElementById('footer-brand-name').textContent = s.brand_name || 'SYLPHOR';
  document.getElementById('footer-location').textContent = t('location');
  document.getElementById('footer-contact-line').textContent = t('contact');
  document.getElementById('footer-admin-link').textContent = t('admin');
  document.getElementById('footer-copyright').textContent = t('copyright');

  // Inspector & Bag labels
  document.getElementById('insp-view-front').textContent = t('front');
  document.getElementById('insp-view-back').textContent = t('back');
  document.getElementById('insp-view-gif').textContent = t('gif');
  document.getElementById('insp-spin-toggle').textContent = state.inspector3D?.autoRotate ? t('pause') : t('spin');
  document.getElementById('lbl-color').textContent = t('color');
  document.getElementById('lbl-size').textContent = t('size');
  document.getElementById('inspector-add-btn').textContent = t('addToBag');

  document.getElementById('bag-drawer-title').textContent = t('yourBag');
  document.getElementById('bag-close-btn').textContent = t('close');
  document.getElementById('lbl-subtotal').textContent = t('subtotal');
  document.getElementById('lbl-shipping').textContent = t('shipping');
  document.getElementById('lbl-total').textContent = t('total');
  document.getElementById('checkout-start-btn').textContent = t('checkout');
  document.getElementById('place-order-btn').textContent = t('placeOrder');

  document.getElementById('chk-name').placeholder = t('namePh');
  document.getElementById('chk-email').placeholder = t('emailPh');
  document.getElementById('chk-phone').placeholder = t('phonePh');
  document.getElementById('chk-addr').placeholder = t('addrPh');
  document.getElementById('chk-city').placeholder = t('cityPh');

  if (state.rail3D) {
    state.rail3D.setBadgeLabel(t('viewBadge'));
  }
}

// =============================================================================
// LOOKBOOK & VIDEO-1 FLYING BAG DROP ANIMATION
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
  imgEl.style.opacity = '0.45';
  imgEl.src = sanitizeUrl(lb.model_image_url) || './assets/images/lookbook-1.jpg';
  requestAnimationFrame(() => {
    imgEl.style.opacity = '1';
  });

  document.getElementById('lookbook-season').textContent =
    state.lang === 'bn' && lb.season_bn ? lb.season_bn : lb.season || t('location');
  document.getElementById('lookbook-title').textContent =
    state.lang === 'bn' && lb.title_bn ? lb.title_bn : lb.title || '';
  document.getElementById('lookbook-next-btn').textContent = t('next');
  document.getElementById('lookbook-counter').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(lbs.length).padStart(2, '0')}`;

  document.getElementById('lookbook-dots').innerHTML = lbs
    .map(
      (_, i) =>
        `<button class="lookbook-dot ${i === idx ? 'is-active' : ''}" data-lb-idx="${i}" type="button" aria-label="Look ${i + 1}"></button>`
    )
    .join('');

  const items = getActiveLookItems();
  const totalSum = items.reduce((s, p) => s + Number(p.price || 0), 0);
  document.getElementById('complete-look-total').textContent = formatMoney(totalSum);

  document.getElementById('look-cards-list').innerHTML = items
    .map((p) => {
      const sizes = p.sizes?.length ? p.sizes : ['S', 'M', 'L'];
      const defaultSize = sizes.includes('M') ? 'M' : sizes[0];
      return `
        <article class="look-item-card" data-look-product="${escapeHtml(p.id)}">
          <img class="look-item-thumb" src="${escapeHtml(sanitizeUrl(p.front_image_url))}" alt="${escapeHtml(pName(p))}" data-inspect-id="${escapeHtml(p.id)}">
          <div class="look-item-info">
            <h3>${escapeHtml(pName(p))}</h3>
            <div class="look-item-price">${escapeHtml(formatMoney(p.price))}</div>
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
            <button type="button" class="btn btn-primary btn-sm" data-look-add="${escapeHtml(p.id)}">${escapeHtml(t('add'))}</button>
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
  stage.classList.remove('is-catching', 'is-exiting');
  stage.classList.add('is-dropping');

  if (product?.front_image_url) {
    const fly = document.createElement('img');
    fly.src = sanitizeUrl(product.front_image_url);
    fly.alt = '';
    fly.className = 'flying-garment-img';

    const srcRect = sourceEl?.getBoundingClientRect();
    const startX = srcRect ? srcRect.left + srcRect.width * 0.5 - 40 : window.innerWidth * 0.45;
    const startY = srcRect ? srcRect.top + srcRect.height * 0.5 - 45 : window.innerHeight * 0.48;
    const bagRect = stage.getBoundingClientRect();
    const endX = (bagRect.left || window.innerWidth - 130) + 34;
    const endY = 124;

    fly.style.left = `${startX}px`;
    fly.style.top = `${startY}px`;
    flyLayer.appendChild(fly);

    requestAnimationFrame(() => {
      fly.style.transform = `translate3d(${endX - startX}px, ${endY - startY}px, 0) scale(0.32) rotate(-8deg)`;
      fly.style.opacity = '0';
    });

    setTimeout(() => {
      stage.classList.add('is-catching');
      fly.remove();
    }, 480);
  }

  clearTimeout(bagDropTimer);
  bagDropTimer = setTimeout(() => {
    stage.classList.remove('is-dropping', 'is-catching');
  }, 1550);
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
    .map((cat) => {
      const label = cat === 'All' ? t('all') : (state.lang === 'bn' ? (CAT_BN[cat] || cat) : cat);
      return `<button class="filter-pill ${state.railCategory === cat ? 'is-active' : ''}" data-rail-cat="${escapeHtml(cat)}" type="button">${escapeHtml(label)}</button>`;
    })
    .join('');
}

function updateRailFocusDisplay(product) {
  state.railFocusedProduct = product || null;
  if (!product) {
    document.getElementById('rail-focus-name').textContent = '—';
    document.getElementById('rail-focus-desc').textContent = '';
    return;
  }
  document.getElementById('rail-focus-name').textContent = pName(product);
  document.getElementById('rail-focus-desc').textContent = `${pCat(product)} · ${formatMoney(product.price)}`;
}

async function initRail3D() {
  const stage = document.getElementById('wardrobe-rail-stage');
  const railProducts = getRailProducts();
  state.rail3D = new WardrobeRail3D({
    stage,
    products: railProducts,
    badgeLabel: t('viewBadge'),
    onFocusChange: (prod) => updateRailFocusDisplay(prod),
    onSelectProduct: (prod) => openInspector(prod)
  });
  await state.rail3D.init();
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

  document.getElementById('inspector-category').textContent = pCat(product);
  document.getElementById('inspector-product-name').textContent = pName(product);
  document.getElementById('inspector-price').textContent = formatMoney(product.price);
  document.getElementById('inspector-compare-price').textContent = product.compare_at_price
    ? formatMoney(product.compare_at_price)
    : '';
  document.getElementById('inspector-desc').textContent = pDesc(product);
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
      : `<img src="${escapeHtml(mediaUrl)}" alt="${escapeHtml(pName(product))}">`;
  } else {
    gifBtn.style.display = 'none';
    gifStage.innerHTML = '';
  }

  state.rail3D?.setBlurred(true);

  const backdrop = document.getElementById('inspector-modal-backdrop');
  backdrop.classList.add('is-open');
  backdrop.setAttribute('aria-hidden', 'false');

  if (!state.inspector3D) {
    state.inspector3D = new GarmentInspector3D(canvas3d);
    await state.inspector3D.init();
  }
  await state.inspector3D.setGarment(product, state.inspectorColor.hex);
  state.inspector3D.autoRotate = false;
  document.getElementById('insp-spin-toggle').textContent = t('spin');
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
      product_name_bn: product.name_bn || product.name,
      unit_price: Number(product.price),
      quantity: 1,
      selected_size: chosenSize,
      selected_color: chosenColor,
      image_url: product.front_image_url || ''
    });
  }
  saveCart();
  triggerHangingBagDrop(product, sourceEl);
  showToast(`${pName(product)} (${chosenSize}) — ${t('addedToast')}`);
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

  if (!state.cart.length) {
    body.innerHTML = `
      <div style="text-align:center;padding:3rem 1rem;color:var(--text-muted);">
        <p style="font-family:var(--font-serif);font-size:1.45rem;color:var(--text-primary);margin-bottom:0.4rem;">${escapeHtml(t('emptyBag'))}</p>
        <p style="font-size:0.86rem;">${escapeHtml(t('emptySub'))}</p>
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
        <img src="${escapeHtml(sanitizeUrl(item.image_url))}" alt="">
        <div>
          <strong style="font-family:var(--font-serif);font-size:1.05rem;">${escapeHtml(state.lang === 'bn' ? (item.product_name_bn || item.product_name) : item.product_name)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(item.selected_color)} · ${escapeHtml(item.selected_size)}</div>
          <div class="qty-box">
            <button type="button" data-bag-qty="${idx}" data-delta="-1">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-bag-qty="${idx}" data-delta="1">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700;">${escapeHtml(formatMoney(item.unit_price * item.quantity))}</div>
          <button type="button" data-bag-remove="${idx}" style="border:none;background:none;color:var(--accent-crimson);font-size:0.74rem;cursor:pointer;margin-top:0.4rem;">${escapeHtml(t('remove'))}</button>
        </div>
      </div>
    `
    )
    .join('');

  const subtotal = state.cart.reduce((s, x) => s + x.unit_price * x.quantity, 0);
  const threshold = Number(state.settings?.free_shipping_threshold ?? 150);
  const shipFee = subtotal >= threshold ? 0 : Number(state.settings?.shipping_fee ?? 2);
  const total = subtotal + shipFee;

  document.getElementById('bag-subtotal').textContent = formatMoney(subtotal);
  document.getElementById('bag-shipping').textContent = shipFee === 0 ? t('free') : formatMoney(shipFee);
  document.getElementById('bag-total').textContent = formatMoney(total);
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

function rerenderAllViews() {
  applyTranslationsAndBranding();
  renderLookbook();
  renderRailFilters();
  updateRailFocusDisplay(state.railFocusedProduct);
  if (document.getElementById('bag-drawer-backdrop').classList.contains('is-open')) {
    renderBagDrawer();
  }
  if (document.getElementById('inspector-modal-backdrop').classList.contains('is-open') && state.inspectorProduct) {
    document.getElementById('inspector-category').textContent = pCat(state.inspectorProduct);
    document.getElementById('inspector-product-name').textContent = pName(state.inspectorProduct);
    document.getElementById('inspector-price').textContent = formatMoney(state.inspectorProduct.price);
    document.getElementById('inspector-compare-price').textContent = state.inspectorProduct.compare_at_price
      ? formatMoney(state.inspectorProduct.compare_at_price)
      : '';
    document.getElementById('inspector-desc').textContent = pDesc(state.inspectorProduct);
  }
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

  // Language & Currency Switchers
  document.getElementById('lang-toggle-btn').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    savePrefs();
    rerenderAllViews();
  });

  document.getElementById('currency-toggle-btn').addEventListener('click', () => {
    state.currency = state.currency === 'BDT' ? 'USD' : 'BDT';
    savePrefs();
    rerenderAllViews();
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
    document.getElementById('insp-spin-toggle').textContent = t('pause');
  });
  document.getElementById('insp-view-front').addEventListener('click', () => {
    document.getElementById('inspector-gif-stage').classList.remove('is-active');
    document.getElementById('inspector-3d-canvas').style.display = 'block';
    setInspectorActiveTab('insp-view-front');
    state.inspector3D?.snapView('front');
    document.getElementById('insp-spin-toggle').textContent = t('spin');
  });
  document.getElementById('insp-view-back').addEventListener('click', () => {
    document.getElementById('inspector-gif-stage').classList.remove('is-active');
    document.getElementById('inspector-3d-canvas').style.display = 'block';
    setInspectorActiveTab('insp-view-back');
    state.inspector3D?.snapView('back');
    document.getElementById('insp-spin-toggle').textContent = t('spin');
  });
  document.getElementById('insp-view-gif').addEventListener('click', () => {
    document.getElementById('inspector-3d-canvas').style.display = 'none';
    document.getElementById('inspector-gif-stage').classList.add('is-active');
    setInspectorActiveTab('insp-view-gif');
  });
  document.getElementById('insp-spin-toggle').addEventListener('click', (e) => {
    const active = state.inspector3D?.toggleAutoRotate();
    e.target.textContent = active ? t('pause') : t('spin');
  });

  document.getElementById('inspector-add-btn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.textContent = t('adding');
    btn.disabled = true;
    setTimeout(() => {
      addToCart(state.inspectorProduct, state.inspectorSize, state.inspectorColor, btn);
      btn.textContent = t('addToBag');
      btn.disabled = false;
      closeInspector();
    }, 300);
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
    submitBtn.textContent = t('placing');
    try {
      const order = await placeOrder({
        customer_name: fd.get('customer_name'),
        customer_email: fd.get('customer_email'),
        customer_phone: fd.get('customer_phone'),
        shipping_address: fd.get('shipping_address'),
        city: fd.get('city') || 'Dhaka',
        payment_method: fd.get('payment_method'),
        notes: `Currency: ${state.currency}, Lang: ${state.lang}`,
        items: state.cart
      });
      state.cart = [];
      saveCart();
      document.getElementById('bag-drawer-foot').style.display = 'none';
      document.getElementById('bag-drawer-body').innerHTML = `
        <div style="padding:2rem 1rem;text-align:center;">
          <p class="eyebrow">${escapeHtml(t('orderConfirmed'))}</p>
          <h3 style="font-family:var(--font-serif);font-size:2rem;margin:0.3rem 0;">${escapeHtml(order.order_code)}</h3>
          <p style="color:var(--text-muted);font-size:0.9rem;">${escapeHtml(t('orderThanks'))}</p>
          <button class="btn btn-primary" type="button" onclick="document.getElementById('bag-close-btn').click()" style="margin-top:1rem;">${escapeHtml(t('continueBtn'))}</button>
        </div>
      `;
      showToast(order.order_code);
    } catch (err) {
      showToast(err.message || 'Error', 'crimson');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = t('placeOrder');
    }
  });
}

async function boot() {
  loadCart();
  updateBagCountBadge();
  const data = await getStoreBootstrap();
  const defaultBySlug = Object.fromEntries(DEFAULT_STORE_DATA.products.map((p) => [p.slug, p]));
  const lbByOrder = Object.fromEntries(DEFAULT_STORE_DATA.lookbooks.map((l) => [l.display_order, l]));

  state.settings = data.settings;
  state.navigation = data.navigation;
  state.products = data.products.map((p) => {
    const def = defaultBySlug[p.slug];
    return {
      ...p,
      name_bn: p.name_bn || def?.name_bn || p.name,
      category_bn: p.category_bn || def?.category_bn || p.category,
      description_bn: p.description_bn || def?.description_bn || p.description
    };
  });
  state.lookbooks = data.lookbooks.map((l) => {
    const def = lbByOrder[l.display_order];
    return {
      ...l,
      title_bn: l.title_bn || def?.title_bn || l.title,
      season_bn: l.season_bn || def?.season_bn || l.season
    };
  });

  applyTranslationsAndBranding();
  renderLookbook();
  renderRailFilters();
  bindEvents();
  await initRail3D();
}

boot();
