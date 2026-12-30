/**
 * Loupe v1.1.0 — UI-First 3D Material Bench ("Industrial Ice-Glass")
 * Escenario interactivo en Three.js WebGL con lente óptica biconvexa y aro
 * mecanizado sobre piso de estudio frío (THREE.ShadowMaterial):
 * - 4 presets de material relevantes para UI: Cristal Óptico, Vidrio Glacial,
 *   Gel Fluido y Aluminio Frío.
 * - 3 controles ópticos en vivo (IOR, Difusión y Luz) funcionales en WebGL y
 *   en modo SVG estático (.fallback-static) sin Dead UI.
 * - Pausa real de requestAnimationFrame fuera de pantalla (IntersectionObserver),
 *   cuadro estático único bajo prefers-reduced-motion: reduce, sincronización con
 *   loupe:themechange y liberación determinista completa de VRAM en cleanup().
 */

import { t } from './loupe-i18n.js';

const THREE_CDN_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const MATERIAL_PRESETS = {
  optical: {
    nameEn: 'Optical Crystal',
    nameEs: 'Cristal Óptico',
    shortEn: 'Optical',
    shortEs: 'Óptico',
    defaultIor: 1.52,
    defaultDiffusion: 0.04,
    isMetallic: false,
    lens: {
      color: 0xf4f8fc,
      metalness: 0.0,
      roughness: 0.04,
      transmission: 1.0,
      ior: 1.52,
      thickness: 1.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      attenuationColor: 0xdce7f2,
      attenuationDistance: 4.5,
      transparent: true,
      opacity: 1.0
    },
    ring: {
      color: 0xc8d3e0,
      metalness: 0.86,
      roughness: 0.26
    },
    accentRing: {
      color: 0x1d5ce6,
      metalness: 0.65,
      roughness: 0.24
    }
  },
  glacial: {
    nameEn: 'Glacial Glass',
    nameEs: 'Vidrio Glacial',
    shortEn: 'Glacial',
    shortEs: 'Glacial',
    defaultIor: 1.46,
    defaultDiffusion: 0.36,
    isMetallic: false,
    lens: {
      color: 0xdce7f2,
      metalness: 0.02,
      roughness: 0.36,
      transmission: 0.72,
      ior: 1.46,
      thickness: 2.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.32,
      attenuationColor: 0xb2c6e6,
      attenuationDistance: 2.8,
      transparent: true,
      opacity: 0.98
    },
    ring: {
      color: 0xb8c6d8,
      metalness: 0.82,
      roughness: 0.34
    },
    accentRing: {
      color: 0x8db4eb,
      metalness: 0.55,
      roughness: 0.32
    }
  },
  gel: {
    nameEn: 'Fluid Gel',
    nameEs: 'Gel Fluido',
    shortEn: 'Fluid',
    shortEs: 'Fluido',
    defaultIor: 1.33,
    defaultDiffusion: 0.08,
    isMetallic: false,
    lens: {
      color: 0xeaf4ff,
      metalness: 0.0,
      roughness: 0.08,
      transmission: 0.88,
      ior: 1.33,
      thickness: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      attenuationColor: 0x9ec5f8,
      attenuationDistance: 3.4,
      transparent: true,
      opacity: 1.0
    },
    ring: {
      color: 0xc0cde0,
      metalness: 0.84,
      roughness: 0.24
    },
    accentRing: {
      color: 0x5ea0ff,
      metalness: 0.7,
      roughness: 0.2
    }
  },
  aluminum: {
    nameEn: 'Cold Aluminum',
    nameEs: 'Aluminio Frío',
    shortEn: 'Aluminum',
    shortEs: 'Aluminio',
    defaultIor: 1.5,
    defaultDiffusion: 0.28,
    isMetallic: true,
    lens: {
      color: 0xc8d3e0,
      metalness: 0.88,
      roughness: 0.28,
      transmission: 0.0,
      ior: 1.5,
      thickness: 0.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.3,
      attenuationColor: 0xc8d3e0,
      attenuationDistance: 10.0,
      transparent: false,
      opacity: 1.0
    },
    ring: {
      color: 0x3b475c,
      metalness: 0.9,
      roughness: 0.26
    },
    accentRing: {
      color: 0xc8d3e0,
      metalness: 0.92,
      roughness: 0.22
    }
  }
};

