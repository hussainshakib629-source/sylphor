/**
 * SYLPHOR — Studio Physics Wardrobe Rail & 360° Photorealistic Garment Inspector
 * Combines Video 1 (MANTO blur focus + VIEW pill), Video 2 (pendulum sway physics +
 * instant fabric color switching + 360° front/back drag), and Video 3 (brushed steel
 * wardrobe rail + clean focus scaling) with full PC & Mobile touch support.
 */

function parseHexRgb(hex) {
  const clean = String(hex || '#141414').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255
  };
}

function rgbDist(a, b) {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

/**
 * Smart luminance-preserving fabric recolorizer:
 * Keeps wooden hanger, metallic hook, dark buttons & back prints intact while
 * smoothly shifting garment fabric color to match the selected swatch.
 */
function buildTintedCanvas(img, targetHex, defaultHex) {
  const w = img.naturalWidth || img.width || 460;
  const h = img.naturalHeight || img.height || 520;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  if (!targetHex || !defaultHex || targetHex.toLowerCase() === defaultHex.toLowerCase()) {
    return off;
  }

  let imgData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    // Cross-origin image without CORS headers: return untouched image safely
    return off;
  }

  const data = imgData.data;
  const tgt = parseHexRgb(targetHex);
  const def = parseHexRgb(defaultHex);
  const defLum = Math.max(28, 0.299 * def.r + 0.587 * def.g + 0.114 * def.b);
  const tgtLum = 0.299 * tgt.r + 0.587 * tgt.g + 0.114 * tgt.b;
  const isLightDefault = defLum > 190;
  const isDarkDefault = defLum < 52;

  for (let y = 0; y < h; y += 1) {
    const ny = y / h;
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const a = data[idx + 3];
      if (a < 12) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const nx = x / w;

      // Preserve wooden hanger & metallic hook in upper center zone
      const inHangerRegion = ny < 0.22 && Math.abs(nx - 0.5) < 0.19;
      if (inHangerRegion) {
        const isWarmWood = r > g + 8 && g > b + 6 && r > 125 && ny > 0.08;
        const isChromeHook = ny < 0.11 && Math.abs(r - g) < 16 && Math.abs(g - b) < 16;
        if (isWarmWood || isChromeHook) continue;
      }

      const pxLum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Keep crisp dark prints (e.g. SYLPHOR 27) & horn buttons untouched on lighter garments
      if (!isDarkDefault && pxLum < 42 && rgbDist({ r, g, b }, def) > 45) {
        continue;
      }

      // Compute relative fabric fold shading
      let shade = pxLum / defLum;
      if (isDarkDefault) {
        // Lift dark fabric shadows gently when recoloring to a brighter swatch
        shade = 0.55 + Math.min(1.5, pxLum / Math.max(24, defLum)) * 0.45;
      } else if (isLightDefault && tgtLum < 90) {
        shade = Math.pow(Math.min(1.18, pxLum / 235), 1.35);
      } else {
        shade = Math.max(0.25, Math.min(1.42, shade));
      }

      // Highlight compression so bright folds stay natural on dark colors
      const nr = Math.min(255, Math.max(0, Math.round(tgt.r * shade + (shade > 1.08 ? (shade - 1.08) * 90 : 0))));
      const ng = Math.min(255, Math.max(0, Math.round(tgt.g * shade + (shade > 1.08 ? (shade - 1.08) * 90 : 0))));
      const nb = Math.min(255, Math.max(0, Math.round(tgt.b * shade + (shade > 1.08 ? (shade - 1.08) * 90 : 0))));

      data[idx] = nr;
      data[idx + 1] = ng;
      data[idx + 2] = nb;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return off;
}

// =============================================================================
// 1. THE RAIL — Interactive Studio Hanging Rack with Pendulum Physics
// =============================================================================
export class WardrobeRail3D {
  constructor({ canvas, stage, products = [], badgeLabel = 'VIEW', onFocusChange, onSelectProduct }) {
    this.mountEl = stage || canvas;
    this.products = products;
    this.badgeLabel = badgeLabel;
    this.onFocusChange = onFocusChange;
    this.onSelectProduct = onSelectProduct;

    this.items = [];
    this.scrollOffset = 0;
    this.targetOffset = 0;
    this.lastScrollOffset = 0;
    this.focusedIndex = 0;
    this.itemSpacing = 228;

    this.isDragging = false;
    this.dragLocked = null; // 'h' | 'v' | null
    this.startX = 0;
    this.startY = 0;
    this.lastX = 0;
    this.dragDist = 0;
    this.rafId = null;
    this.disposed = false;
  }

  async init() {
    if (!this.mountEl) return;

    // Replace legacy <canvas> if passed, or mount cleanly inside stage container
    if (this.mountEl.tagName === 'CANVAS') {
      const container = document.createElement('div');
      container.id = this.mountEl.id || 'wardrobe-rail-stage';
      container.className = 'rail-studio-stage';
      this.mountEl.replaceWith(container);
      this.mountEl = container;
    } else {
      this.mountEl.classList.add('rail-studio-stage');
    }

    this.mountEl.innerHTML = `
      <div class="rail-wall-glow"></div>
      <div class="steel-rail-assembly">
        <div class="rail-bracket rail-bracket--left"></div>
        <div class="steel-rail-rod"></div>
        <div class="rail-bracket rail-bracket--right"></div>
      </div>
      <div class="rail-track" id="rail-items-track"></div>
      <div class="rail-floor-line"></div>
    `;
    this.trackEl = this.mountEl.querySelector('#rail-items-track');

    this.updateResponsiveMetrics();
    this.populateProducts(this.products);
    this.bindEvents();
    this.animate();
  }

  updateResponsiveMetrics() {
    const w = this.mountEl?.clientWidth || window.innerWidth || 960;
    this.itemSpacing = w < 560 ? 172 : w < 900 ? 204 : 236;
  }

  setBlurred(blurred) {
    if (!this.mountEl) return;
    this.mountEl.classList.toggle('is-blurred', Boolean(blurred));
  }

  setBadgeLabel(label) {
    this.badgeLabel = label || 'VIEW';
    this.trackEl?.querySelectorAll('.rail-slot-view-pill').forEach((btn) => {
      btn.textContent = this.badgeLabel;
    });
  }

  populateProducts(products) {
    if (!this.trackEl) return;
    this.products = products || [];
    this.trackEl.innerHTML = '';
    this.items = [];

    if (!this.products.length) {
      this.onFocusChange?.(null, -1);
      return;
    }

    this.products.forEach((product, idx) => {
      const el = document.createElement('div');
      el.className = 'rail-garment-slot';
      el.dataset.idx = String(idx);

      const imgSrc = product.front_image_url || `./assets/images/${product.garment_type || 'coat'}-front.png`;
      el.innerHTML = `
        <div class="rail-garment-swing">
          <img class="rail-garment-img" src="${imgSrc}" alt="${product.name || 'Garment'}" draggable="false">
          <button class="rail-slot-view-pill" type="button">${this.badgeLabel || 'VIEW'}</button>
        </div>
        <div class="rail-slot-shadow"></div>
      `;

      el.addEventListener('click', (e) => {
        if (this.dragDist > 8) return;
        e.stopPropagation();
        if (this.focusedIndex !== idx) {
          this.scrollToIndex(idx);
          return;
        }
        this.onSelectProduct?.(this.products[idx]);
      });

      this.trackEl.appendChild(el);
      this.items.push({
        el,
        swingEl: el.querySelector('.rail-garment-swing'),
        shadowEl: el.querySelector('.rail-slot-shadow'),
        product,
        index: idx,
        angle: 0,
        angVel: 0
      });
    });

    const startIdx = Math.min(Math.floor(this.products.length / 2), Math.max(0, this.products.length - 1));
    this.scrollToIndex(startIdx, true);
  }

  scrollToIndex(idx, instant = false) {
    if (!this.products.length) return;
    const clamped = Math.max(0, Math.min(this.products.length - 1, idx));
    this.targetOffset = clamped * this.itemSpacing;
    if (instant) {
      this.scrollOffset = this.targetOffset;
      this.lastScrollOffset = this.targetOffset;
    }
    this.focusedIndex = clamped;
    this.onFocusChange?.(this.products[clamped], clamped);
  }

  step(delta) {
    this.scrollToIndex(this.focusedIndex + delta);
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      if (e.target.closest('button.rail-nav-arrow')) return;
      this.isDragging = true;
      this.dragLocked = e.pointerType === 'mouse' ? 'h' : null;
      this.dragDist = 0;
      this.startX = e.clientX;
      this.startY = e.clientY;
      this.lastX = e.clientX;
    };

    this.onPointerMove = (e) => {
      if (!this.isDragging) return;
      const dxTotal = e.clientX - this.startX;
      const dyTotal = e.clientY - this.startY;

      if (!this.dragLocked && (Math.abs(dxTotal) > 7 || Math.abs(dyTotal) > 7)) {
        this.dragLocked = Math.abs(dxTotal) >= Math.abs(dyTotal) ? 'h' : 'v';
      }
      if (this.dragLocked !== 'h') return;

      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.dragDist += Math.abs(dx);

      const maxOffset = Math.max(0, (this.products.length - 1) * this.itemSpacing);
      this.targetOffset = Math.max(-44, Math.min(maxOffset + 44, this.targetOffset - dx * 1.12));

      const nearest = Math.max(
        0,
        Math.min(this.products.length - 1, Math.round(this.targetOffset / this.itemSpacing))
      );
      if (nearest !== this.focusedIndex) {
        this.focusedIndex = nearest;
        this.onFocusChange?.(this.products[nearest], nearest);
      }
    };

    this.onPointerUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.dragLocked = null;
      const nearest = Math.max(
        0,
        Math.min(this.products.length - 1, Math.round(this.targetOffset / this.itemSpacing))
      );
      this.scrollToIndex(nearest);
    };

    this.onWheel = (e) => {
      // Allow horizontal trackpad scroll without blocking normal vertical page scroll
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const maxOffset = Math.max(0, (this.products.length - 1) * this.itemSpacing);
        this.targetOffset = Math.max(0, Math.min(maxOffset, this.targetOffset + delta * 0.85));
        const nearest = Math.max(
          0,
          Math.min(this.products.length - 1, Math.round(this.targetOffset / this.itemSpacing))
        );
        if (nearest !== this.focusedIndex) {
          this.focusedIndex = nearest;
          this.onFocusChange?.(this.products[nearest], nearest);
        }
      }
    };

    this.onResize = () => {
      const prevIdx = this.focusedIndex;
      this.updateResponsiveMetrics();
      this.scrollToIndex(prevIdx, true);
    };

    this.mountEl.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    this.mountEl.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('resize', this.onResize);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    // Smooth camera/rack follow
    this.scrollOffset += (this.targetOffset - this.scrollOffset) * 0.14;
    const rackVel = this.scrollOffset - this.lastScrollOffset;
    this.lastScrollOffset = this.scrollOffset;

    this.items.forEach((item, idx) => {
      const relX = idx * this.itemSpacing - this.scrollOffset;
      const distNorm = Math.abs(relX) / Math.max(1, this.itemSpacing);
      const isFocused = idx === this.focusedIndex && distNorm < 0.55;

      // Damped spring pendulum physics (Video 2 Repday style sway)
      const springK = 0.085;
      const damping = 0.88;
      const impulse = -rackVel * 0.095;
      item.angVel = (item.angVel + impulse - springK * item.angle) * damping;
      item.angle = Math.max(-14, Math.min(14, item.angle + item.angVel));

      const scale = Math.max(0.8, 1.12 - Math.min(1.5, distNorm) * 0.22);
      const opacity = Math.max(0.55, 1 - Math.max(0, distNorm - 1.2) * 0.28);
      const zIdx = Math.round(50 - distNorm * 10);

      item.el.style.transform = `translate3d(${relX.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`;
      item.el.style.opacity = opacity.toFixed(2);
      item.el.style.zIndex = String(zIdx);
      item.el.classList.toggle('is-focused', isFocused);

      item.swingEl.style.transform = `rotate(${item.angle.toFixed(2)}deg)`;
      item.shadowEl.style.transform = `translateX(${(-item.angle * 1.4).toFixed(1)}px) scaleX(${(0.95 + (isFocused ? 0.12 : 0)).toFixed(2)})`;
    });
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.mountEl?.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.mountEl?.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('resize', this.onResize);
  }
}

