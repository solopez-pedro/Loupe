/**
 * Loupe v1.0.0 — Escenario 3D Interactivo Studio Floor (Three.js WebGL)
 * Renderizado físico de materiales Liquid Glass sobre piso de estudio con
 * sombra de contacto, pausa real fuera de pantalla y en prefers-reduced-motion,
 * sincronización con loupe:themechange, descarte completo de VRAM y
 * fallback estático SVG si WebGL o el CDN no están disponibles.
 */

const THREE_CDN_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Presets de materiales alineados con la paleta óptica de Loupe v1.0.0
const MATERIAL_PRESETS = {
  glass: {
    name: 'Cristal Óptico (Liquid Glass)',
    hudMetric: '94%',
    hudSpec: 'IOR 1.52 · Óptico',
    outer: {
      color: 0xf4f6fa,
      metalness: 0.08,
      roughness: 0.08,
      transmission: 0.94,
      ior: 1.52,
      thickness: 1.6,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.95
    },
    core: {
      color: 0x2563eb,
      metalness: 0.9,
      roughness: 0.2
    }
  },
  titanium: {
    name: 'Titanio Aeroespacial Pulido',
    hudMetric: '96%',
    hudSpec: 'R 0.22 · Titanio',
    outer: {
      color: 0x8e99ad,
      metalness: 0.96,
      roughness: 0.22,
      transmission: 0,
      ior: 1.0,
      thickness: 0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      transparent: false,
      opacity: 1.0
    },
    core: {
      color: 0x141518,
      metalness: 0.95,
      roughness: 0.3
    }
  },
  ceramic: {
    name: 'Cerámica Alabastro',
    hudMetric: '98%',
    hudSpec: 'R 0.06 · Cerámica',
    outer: {
      color: 0xf4f6fa,
      metalness: 0.05,
      roughness: 0.06,
      transmission: 0,
      ior: 1.0,
      thickness: 0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: false,
      opacity: 1.0
    },
    core: {
      color: 0x2563eb,
      metalness: 0.8,
      roughness: 0.15
    }
  }
};

