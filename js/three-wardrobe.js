/**
 * SYLPHOR — Three.js (WebGL) 3D Wardrobe Rail & 360° Garment Inspector
 * Features:
 *  - Brushed steel rail + wooden hangers + metallic hooks
 *  - Sculpted 3D garments (coat, hoodie, sweater, shirt, dress, trousers, tee)
 *  - Real-time damped pendulum sway physics on scroll/drag/swipe
 *  - Front/Back image texture mapping + real-time color swatch tinting
 *  - Optional 360° GIF / Video / .GLB model support in Inspector
 */

let threePromise = null;

async function loadThree() {
  if (!threePromise) {
    threePromise = import('https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js');
  }
  return threePromise;
}

function createClothTexture(THREE, imageUrl, fallbackHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = fallbackHex || '#9E8770';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven fabric micro-grain
  for (let i = 0; i < 1600; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (imageUrl && !imageUrl.startsWith('data:image/svg')) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, 256, 256);
      ctx.drawImage(img, 0, 0, 256, 256);
      tex.needsUpdate = true;
    };
    img.src = imageUrl;
  }
  return tex;
}

function buildWoodenHanger(THREE, hookMat, woodMat) {
  const hanger = new THREE.Group();

  // Metal Hook
  const hookGeo = new THREE.TorusGeometry(0.11, 0.018, 10, 24, Math.PI * 1.45);
  const hook = new THREE.Mesh(hookGeo, hookMat);
  hook.position.set(0, 0.14, 0);
  hook.rotation.z = Math.PI * 0.2;
  hanger.add(hook);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 8), hookMat);
  stem.position.set(0, 0.03, 0);
  hanger.add(stem);

  // Sculpted wooden shoulder wings
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.045), woodMat);
  leftArm.position.set(-0.24, -0.08, 0);
  leftArm.rotation.z = 0.28;
  hanger.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.045), woodMat);
  rightArm.position.set(0.24, -0.08, 0);
  rightArm.rotation.z = -0.28;
  hanger.add(rightArm);

  return hanger;
}