const LIGHT_PRESETS = {
  zenith: {
    labelEn: 'Cool Zenith',
    labelEs: 'Cenital Fría',
    ambientColor: 0xf4f7fb,
    ambientIntensity: 0.82,
    keyColor: 0xf8fbff,
    keyIntensity: 2.45,
    keyPosition: [-3.2, 5.4, 3.8],
    fillColor: 0xdce7f2,
    fillIntensity: 1.35,
    fillPosition: [4.0, -1.2, 2.6],
    rimColor: 0x1d5ce6,
    rimIntensity: 2.4,
    rimPosition: [0.6, 3.0, -3.4],
    exposure: 1.14,
    shadowScale: 1.0
  },
  backlight: {
    labelEn: 'Backlight',
    labelEs: 'Contraluz',
    ambientColor: 0xdce7f2,
    ambientIntensity: 0.56,
    keyColor: 0xa8d1ff,
    keyIntensity: 3.35,
    keyPosition: [0.4, 3.8, -4.4],
    fillColor: 0xf7f9fc,
    fillIntensity: 1.05,
    fillPosition: [-2.8, 2.4, 3.4],
    rimColor: 0x5ea0ff,
    rimIntensity: 3.6,
    rimPosition: [-2.4, 3.2, -3.2],
    exposure: 1.18,
    shadowScale: 1.15
  },
  darkroom: {
    labelEn: 'Darkroom',
    labelEs: 'Cámara Oscura',
    ambientColor: 0x94a8c4,
    ambientIntensity: 0.26,
    keyColor: 0xf2f6fa,
    keyIntensity: 2.95,
    keyPosition: [-3.5, 4.8, 2.8],
    fillColor: 0x8db4eb,
    fillIntensity: 0.42,
    fillPosition: [3.4, -1.4, 2.2],
    rimColor: 0x5ea0ff,
    rimIntensity: 3.8,
    rimPosition: [1.4, 2.8, -3.2],
    exposure: 1.08,
    shadowScale: 1.35
  }
};

function getPresetName(preset) {
  return t(preset.nameEn, preset.nameEs);
}

function getPresetShort(preset) {
  return t(preset.shortEn, preset.shortEs);
}

function getLightLabel(light) {
  return t(light.labelEn, light.labelEs);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isDarkThemeActive() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'dark') return true;
  if (explicit === 'light') return false;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function computeHudMetric(preset, diffusion) {
  if (preset.isMetallic) {
    return `R ${diffusion.toFixed(2)}`;
  }
  const baseTransmission = preset.lens.transmission;
  const effectiveClarity = clamp(
    Math.round((baseTransmission * (1 - diffusion * 0.42)) * 100),
    35,
    99
  );
  return `${effectiveClarity}%`;
}

function computeHudSpec(preset, ior, diffusion) {
  const shortLabel = getPresetShort(preset);
  if (preset.isMetallic) {
    return `R ${diffusion.toFixed(2)} · ${shortLabel}`;
  }
  return `IOR ${ior.toFixed(2)} · ${shortLabel}`;
}