// =============================================================================
// 2. 3D GARMENT INSPECTOR — Interactive 360° Front/Back Turn + Live Recolor
// =============================================================================
export class GarmentInspector3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.product = null;
    this.defaultHex = '#9E8770';
    this.currentHex = '#9E8770';

    this.frontImg = null;
    this.backImg = null;
    this.frontTinted = null;
    this.backTinted = null;
    this.tintCache = new Map();

    this.yaw = 0.06; // subtle 3D editorial stance on open
    this.targetYaw = 0.06;
    this.autoRotate = false;
    this.idlePhase = 0;
    this.isDragging = false;
    this.lastX = 0;
    this.rafId = null;
    this.disposed = false;
  }

  async init() {
    this.resizeCanvas();
    this.bindEvents();
    this.animate();
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || this.canvas.clientWidth || 420));
    const h = Math.max(240, Math.round(rect.height || this.canvas.clientHeight || 380));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
    }
    this.logicalW = w;
    this.logicalH = h;
    this.dpr = dpr;
  }

  loadImage(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      if (!src.startsWith('data:') && !src.startsWith('./') && !src.startsWith('/')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async setGarment(product, colorHex) {
    this.product = product;
    this.defaultHex = product?.colors?.[0]?.hex || '#9E8770';
    this.currentHex = colorHex || this.defaultHex;
    this.tintCache.clear();
    this.yaw = 0.06;
    this.targetYaw = 0.06;

    const frontUrl =
      product?.front_image_url || `./assets/images/${product?.garment_type || 'coat'}-front.png`;
    const backUrl =
      product?.back_image_url ||
      `./assets/images/${product?.garment_type || 'coat'}-back.png` ||
      frontUrl;

    const [fImg, bImg] = await Promise.all([this.loadImage(frontUrl), this.loadImage(backUrl)]);
    this.frontImg = fImg;
    this.backImg = bImg || fImg;
    this.refreshTintedBuffers();
  }

  refreshTintedBuffers() {
    if (!this.frontImg) return;
    const keyF = `f:${this.currentHex}`;
    const keyB = `b:${this.currentHex}`;
    if (!this.tintCache.has(keyF)) {
      this.tintCache.set(keyF, buildTintedCanvas(this.frontImg, this.currentHex, this.defaultHex));
    }
    if (this.backImg && !this.tintCache.has(keyB)) {
      this.tintCache.set(keyB, buildTintedCanvas(this.backImg, this.currentHex, this.defaultHex));
    }
    this.frontTinted = this.tintCache.get(keyF);
    this.backTinted = this.tintCache.get(keyB) || this.frontTinted;
  }

  setColor(hex) {
    this.currentHex = hex || this.defaultHex;
    this.refreshTintedBuffers();
  }

  snapView(side) {
    this.autoRotate = false;
    // Normalize current yaw near 0 (front) or PI (back)
    const twoPi = Math.PI * 2;
    const base = Math.round(this.targetYaw / twoPi) * twoPi;
    this.targetYaw = side === 'back' ? base + Math.PI : base;
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    };
    this.onPointerMove = (e) => {
      if (!this.isDragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      const dx = x - this.lastX;
      this.lastX = x;
      this.targetYaw += dx * 0.014;
    };
    this.onPointerUp = () => {
      this.isDragging = false;
    };
    this.onResize = () => this.resizeCanvas();

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('resize', this.onResize);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    this.resizeCanvas();
    const ctx = this.ctx;
    const W = this.logicalW;
    const H = this.logicalH;
    const dpr = this.dpr || 1;

    this.idlePhase += 0.028;
    if (this.autoRotate && !this.isDragging) {
      this.targetYaw += 0.022;
    } else if (!this.isDragging) {
      // Gentle studio hanging breath sway when resting
      this.yaw += ((this.targetYaw + Math.sin(this.idlePhase) * 0.055) - this.yaw) * 0.12;
    }
    if (this.autoRotate || this.isDragging) {
      this.yaw += (this.targetYaw - this.yaw) * 0.16;
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Subtle studio gradient backdrop
    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.44, 20, W * 0.5, H * 0.48, Math.max(W, H) * 0.72);
    bgGrad.addColorStop(0, '#FFFFFF');
    bgGrad.addColorStop(1, '#F2EFE9');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    const isFront = cosY >= 0;
    const buffer = isFront ? this.frontTinted : this.backTinted;

    // 360° Turntable ring arc at bottom (like Video 2 / Reference UI Sheet)
    ctx.save();
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H - 24, Math.min(110, W * 0.28), 11, 0, 0.22, Math.PI - 0.22);
    ctx.stroke();

    // Active angle marker dot on 360 ring
    const markerX = W * 0.5 + sinY * Math.min(110, W * 0.28);
    const markerY = H - 24 + cosY * 11;
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.arc(markerX, markerY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft studio floor shadow
    const shRx = Math.max(26, 82 * (0.38 + 0.62 * Math.abs(cosY)));
    const shGrad = ctx.createRadialGradient(W * 0.5, H - 26, 4, W * 0.5, H - 26, shRx);
    shGrad.addColorStop(0, 'rgba(20, 20, 20, 0.16)');
    shGrad.addColorStop(1, 'rgba(20, 20, 20, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H - 26, shRx, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (buffer) {
      const maxH = H - 46;
      const maxW = W - 36;
      const aspect = buffer.width / buffer.height;
      let drawH = maxH;
      let drawW = drawH * aspect;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / aspect;
      }

      const scaleX = Math.max(0.06, Math.abs(cosY));
      const renderedW = drawW * scaleX;
      const x = (W - renderedW) / 2;
      const y = (H - 28 - drawH) / 2 + 4;

      // Subtle vertical shear/tilt + edge depth darkening for 3D cylindrical feel
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.drawImage(buffer, x, y, renderedW, drawH);

      // Dynamic 3D fabric shadow shading as garment rotates past 45 deg
      const sideShade = (1 - Math.abs(cosY)) * 0.22;
      if (sideShade > 0.02) {
        ctx.globalCompositeOperation = 'source-atop';
        const sheen = ctx.createLinearGradient(x, 0, x + renderedW, 0);
        if (sinY >= 0) {
          sheen.addColorStop(0, `rgba(255,255,255,${(sideShade * 0.35).toFixed(2)})`);
          sheen.addColorStop(1, `rgba(0,0,0,${sideShade.toFixed(2)})`);
        } else {
          sheen.addColorStop(0, `rgba(0,0,0,${sideShade.toFixed(2)})`);
          sheen.addColorStop(1, `rgba(255,255,255,${(sideShade * 0.35).toFixed(2)})`);
        }
        ctx.fillStyle = sheen;
        ctx.fillRect(x, y, renderedW, drawH);
      }
      ctx.restore();
    }

    // Side indicator pill in top-right of canvas
    ctx.save();
    ctx.font = '600 10px Inter, sans-serif';
    ctx.fillStyle = 'rgba(20, 20, 20, 0.56)';
    ctx.textAlign = 'right';
    ctx.fillText(isFront ? 'FRONT · 360° DRAG' : 'BACK · 360° DRAG', W - 14, 18);
    ctx.restore();

    ctx.restore();
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.canvas?.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
  }
}