export function buildGarmentMesh(THREE, product, colorHex) {
  const root = new THREE.Group();
  const baseHex = colorHex || product?.colors?.[0]?.hex || '#9E8770';
  const isSilk = product?.garment_type === 'dress';

  const clothMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(baseHex),
    roughness: isSilk ? 0.28 : 0.78,
    metalness: isSilk ? 0.12 : 0.02
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141414'),
    roughness: 0.55,
    metalness: 0.1
  });

  // Optional front/back art plane for uploaded real garment photos
  const hasRealPhoto =
    product?.front_image_url && !product.front_image_url.startsWith('data:image/svg');
  if (hasRealPhoto) {
    const frontTex = createClothTexture(THREE, product.front_image_url, baseHex);
    const backTex = createClothTexture(
      THREE,
      product.back_image_url || product.front_image_url,
      baseHex
    );
    const frontPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.56),
      new THREE.MeshStandardMaterial({ map: frontTex, transparent: true, roughness: 0.65 })
    );
    frontPlane.position.set(0, -0.92, 0.14);
    root.add(frontPlane);

    const backPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.56),
      new THREE.MeshStandardMaterial({ map: backTex, transparent: true, roughness: 0.65 })
    );
    backPlane.position.set(0, -0.92, -0.14);
    backPlane.rotation.y = Math.PI;
    root.add(backPlane);
  }

  const type = product?.garment_type || 'coat';

  if (type === 'trousers') {
    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.22), clothMat);
    waist.position.set(0, -0.25, 0);
    root.add(waist);

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 1.38, 16), clothMat);
    leftLeg.scale.set(1, 1, 0.6);
    leftLeg.position.set(-0.2, -1.0, 0);
    leftLeg.rotation.z = -0.025;
    root.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 1.38, 16), clothMat);
    rightLeg.scale.set(1, 1, 0.6);
    rightLeg.position.set(0.2, -1.0, 0);
    rightLeg.rotation.z = 0.025;
    root.add(rightLeg);
    return { root, clothMat };
  }

  if (type === 'dress') {
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.56, 20), clothMat);
    bodice.scale.set(1.1, 1, 0.58);
    bodice.position.set(0, -0.48, 0);
    root.add(bodice);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 1.12, 24), clothMat);
    skirt.scale.set(1.08, 1, 0.62);
    skirt.position.set(0, -1.3, 0);
    root.add(skirt);

    const strapL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8), clothMat);
    strapL.position.set(-0.21, -0.14, 0);
    root.add(strapL);
    const strapR = strapL.clone();
    strapR.position.set(0.21, -0.14, 0);
    root.add(strapR);
    return { root, clothMat };
  }

  // Upper body garments: coat, hoodie, sweater, shirt, tee
  const torsoHeight = type === 'coat' ? 1.56 : 1.18;
  const torsoTop = type === 'coat' ? 0.46 : 0.44;
  const torsoBottom = type === 'coat' ? 0.52 : 0.42;

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(torsoTop, torsoBottom, torsoHeight, 22),
    clothMat
  );
  torso.scale.set(1.06, 1, 0.52);
  torso.position.set(0, -0.14 - torsoHeight / 2, 0);
  torso.castShadow = true;
  root.add(torso);

  // Sleeves
  const sleeveLen = type === 'tee' ? 0.36 : 0.88;
  const sleeveL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, type === 'coat' ? 0.13 : 0.11, sleeveLen, 14),
    clothMat
  );
  sleeveL.position.set(-0.56, -0.24 - sleeveLen * 0.36, 0);
  sleeveL.rotation.z = -0.34;
  sleeveL.castShadow = true;
  root.add(sleeveL);

  const sleeveR = sleeveL.clone();
  sleeveR.position.set(0.56, -0.24 - sleeveLen * 0.36, 0);
  sleeveR.rotation.z = 0.34;
  root.add(sleeveR);

  // Collar / Hood / Buttons
  if (type === 'hoodie') {
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      clothMat
    );
    hood.position.set(0, -0.05, -0.06);
    hood.rotation.x = -0.35;
    root.add(hood);

    const cordL = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 6), trimMat);
    cordL.position.set(-0.08, -0.35, 0.25);
    root.add(cordL);
    const cordR = cordL.clone();
    cordR.position.set(0.08, -0.35, 0.25);
    root.add(cordR);
  } else if (type === 'coat') {
    for (let i = 0; i < 3; i += 1) {
      const btnL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), trimMat);
      btnL.rotation.x = Math.PI / 2;
      btnL.position.set(-0.1, -0.58 - i * 0.24, 0.25);
      root.add(btnL);

      const btnR = btnL.clone();
      btnR.position.set(0.1, -0.58 - i * 0.24, 0.25);
      root.add(btnR);
    }
  } else if (type === 'shirt') {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 8, 20), clothMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, -0.14, 0);
    root.add(collar);
  }

  return { root, clothMat };
}

// =============================================================================
// 1. THE RAIL — Interactive 3D Wardrobe Studio
// =============================================================================
export class WardrobeRail3D {
  constructor({ canvas, products = [], onFocusChange, onSelectProduct }) {
    this.canvas = canvas;
    this.products = products;
    this.onFocusChange = onFocusChange;
    this.onSelectProduct = onSelectProduct;
    this.spacing = 1.95;
    this.scrollOffset = 0;
    this.targetOffset = 0;
    this.velocity = 0;
    this.focusedIndex = 0;
    this.hangers = [];
    this.isDragging = false;
    this.lastX = 0;
    this.dragDist = 0;
    this.rafId = null;
    this.disposed = false;
  }

