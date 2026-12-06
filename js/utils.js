/**
 * SYLPHOR — Shared Formatting, Security, Theme & Toast Utilities
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('#') || raw.startsWith('./') || raw.startsWith('../') || raw.startsWith('/')) {
    return raw;
  }
  if (raw.startsWith('data:image/')) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatPrice(amount, currency = '$') {
  const num = Number(amount || 0);
  return `${currency}${num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

export function applyThemeTokens(tokens = {}) {
  const root = document.documentElement;
  const map = {
    '--bg-canvas': tokens.bgCanvas || '#EAE7E1',
    '--bg-primary': tokens.bgPrimary || '#F6F5F2',
    '--surface-white': tokens.surfaceWhite || '#FFFFFF',
    '--text-primary': tokens.textPrimary || '#141414',
    '--text-muted': tokens.textMuted || '#5B5955',
    '--accent-crimson': tokens.accentCrimson || '#B91C1C',
    '--border-color': tokens.borderColor || '#E2DED6'
  };
  Object.entries(map).forEach(([cssVar, val]) => {
    if (val) root.style.setProperty(cssVar, val);
  });
}

let toastTimer = null;
export function showToast(message, variant = 'dark') {
  let el = document.getElementById('sylphor-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sylphor-toast';
    el.className = 'sylphor-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.dataset.variant = variant;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 3200);
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function getStatusLabel(status) {
  const labels = {
    live_3d: 'Live on 3D',
    in_stock: 'In Stock',
    low_stock: 'Low Stock',
    draft: 'Draft',
    pending: 'Pending',
    paid: 'Paid',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
  };
  return labels[status] || status || 'In Stock';
}