function syncBenchDomState(container, state) {
  const preset = MATERIAL_PRESETS[state.material] || MATERIAL_PRESETS.optical;
  const light = LIGHT_PRESETS[state.light] || LIGHT_PRESETS.zenith;

  container.setAttribute('data-material', state.material);
  container.setAttribute('data-light', state.light);

  const shell = document.getElementById('studio-floor-shell');
  if (shell) {
    shell.setAttribute('data-light', state.light);
  }

  document.querySelectorAll('[data-3d-material]').forEach((btn) => {
    const isSelected = btn.getAttribute('data-3d-material') === state.material;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  document.querySelectorAll('[data-3d-light]').forEach((btn) => {
    const isSelected = btn.getAttribute('data-3d-light') === state.light;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  const iorSlider = document.getElementById('stage-ior-slider');
  const iorValue = document.getElementById('stage-ior-value');
  if (iorSlider && Math.abs(parseFloat(iorSlider.value) - state.ior) > 0.001) {
    iorSlider.value = state.ior.toFixed(2);
  }
  if (iorValue) {
    iorValue.textContent = state.ior.toFixed(2);
  }

  const diffSlider = document.getElementById('stage-diffusion-slider');
  const diffValue = document.getElementById('stage-diffusion-value');
  if (diffSlider && Math.abs(parseFloat(diffSlider.value) - state.diffusion) > 0.001) {
    diffSlider.value = state.diffusion.toFixed(2);
  }
  if (diffValue) {
    diffValue.textContent = state.diffusion.toFixed(2);
  }

  const captionEl = document.getElementById('stage-material-name');
  if (captionEl) {
    captionEl.textContent = `${getPresetName(preset)} · ${getLightLabel(light)}`;
  }

  const hudMetricEl = document.getElementById('studio-hud-metric');
  if (hudMetricEl) {
    hudMetricEl.textContent = computeHudMetric(preset, state.diffusion);
  }

  const hudSpecEl = document.getElementById('studio-hud-spec');
  if (hudSpecEl) {
    hudSpecEl.textContent = computeHudSpec(preset, state.ior, state.diffusion);
  }
}

function bindBenchControls(handlers) {
  const listeners = [];

  document.querySelectorAll('[data-3d-material]').forEach((btn) => {
    const onClick = () => {
      const mat = btn.getAttribute('data-3d-material');
      if (mat && MATERIAL_PRESETS[mat]) {
        handlers.onMaterial(mat);
      }
    };
    btn.addEventListener('click', onClick);
    listeners.push({ el: btn, type: 'click', fn: onClick });
  });

  document.querySelectorAll('[data-3d-light]').forEach((btn) => {
    const onClick = () => {
      const lightKey = btn.getAttribute('data-3d-light');
      if (lightKey && LIGHT_PRESETS[lightKey]) {
        handlers.onLight(lightKey);
      }
    };
    btn.addEventListener('click', onClick);
    listeners.push({ el: btn, type: 'click', fn: onClick });
  });

  const iorSlider = document.getElementById('stage-ior-slider');
  if (iorSlider) {
    const onInput = () => {
      const val = clamp(parseFloat(iorSlider.value) || 1.52, 1.0, 2.4);
      handlers.onIor(val);
    };
    iorSlider.addEventListener('input', onInput);
    listeners.push({ el: iorSlider, type: 'input', fn: onInput });
  }

  const diffSlider = document.getElementById('stage-diffusion-slider');
  if (diffSlider) {
    const onInput = () => {
      const val = clamp(parseFloat(diffSlider.value) || 0.04, 0.0, 0.65);
      handlers.onDiffusion(val);
    };
    diffSlider.addEventListener('input', onInput);
    listeners.push({ el: diffSlider, type: 'input', fn: onInput });
  }

  return () => {
    listeners.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
  };
}

function renderStaticFallback(container, initialMaterial = 'optical') {
  const initialPreset = MATERIAL_PRESETS[initialMaterial] || MATERIAL_PRESETS.optical;
  const state = {
    material: initialMaterial,
    light: 'zenith',
    ior: initialPreset.defaultIor,
    diffusion: initialPreset.defaultDiffusion
  };

  container.classList.add('fallback-static');
  container.innerHTML = `
    <div class="stage-fallback-content">
      <svg class="stage-fallback-lens" viewBox="0 0 260 260" width="208" height="208" fill="none" aria-hidden="true">
        <defs>
          <filter id="bench-fallback-frost" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur id="bench-fallback-blur" stdDeviation="0.35"></feGaussianBlur>
          </filter>
        </defs>
        <ellipse cx="130" cy="216" rx="74" ry="14" class="bench-svg-shadow"></ellipse>
        <circle cx="130" cy="122" r="82" class="bench-svg-housing"></circle>
        <circle cx="130" cy="122" r="72" class="bench-svg-bezel"></circle>
        <circle cx="130" cy="122" r="64" class="bench-svg-lens" filter="url(#bench-fallback-frost)"></circle>
        <circle cx="130" cy="122" r="64" class="bench-svg-rim"></circle>
        <ellipse cx="112" cy="100" rx="30" ry="17" transform="rotate(-24 112 100)" class="bench-svg-specular"></ellipse>
        <circle cx="130" cy="122" r="24" class="bench-svg-caustic" id="bench-fallback-caustic"></circle>
        <line x1="130" y1="32" x2="130" y2="44" class="bench-svg-tick"></line>
        <line x1="130" y1="200" x2="130" y2="212" class="bench-svg-tick"></line>
        <line x1="40" y1="122" x2="52" y2="122" class="bench-svg-tick"></line>
        <line x1="208" y1="122" x2="220" y2="122" class="bench-svg-tick"></line>
      </svg>
      <span class="stage-fallback-label" id="bench-fallback-status">Static optical view · IOR 1.52</span>
    </div>
  `;

  const blurEl = container.querySelector('#bench-fallback-blur');
  const causticEl = container.querySelector('#bench-fallback-caustic');
  const statusEl = container.querySelector('#bench-fallback-status');

  function applyFallbackVisuals() {
    syncBenchDomState(container, state);

    if (blurEl) {
      const stdDev = (state.diffusion * 8.5).toFixed(2);
      blurEl.setAttribute('stdDeviation', stdDev);
    }

    if (causticEl) {
      const iorNorm = (state.ior - 1.0) / 1.4;
      const radius = (16 + iorNorm * 18).toFixed(1);
      causticEl.setAttribute('r', radius);
    }

    if (statusEl) {
      const lightLabel = getLightLabel(LIGHT_PRESETS[state.light] || LIGHT_PRESETS.zenith);
      const prefix = t('Static optical view', 'Vista óptica estática');
      statusEl.textContent = `${prefix} · IOR ${state.ior.toFixed(2)} · D ${state.diffusion.toFixed(2)} · ${lightLabel}`;
    }
  }

  function applyMaterial(presetKey) {
    const preset = MATERIAL_PRESETS[presetKey];
    if (!preset) return;
    state.material = presetKey;
    state.ior = preset.defaultIor;
    state.diffusion = preset.defaultDiffusion;
    applyFallbackVisuals();
  }

  window.change3DProductMaterial = applyMaterial;
  window.addEventListener('loupe:langchange', applyFallbackVisuals);

  const unbindControls = bindBenchControls({
    onMaterial: applyMaterial,
    onLight: (lightKey) => {
      state.light = lightKey;
      applyFallbackVisuals();
    },
    onIor: (iorVal) => {
      state.ior = iorVal;
      applyFallbackVisuals();
    },
    onDiffusion: (diffVal) => {
      state.diffusion = diffVal;
      applyFallbackVisuals();
    }
  });

  applyFallbackVisuals();

  return function cleanupFallback() {
    unbindControls();
    window.removeEventListener('loupe:langchange', applyFallbackVisuals);
    delete window.change3DProductMaterial;
  };
}

function buildBiconvexLensGeometry(THREE) {
  const profile = [];
  const radius = 1.04;
  const centerHalfThickness = 0.34;
  const edgeHalfThickness = 0.068;
  const curveSteps = 22;

  // Cara convexa superior: del eje óptico hacia el borde
  for (let i = 0; i <= curveSteps; i++) {
    const t = i / curveSteps;
    const r = radius * t;
    const y = edgeHalfThickness + (centerHalfThickness - edgeHalfThickness) * Math.sqrt(Math.max(0, 1 - t * t * 0.94));
    profile.push(new THREE.Vector2(r, y));
  }

  // Bisel perimetral mecanizado
  profile.push(new THREE.Vector2(radius, -edgeHalfThickness));

  // Cara convexa inferior: simétrica desde el borde hacia el eje óptico
  for (let i = curveSteps; i >= 0; i--) {
    const t = i / curveSteps;
    const r = radius * t;
    const y = -(edgeHalfThickness + (centerHalfThickness - edgeHalfThickness) * Math.sqrt(Math.max(0, 1 - t * t * 0.94)));
    profile.push(new THREE.Vector2(r, y));
  }

  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.rotateX(Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function buildMachinedRingGeometry(THREE) {
  // Perfil escalonado de montura óptica industrial con biseles y acanaladura central
  const innerR = 1.035;
  const outerR = 1.24;
  const grooveR = 1.205;
  const halfDepth = 0.21;
  const chamfer = 0.04;

  const profile = [
    new THREE.Vector2(innerR, -halfDepth + chamfer),
    new THREE.Vector2(innerR + chamfer, -halfDepth),
    new THREE.Vector2(outerR - chamfer, -halfDepth),
    new THREE.Vector2(outerR, -halfDepth + chamfer),
    new THREE.Vector2(outerR, -0.055),
    new THREE.Vector2(grooveR, -0.032),
    new THREE.Vector2(grooveR, 0.032),
    new THREE.Vector2(outerR, 0.055),
    new THREE.Vector2(outerR, halfDepth - chamfer),
    new THREE.Vector2(outerR - chamfer, halfDepth),
    new THREE.Vector2(innerR + chamfer, halfDepth),
    new THREE.Vector2(innerR, halfDepth - chamfer),
    new THREE.Vector2(innerR, -halfDepth + chamfer)
  ];

  const geometry = new THREE.LatheGeometry(profile, 72);
  geometry.rotateX(Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function createColdStudioEnvironment(THREE, renderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xdde6f1);

  const envDisposables = [];
  const addLightPanel = (color, width, height, pos, lookAt) => {
    const geom = new THREE.PlaneGeometry(width, height);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
    envDisposables.push(geom, mat);
  };

  // Softbox principal arriba-izquierda (fuente de luz única Loupe)
  addLightPanel(0xffffff, 7, 5, [-5, 6, 4], [0, 0, 0]);
  // Panel de rebote glacial lateral derecho
  addLightPanel(0xc6daf0, 6, 4, [6, 1.5, 2], [0, 0, 0]);
  // Borde trasero frío para reflejo de refracción
  addLightPanel(0x9ec5f8, 8, 3, [0, 4, -6], [0, 0, 0]);
  // Plano inferior neutro de contraste para profundidad del vidrio
  addLightPanel(0x222c3d, 10, 10, [0, -5, 0], [0, 0, 0]);

  const envRenderTarget = pmremGenerator.fromScene(envScene, 0.04);

  envDisposables.forEach((resource) => resource.dispose());
  pmremGenerator.dispose();

  return envRenderTarget;
}

export function initLoupeStage(containerId = 'hero-3d-stage') {
  const container = document.getElementById(containerId);
  if (!container) return () => {};

  let destroyed = false;
  let activeCleanup = () => {};

  import(THREE_CDN_URL)
    .then((THREE) => {
      if (destroyed) return;
      activeCleanup = mountThreeScene(THREE, container);
    })
    .catch(() => {
      if (destroyed) return;
      activeCleanup = renderStaticFallback(container, 'optical');
    });

  return function cleanup() {
    destroyed = true;
    activeCleanup();
    activeCleanup = () => {};
  };
}

function mountThreeScene(THREE, container) {
  const width = container.clientWidth || 360;
  const height = container.clientHeight || 360;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return renderStaticFallback(container, 'optical');
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0.42, 4.95);
  camera.lookAt(0, -0.08, 0);

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LIGHT_PRESETS.zenith.exposure;
  renderer.domElement.className = 'hero-3d-canvas';

  const envRenderTarget = createColdStudioEnvironment(THREE, renderer);
  scene.environment = envRenderTarget.texture;

  container.classList.remove('fallback-static');
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const state = {
    material: 'optical',
    light: 'zenith',
    ior: MATERIAL_PRESETS.optical.defaultIor,
    diffusion: MATERIAL_PRESETS.optical.defaultDiffusion
  };

  // Iluminación de estudio controlada por selector "Luz"
  const ambientLight = new THREE.AmbientLight(
    LIGHT_PRESETS.zenith.ambientColor,
    LIGHT_PRESETS.zenith.ambientIntensity
  );
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(
    LIGHT_PRESETS.zenith.keyColor,
    LIGHT_PRESETS.zenith.keyIntensity
  );
  keyLight.position.set(...LIGHT_PRESETS.zenith.keyPosition);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 2.6;
  keyLight.shadow.camera.bottom = -2.6;
  keyLight.shadow.radius = 5;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(
    LIGHT_PRESETS.zenith.fillColor,
    LIGHT_PRESETS.zenith.fillIntensity
  );
  fillLight.position.set(...LIGHT_PRESETS.zenith.fillPosition);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(
    LIGHT_PRESETS.zenith.rimColor,
    LIGHT_PRESETS.zenith.rimIntensity,
    12
  );
  rimLight.position.set(...LIGHT_PRESETS.zenith.rimPosition);
  scene.add(rimLight);

  // Piso de estudio invisible con ShadowMaterial (sombra de contacto real)
  const floorGeometry = new THREE.PlaneGeometry(12, 12);
  const floorMaterial = new THREE.ShadowMaterial({
    opacity: isDarkThemeActive() ? 0.36 : 0.18
  });
  const studioFloor = new THREE.Mesh(floorGeometry, floorMaterial);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -1.46;
  studioFloor.receiveShadow = true;
  scene.add(studioFloor);

  // Ensamble óptico: Lente Biconvexa + Aro Mecanizado + Retícula de 4 Marcas
  const group = new THREE.Group();
  group.position.y = 0.06;
  group.rotation.set(0.24, -0.34, 0.04);
  scene.add(group);

  const lensGeometry = buildBiconvexLensGeometry(THREE);
  const baseLensPositions = new Float32Array(lensGeometry.attributes.position.array);
  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: MATERIAL_PRESETS.optical.lens.color,
    metalness: MATERIAL_PRESETS.optical.lens.metalness,
    roughness: MATERIAL_PRESETS.optical.lens.roughness,
    transmission: MATERIAL_PRESETS.optical.lens.transmission,
    ior: MATERIAL_PRESETS.optical.lens.ior,
    thickness: MATERIAL_PRESETS.optical.lens.thickness,
    clearcoat: MATERIAL_PRESETS.optical.lens.clearcoat,
    clearcoatRoughness: MATERIAL_PRESETS.optical.lens.clearcoatRoughness,
    attenuationColor: new THREE.Color(MATERIAL_PRESETS.optical.lens.attenuationColor),
    attenuationDistance: MATERIAL_PRESETS.optical.lens.attenuationDistance,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 1.0
  });
  const lensMesh = new THREE.Mesh(lensGeometry, lensMaterial);
  lensMesh.castShadow = true;
  group.add(lensMesh);

  const ringGeometry = buildMachinedRingGeometry(THREE);
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: MATERIAL_PRESETS.optical.ring.color,
    metalness: MATERIAL_PRESETS.optical.ring.metalness,
    roughness: MATERIAL_PRESETS.optical.ring.roughness,
    envMapIntensity: 1.15
  });
  const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
  ringMesh.castShadow = true;
  group.add(ringMesh);

  const accentRingGeometry = new THREE.TorusGeometry(1.035, 0.02, 16, 80);
  const accentRingMaterial = new THREE.MeshStandardMaterial({
    color: MATERIAL_PRESETS.optical.accentRing.color,
    metalness: MATERIAL_PRESETS.optical.accentRing.metalness,
    roughness: MATERIAL_PRESETS.optical.accentRing.roughness,
    envMapIntensity: 1.2
  });
  const accentRingMesh = new THREE.Mesh(accentRingGeometry, accentRingMaterial);
  accentRingMesh.position.z = 0.16;
  accentRingMesh.castShadow = true;
  group.add(accentRingMesh);

  const tickGeometry = new THREE.BoxGeometry(0.03, 0.11, 0.045);
  const tickAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  tickAngles.forEach((angle) => {
    const tick = new THREE.Mesh(tickGeometry, accentRingMaterial);
    tick.position.set(Math.sin(angle) * 1.15, Math.cos(angle) * 1.15, 0.19);
    tick.rotation.z = -angle;
    tick.castShadow = true;
    group.add(tick);
  });

  // Control real de bucle (0 FPS fuera de pantalla o con prefers-reduced-motion)
  const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionMedia.matches;
  let isVisible = true;
  let animationFrameId = null;
  let gelDeformed = false;
  let elapsedTime = 0;
  let lastFrameTime = performance.now();

  let targetRotationX = 0.24;
  let targetRotationY = -0.34;
  let isDragging = false;
  let previousTouchX = 0;
  let previousTouchY = 0;

  function resetLensVertices() {
    if (!gelDeformed) return;
    const pos = lensGeometry.attributes.position;
    pos.array.set(baseLensPositions);
    pos.needsUpdate = true;
    lensGeometry.computeVertexNormals();
    gelDeformed = false;
  }

  function applyGelRipple(t) {
    const pos = lensGeometry.attributes.position;
    const arr = pos.array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = baseLensPositions[i];
      const by = baseLensPositions[i + 1];
      const bz = baseLensPositions[i + 2];
      const radialSq = bx * bx + by * by;
      const falloff = Math.max(0, 1 - radialSq / 1.12);
      const wave =
        Math.sin(bx * 3.1 + t * 2.1) *
        Math.cos(by * 3.1 - t * 1.65) *
        falloff *
        0.022;
      arr[i] = bx;
      arr[i + 1] = by;
      arr[i + 2] = bz + wave;
    }
    pos.needsUpdate = true;
    lensGeometry.computeVertexNormals();
    gelDeformed = true;
  }

  function computeFloorShadowOpacity(dark) {
    const lightPreset = LIGHT_PRESETS[state.light] || LIGHT_PRESETS.zenith;
    const base = dark ? 0.36 : 0.18;
    return clamp(base * lightPreset.shadowScale, 0.12, 0.56);
  }

  function renderFrame() {
    renderer.render(scene, camera);
  }

  function stopLoop() {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function animate(now) {
    animationFrameId = null;
    if (!isVisible || prefersReducedMotion) return;

    const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    elapsedTime += dt;

    if (!isDragging) {
      targetRotationY += dt * 0.28;
    }

    group.rotation.y += (targetRotationY - group.rotation.y) * 0.06;
    group.rotation.x += (targetRotationX - group.rotation.x) * 0.06;

    if (state.material === 'gel') {
      applyGelRipple(elapsedTime);
    } else if (gelDeformed) {
      resetLensVertices();
    }

    renderFrame();
    animationFrameId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (prefersReducedMotion || !isVisible || animationFrameId !== null) return;
    lastFrameTime = performance.now();
    animationFrameId = requestAnimationFrame(animate);
  }

  function applyOpticalMaterials() {
    const preset = MATERIAL_PRESETS[state.material] || MATERIAL_PRESETS.optical;
    const { color: lensColor, attenuationColor, ...lensProps } = preset.lens;

    Object.assign(lensMaterial, lensProps);
    lensMaterial.ior = state.ior;
    lensMaterial.roughness = state.diffusion;
    lensMaterial.clearcoatRoughness = clamp(state.diffusion * 0.72, 0.03, 0.52);
    lensMaterial.color.setHex(lensColor);
    lensMaterial.attenuationColor.setHex(attenuationColor);
    lensMaterial.needsUpdate = true;

    ringMaterial.color.setHex(preset.ring.color);
    ringMaterial.metalness = preset.ring.metalness;
    ringMaterial.roughness = preset.ring.roughness;
    ringMaterial.needsUpdate = true;

    accentRingMaterial.color.setHex(preset.accentRing.color);
    accentRingMaterial.metalness = preset.accentRing.metalness;
    accentRingMaterial.roughness = preset.accentRing.roughness;
    accentRingMaterial.needsUpdate = true;

    if (state.material !== 'gel' || prefersReducedMotion) {
      resetLensVertices();
    }

    syncBenchDomState(container, state);
    if (prefersReducedMotion || !isVisible) {
      renderFrame();
    }
  }

  function applyLightPreset(lightKey) {
    const lightPreset = LIGHT_PRESETS[lightKey];
    if (!lightPreset) return;
    state.light = lightKey;

    ambientLight.color.setHex(lightPreset.ambientColor);
    ambientLight.intensity = lightPreset.ambientIntensity;

    keyLight.color.setHex(lightPreset.keyColor);
    keyLight.intensity = lightPreset.keyIntensity;
    keyLight.position.set(...lightPreset.keyPosition);

    fillLight.color.setHex(lightPreset.fillColor);
    fillLight.intensity = lightPreset.fillIntensity;
    fillLight.position.set(...lightPreset.fillPosition);

    rimLight.color.setHex(lightPreset.rimColor);
    rimLight.intensity = lightPreset.rimIntensity;
    rimLight.position.set(...lightPreset.rimPosition);

    renderer.toneMappingExposure = lightPreset.exposure;
    floorMaterial.opacity = computeFloorShadowOpacity(isDarkThemeActive());
    floorMaterial.needsUpdate = true;

    syncBenchDomState(container, state);
    if (prefersReducedMotion || !isVisible) {
      renderFrame();
    }
  }

  function selectMaterialPreset(presetKey) {
    const preset = MATERIAL_PRESETS[presetKey];
    if (!preset) return;
    state.material = presetKey;
    state.ior = preset.defaultIor;
    state.diffusion = preset.defaultDiffusion;
    applyOpticalMaterials();
  }

  window.change3DProductMaterial = selectMaterialPreset;

  const unbindControls = bindBenchControls({
    onMaterial: selectMaterialPreset,
    onLight: applyLightPreset,
    onIor: (iorVal) => {
      state.ior = iorVal;
      applyOpticalMaterials();
    },
    onDiffusion: (diffVal) => {
      state.diffusion = diffVal;
      applyOpticalMaterials();
    }
  });

  function onReducedMotionChange(event) {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      stopLoop();
      resetLensVertices();
      renderFrame();
    } else if (isVisible) {
      startLoop();
    }
  }
  reducedMotionMedia.addEventListener('change', onReducedMotionChange);

  function syncShadowTheme(event) {
    const dark =
      event && event.detail && event.detail.effective
        ? event.detail.effective === 'dark'
        : isDarkThemeActive();
    floorMaterial.opacity = computeFloorShadowOpacity(dark);
    floorMaterial.needsUpdate = true;
    if (prefersReducedMotion || !isVisible) {
      renderFrame();
    }
  }

  window.addEventListener('loupe:themechange', syncShadowTheme);

  const themeObserver = new MutationObserver(() => syncShadowTheme());
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  colorSchemeMedia.addEventListener('change', syncShadowTheme);

  // Interacción puntero y táctil
  function onMouseMove(e) {
    if (isDragging || prefersReducedMotion) return;
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = -(e.clientY / window.innerHeight) * 2 + 1;
    targetRotationY = -0.34 + normX * 0.65;
    targetRotationX = 0.24 - normY * 0.45;
  }

  function onTouchStart(e) {
    if (e.touches.length === 1) {
      isDragging = true;
      previousTouchX = e.touches[0].clientX;
      previousTouchY = e.touches[0].clientY;
    }
  }

  function onTouchMove(e) {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - previousTouchX;
    const deltaY = e.touches[0].clientY - previousTouchY;
    targetRotationY += deltaX * 0.012;
    targetRotationX = clamp(targetRotationX + deltaY * 0.012, -1.1, 1.1);
    previousTouchX = e.touches[0].clientX;
    previousTouchY = e.touches[0].clientY;

    if (prefersReducedMotion) {
      group.rotation.y = targetRotationY;
      group.rotation.x = targetRotationX;
      renderFrame();
    }
  }

  function onTouchEnd() {
    isDragging = false;
  }

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  container.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const newWidth = entry.contentRect.width;
      const newHeight = entry.contentRect.height;
      if (newWidth > 0 && newHeight > 0) {
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
        if (prefersReducedMotion) renderFrame();
      }
    }
  });
  resizeObserver.observe(container);

  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        if (prefersReducedMotion) {
          renderFrame();
        } else {
          startLoop();
        }
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 }
  );
  visibilityObserver.observe(container);

  function onLangChange() {
    syncBenchDomState(container, state);
  }
  window.addEventListener('loupe:langchange', onLangChange);

  syncBenchDomState(container, state);

  // Initial render: 1 static frame under reduced-motion, or active loop
  if (prefersReducedMotion) {
    renderFrame();
  } else {
    startLoop();
  }

  return function cleanup() {
    stopLoop();
    unbindControls();

    window.removeEventListener('mousemove', onMouseMove);
    container.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('loupe:themechange', syncShadowTheme);
    window.removeEventListener('loupe:langchange', onLangChange);

    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    themeObserver.disconnect();
    colorSchemeMedia.removeEventListener('change', syncShadowTheme);
    reducedMotionMedia.removeEventListener('change', onReducedMotionChange);

    if (keyLight.shadow && keyLight.shadow.map) {
      keyLight.shadow.map.dispose();
    }

    if (envRenderTarget) {
      envRenderTarget.dispose();
    }

    floorGeometry.dispose();
    floorMaterial.dispose();
    lensGeometry.dispose();
    lensMaterial.dispose();
    ringGeometry.dispose();
    ringMaterial.dispose();
    accentRingGeometry.dispose();
    accentRingMaterial.dispose();
    tickGeometry.dispose();
    renderer.dispose();
    renderer.forceContextLoss();

    delete window.change3DProductMaterial;
  };
}

/**
 * Inclinación 3D en perspectiva para tarjetas Bento (respeta hover:none y prefers-reduced-motion)
 */
export function initBento3DTilt() {
  if (window.matchMedia('(hover: none)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = document.querySelectorAll('.bento-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}