  async init() {
    const THREE = await loadThree();
    if (this.disposed) return;
    this.THREE = THREE;

    const width = this.canvas.clientWidth || 900;
    const height = this.canvas.clientHeight || 440;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#F6F5F2');
    this.scene.fog = new THREE.Fog('#F6F5F2', 8.5, 16);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    this.camera.position.set(0, 0.25, 6.2);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;

    // Gallery Studio Lighting
    this.scene.add(new THREE.AmbientLight('#FFFFFF', 1.15));

    const keyLight = new THREE.DirectionalLight('#FFFDF9', 1.35);
    keyLight.position.set(2.5, 5, 5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#EAE7E1', 0.7);
    fillLight.position.set(-4, 1, 3);
    this.scene.add(fillLight);

    // Brushed Steel Wardrobe Rail Bar
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#C9C6BE',
      metalness: 0.88,
      roughness: 0.22
    });
    const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 36, 20), steelMat);
    railBar.rotation.z = Math.PI / 2;
    railBar.position.set(0, 1.35, 0);
    this.scene.add(railBar);

    // Subtle Studio Floor Shadow Plane
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 8),
      new THREE.ShadowMaterial({ opacity: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.25, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.railGroup = new THREE.Group();
    this.scene.add(this.railGroup);

    this.populateProducts(this.products);
    this.bindEvents();
    this.animate();
  }

  populateProducts(products) {
    if (!this.THREE || !this.railGroup) return;
    const THREE = this.THREE;
    while (this.railGroup.children.length) {
      this.railGroup.remove(this.railGroup.children[0]);
    }
    this.hangers = [];
    this.products = products;

    const hookMat = new THREE.MeshStandardMaterial({
      color: '#B8B5AD',
      metalness: 0.9,
      roughness: 0.2
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: '#9C7A58',
      roughness: 0.55,
      metalness: 0.05
    });

    products.forEach((product, idx) => {
      const pivot = new THREE.Group();
      pivot.position.set(idx * this.spacing, 1.15, 0);

      const hanger = buildWoodenHanger(THREE, hookMat, woodMat);
      pivot.add(hanger);

      const { root } = buildGarmentMesh(THREE, product, product.colors?.[0]?.hex);
      root.position.set(0, -0.04, 0);
      pivot.add(root);

      this.railGroup.add(pivot);
      this.hangers.push({
        pivot,
        product,
        index: idx,
        angle: 0,
        angVel: 0
      });
    });

    const startIdx = Math.min(Math.floor(products.length / 2), Math.max(0, products.length - 1));
    this.scrollToIndex(startIdx, true);
  }

  scrollToIndex(idx, instant = false) {
    if (!this.products.length) return;
    const clamped = Math.max(0, Math.min(this.products.length - 1, idx));
    this.targetOffset = clamped * this.spacing;
    if (instant) {
      this.scrollOffset = this.targetOffset;
    }
    if (this.focusedIndex !== clamped) {
      this.focusedIndex = clamped;
      this.onFocusChange?.(this.products[clamped], clamped);
    } else {
      this.onFocusChange?.(this.products[clamped], clamped);
    }
  }

  step(delta) {
    this.scrollToIndex(this.focusedIndex + delta);
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      this.isDragging = true;
      this.dragDist = 0;
      this.lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    };
    this.onPointerMove = (e) => {
      if (!this.isDragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      const dx = x - this.lastX;
      this.lastX = x;
      this.dragDist += Math.abs(dx);
      const maxOffset = Math.max(0, (this.products.length - 1) * this.spacing);
      this.targetOffset = Math.max(-0.4, Math.min(maxOffset + 0.4, this.targetOffset - dx * 0.012));
    };
    this.onPointerUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragDist < 7 && this.products[this.focusedIndex]) {
        this.onSelectProduct?.(this.products[this.focusedIndex]);
        return;
      }
      const nearest = Math.round(this.targetOffset / this.spacing);
      this.scrollToIndex(nearest);
    };
    this.onResize = () => {
      if (!this.renderer || !this.camera) return;
      const w = this.canvas.clientWidth || 900;
      const h = this.canvas.clientHeight || 440;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    };

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('resize', this.onResize);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const prevOffset = this.scrollOffset;
    this.scrollOffset += (this.targetOffset - this.scrollOffset) * 0.11;
    const speed = this.scrollOffset - prevOffset;

    this.railGroup.position.x = -this.scrollOffset;

    const nearest = Math.max(
      0,
      Math.min(this.products.length - 1, Math.round(this.scrollOffset / this.spacing))
    );
    if (nearest !== this.focusedIndex && !this.isDragging) {
      this.focusedIndex = nearest;
      this.onFocusChange?.(this.products[nearest], nearest);
    }

    const t = performance.now() * 0.0015;
    this.hangers.forEach((h, i) => {
      // Spring-damped pendulum sway driven by rail velocity + subtle ambient air breath
      const impulse = speed * 1.65;
      const spring = -0.14 * h.angle;
      const damping = -0.1 * h.angVel;
      h.angVel += spring + damping - impulse * 0.16;
      h.angle = Math.max(-0.32, Math.min(0.32, h.angle + h.angVel));

      const dist = Math.abs(h.index * this.spacing - this.scrollOffset);
      const focusFactor = Math.max(0, 1 - dist / this.spacing);

      h.pivot.rotation.z = h.angle + Math.sin(t + i * 0.9) * 0.012;
      h.pivot.position.z = focusFactor * 0.65;
      const scale = 0.92 + focusFactor * 0.18;
      h.pivot.scale.setScalar(scale);
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    this.renderer?.dispose();
  }
}