function isDarkThemeActive() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'dark') return true;
  if (explicit === 'light') return false;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function updateMaterialUI(presetKey, preset) {
  document.querySelectorAll('[data-3d-material]').forEach((btn) => {
    const isSelected = btn.getAttribute('data-3d-material') === presetKey;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  const captionEl = document.getElementById('stage-material-name');
  if (captionEl) captionEl.textContent = preset.name;

  const hudMetricEl = document.getElementById('studio-hud-metric');
  if (hudMetricEl) hudMetricEl.textContent = preset.hudMetric;

  const hudSpecEl = document.getElementById('studio-hud-spec');
  if (hudSpecEl) hudSpecEl.textContent = preset.hudSpec;
}

function renderStaticFallback(container, initialPresetKey = 'glass') {
  container.classList.add('fallback-static');
  container.setAttribute('data-material', initialPresetKey);
  container.innerHTML = `
    <div class="stage-fallback-content">
      <svg class="stage-fallback-prism" viewBox="0 0 240 240" width="196" height="196" fill="none" aria-hidden="true">
        <ellipse cx="120" cy="204" rx="70" ry="14" class="stage-prism-shadow"></ellipse>
        <polygon points="120,26 198,74 198,154 120,194 42,154 42,74" class="stage-prism-shell"></polygon>
        <polygon points="120,26 198,74 120,114 42,74" class="stage-prism-top"></polygon>
        <polygon points="120,114 198,74 198,154 120,194" class="stage-prism-right"></polygon>
        <polygon points="120,66 154,88 154,132 120,152 86,132 86,88" class="stage-prism-core"></polygon>
      </svg>
      <span class="stage-fallback-label">Vista óptica estática</span>
    </div>
  `;

  const materialButtons = Array.from(document.querySelectorAll('[data-3d-material]'));
  const applyFallbackMaterial = (presetKey) => {
    const preset = MATERIAL_PRESETS[presetKey];
    if (!preset) return;
    container.setAttribute('data-material', presetKey);
    updateMaterialUI(presetKey, preset);
  };

  window.change3DProductMaterial = applyFallbackMaterial;

  const handlers = materialButtons.map((btn) => {
    const onClick = () => {
      const mat = btn.getAttribute('data-3d-material');
      applyFallbackMaterial(mat);
    };
    btn.addEventListener('click', onClick);
    return { btn, onClick };
  });

  return function cleanupFallback() {
    handlers.forEach(({ btn, onClick }) => btn.removeEventListener('click', onClick));
    delete window.change3DProductMaterial;
  };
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
      activeCleanup = renderStaticFallback(container, 'glass');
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
    return renderStaticFallback(container, 'glass');
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.45, 5.1);
  camera.lookAt(0, -0.1, 0);

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'hero-3d-canvas';

  container.classList.remove('fallback-static');
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Iluminación de estudio coherente (fuente de luz única arriba-izquierda)
  const ambientLight = new THREE.AmbientLight(0xf4f6fa, 0.85);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
  keyLight.position.set(-3.2, 5.4, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -2.8;
  keyLight.shadow.camera.right = 2.8;
  keyLight.shadow.camera.top = 2.8;
  keyLight.shadow.camera.bottom = -2.8;
  keyLight.shadow.radius = 5;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbe2ee, 1.35);
  fillLight.position.set(4, -1.5, 2.5);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0x2563eb, 2.8, 12);
  rimLight.position.set(0.8, 3.2, -3.2);
  scene.add(rimLight);

  // Piso de estudio invisible con ShadowMaterial (sombra de contacto real)
  const floorGeometry = new THREE.PlaneGeometry(12, 12);
  const floorMaterial = new THREE.ShadowMaterial({
    opacity: isDarkThemeActive() ? 0.36 : 0.18
  });
  const studioFloor = new THREE.Mesh(floorGeometry, floorMaterial);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -1.48;
  studioFloor.receiveShadow = true;
  scene.add(studioFloor);

  // Geometría y material físico (paleta Loupe v1.0.0)
  const group = new THREE.Group();
  group.position.y = 0.08;
  scene.add(group);

  const coreGeometry = new THREE.IcosahedronGeometry(0.85, 1);
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    metalness: 0.85,
    roughness: 0.22
  });
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  coreMesh.castShadow = true;
  group.add(coreMesh);

  const outerGeometry = new THREE.TorusKnotGeometry(1.05, 0.32, 128, 32);
  const outerMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf4f6fa,
    metalness: 0.08,
    roughness: 0.08,
    transmission: 0.94,
    ior: 1.52,
    thickness: 1.6,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.95
  });
  const outerMesh = new THREE.Mesh(outerGeometry, outerMaterial);
  outerMesh.castShadow = true;
  group.add(outerMesh);

  // Control real de bucle (0 FPS en reposo fuera de pantalla o con prefers-reduced-motion)
  const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionMedia.matches;
  let isVisible = true;
  let animationFrameId = null;

  let targetRotationX = 0;
  let targetRotationY = 0;
  let isDragging = false;
  let previousTouchX = 0;
  let previousTouchY = 0;

  function renderFrame() {
    renderer.render(scene, camera);
  }

  function stopLoop() {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function animate() {
    animationFrameId = null;
    if (!isVisible || prefersReducedMotion) return;

    if (!isDragging) {
      group.rotation.y += 0.005;
      group.rotation.x += 0.0025;
      coreMesh.rotation.y -= 0.008;
    }

    group.rotation.y += (targetRotationY - group.rotation.y) * 0.06;
    group.rotation.x += (targetRotationX - group.rotation.x) * 0.06;

    renderFrame();
    animationFrameId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (prefersReducedMotion || !isVisible || animationFrameId !== null) return;
    animationFrameId = requestAnimationFrame(animate);
  }

  function onReducedMotionChange(event) {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      stopLoop();
      renderFrame();
    } else if (isVisible) {
      startLoop();
    }
  }
  reducedMotionMedia.addEventListener('change', onReducedMotionChange);

  // Sincronización de sombra de contacto con loupe:themechange y sistema
  function syncShadowTheme(event) {
    const dark =
      event && event.detail && event.detail.effective
        ? event.detail.effective === 'dark'
        : isDarkThemeActive();
    floorMaterial.opacity = dark ? 0.36 : 0.18;
    floorMaterial.needsUpdate = true;
    if (prefersReducedMotion) renderFrame();
  }

  window.addEventListener('loupe:themechange', syncShadowTheme);

  const themeObserver = new MutationObserver(() => syncShadowTheme());
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  colorSchemeMedia.addEventListener('change', syncShadowTheme);

  // Cambio de material en tiempo real (configurador e indicadores HUD)
  window.change3DProductMaterial = function change3DProductMaterial(presetKey) {
    const preset = MATERIAL_PRESETS[presetKey];
    if (!preset) return;

    const { color: outerColor, ...outerProps } = preset.outer;
    Object.assign(outerMesh.material, outerProps);
    if (outerMesh.material.color && typeof outerMesh.material.color.setHex === 'function') {
      outerMesh.material.color.setHex(outerColor);
    } else {
      outerMesh.material.color = new THREE.Color(outerColor);
    }
    outerMesh.material.needsUpdate = true;

    const { color: coreColor, ...coreProps } = preset.core;
    Object.assign(coreMesh.material, coreProps);
    if (coreMesh.material.color && typeof coreMesh.material.color.setHex === 'function') {
      coreMesh.material.color.setHex(coreColor);
    } else {
      coreMesh.material.color = new THREE.Color(coreColor);
    }
    coreMesh.material.needsUpdate = true;

    updateMaterialUI(presetKey, preset);
    if (prefersReducedMotion || !isVisible) {
      renderFrame();
    }
  };

  // Interacción puntero y táctil (listeners nombrados para limpieza exacta)
  function onMouseMove(e) {
    if (isDragging || prefersReducedMotion) return;
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = -(e.clientY / window.innerHeight) * 2 + 1;
    targetRotationY = normX * 0.9;
    targetRotationX = -normY * 0.7;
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
    targetRotationX += deltaY * 0.012;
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

  // Adaptación al tamaño del contenedor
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

  // Pausa real fuera de pantalla (cancelAnimationFrame + reinicio al entrar)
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

  // Enlazar botones del configurador
  const materialButtons = Array.from(document.querySelectorAll('[data-3d-material]'));
  const materialHandlers = materialButtons.map((btn) => {
    const onClick = () => {
      const mat = btn.getAttribute('data-3d-material');
      if (typeof window.change3DProductMaterial === 'function') {
        window.change3DProductMaterial(mat);
      }
    };
    btn.addEventListener('click', onClick);
    return { btn, onClick };
  });

  // Render inicial: 1 cuadro estático en reduced-motion, o bucle activo si es visible
  if (prefersReducedMotion) {
    renderFrame();
  } else {
    startLoop();
  }

  return function cleanup() {
    stopLoop();

    window.removeEventListener('mousemove', onMouseMove);
    container.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('loupe:themechange', syncShadowTheme);

    materialHandlers.forEach(({ btn, onClick }) => {
      btn.removeEventListener('click', onClick);
    });

    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    themeObserver.disconnect();
    colorSchemeMedia.removeEventListener('change', syncShadowTheme);
    reducedMotionMedia.removeEventListener('change', onReducedMotionChange);

    if (keyLight.shadow && keyLight.shadow.map) {
      keyLight.shadow.map.dispose();
    }

    floorGeometry.dispose();
    floorMaterial.dispose();
    coreGeometry.dispose();
    coreMaterial.dispose();
    outerGeometry.dispose();
    outerMaterial.dispose();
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