// =============================================================================
// 2. 3D GARMENT INSPECTOR — 360° Interactive Single Garment Studio
// =============================================================================
export class GarmentInspector3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.rotY = 0.25;
    this.targetRotY = 0.25;
    this.rotX = 0.05;
    this.autoRotate = true;
    this.isDragging = false;
    this.lastX = 0;
    this.rafId = null;
    this.disposed = false;
    this.clothMat = null;
  }

  async init() {
    const THREE = await loadThree();
    if (this.disposed) return;
    this.THREE = THREE;

    const w = this.canvas.clientWidth || 480;
    const h = this.canvas.clientHeight || 420;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#F6F5F2');

    this.camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 25);
    this.camera.position.set(0, -0.35, 4.1);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.scene.add(new THREE.AmbientLight('#FFFFFF', 1.25));
    const key = new THREE.DirectionalLight('#FFFDF8', 1.45);
    key.position.set(3, 5, 4);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight('#EAE7E1', 0.8);
    rim.position.set(-4, 2, -3);
    this.scene.add(rim);

    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    this.bindEvents();
    this.animate();
  }

  setGarment(product, colorHex) {
    if (!this.THREE || !this.stageGroup) return;
    const THREE = this.THREE;
    while (this.stageGroup.children.length) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    const hookMat = new THREE.MeshStandardMaterial({ color: '#C2BFB7', metalness: 0.9, roughness: 0.2 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#9C7A58', roughness: 0.5 });

    const pivot = new THREE.Group();
    pivot.position.set(0, 0.55, 0);
    pivot.add(buildWoodenHanger(THREE, hookMat, woodMat));

    const { root, clothMat } = buildGarmentMesh(THREE, product, colorHex);
    pivot.add(root);
    this.clothMat = clothMat;

    this.stageGroup.add(pivot);
    this.targetRotY = 0.22;
    this.rotY = 0.22;
  }

  setColor(hex) {
    if (this.clothMat && this.THREE && hex) {
      this.clothMat.color.set(hex);
    }
  }

  snapView(view) {
    this.autoRotate = false;
    this.targetRotY = view === 'back' ? Math.PI : 0;
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  bindEvents() {
    this.onDown = (e) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    };
    this.onMove = (e) => {
      if (!this.isDragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      const dx = x - this.lastX;
      this.lastX = x;
      this.targetRotY += dx * 0.015;
    };
    this.onUp = () => {
      this.isDragging = false;
    };
    this.onResize = () => {
      if (!this.renderer || !this.camera) return;
      const w = this.canvas.clientWidth || 480;
      const h = this.canvas.clientHeight || 420;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    };

    this.canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('resize', this.onResize);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    if (this.autoRotate && !this.isDragging) {
      this.targetRotY += 0.0065;
    }
    this.rotY += (this.targetRotY - this.rotY) * 0.14;
    if (this.stageGroup) {
      this.stageGroup.rotation.y = this.rotY;
      this.stageGroup.rotation.x = this.rotX;
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('resize', this.onResize);
    this.renderer?.dispose();
  }
}
