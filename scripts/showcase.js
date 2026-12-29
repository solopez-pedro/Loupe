/**
 * Loupe v1.1.0 — Laboratorio Interactivo Industrial Ice-Glass & Liquid Lens
 * Inicializa la cabecera única compartida (scripts/loupe-chrome.js), el
 * inspector óptico Modo Lupa (scripts/loupe-overlay.js), el motor Liquid Lens
 * a 60 fps (scripts/liquid-lens.js) y los 7 laboratorios interactivos sin
 * controles inertes.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { initLoupeOverlay } from './loupe-overlay.js';
import { runLoupeDomAudit } from './loupe-auditor.js';
import { compositeOver, contrastRatio, parseCssColor } from './lib/wcag-contrast.js';
import {
  SPRING_PRESETS,
  isReducedMotionPreferred,
  createSlidingLens,
  createMorphingMenu,
  createDynamicPill
} from './liquid-lens.js';

async function copyTextWithFallback(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Cabecera Única Compartida, Tema, Lectura e Inspector Modo Lupa
  // ==========================================================================
  let slidingLensCtrl = null;

  initLoupeChrome({
    onThemeChange: () => requestAnimationFrame(updateWcagReadouts),
    onFontChange: () => requestAnimationFrame(() => slidingLensCtrl?.syncLayout?.())
  });

  const loupeOverlay = initLoupeOverlay();

  function refreshLoupeIfActive() {
    if (loupeOverlay && loupeOverlay.isActive()) {
      requestAnimationFrame(() => loupeOverlay.refresh());
    }
  }

  // ==========================================================================
  // 1B. Lab 1 (Insignia v1.1.0) · Liquid Lens & Morphing UI (60 fps Compositor)
  // ==========================================================================
  const backdropTrack = document.getElementById('liquid-backdrop-track');
  const backdropToggleBtn = document.getElementById('btn-toggle-backdrop');
  const liquidActiveChip = document.getElementById('liquid-active-chip');
  const liquidReadoutEyebrow = document.getElementById('liquid-readout-eyebrow');
  const liquidReadoutCopy = document.getElementById('liquid-readout-copy');
  const liquidDockEl = document.getElementById('liquid-lens-dock');
  const liquidThumbEl = document.getElementById('liquid-lens-thumb');
  const liquidMorphTrigger = document.getElementById('liquid-morph-trigger');
  const liquidMorphMenu = document.getElementById('liquid-morph-menu');
  const liquidPillEl = document.getElementById('liquid-dynamic-pill');
  const springPresetButtons = document.querySelectorAll('[data-spring-preset]');
  const paramStiffnessEl = document.getElementById('param-stiffness');
  const paramDampingEl = document.getElementById('param-damping');
  const paramIorEl = document.getElementById('param-ior');
  const paramStretchEl = document.getElementById('param-stretch');
  const copySpringBtn = document.getElementById('btn-copy-spring');

  const LENS_TAB_DETAILS = {
    Resumen: {
      eyebrow: 'Espécimen A · Lente deslizante con física de resorte',
      copy: 'Haz clic, arrastra sobre la cápsula o usa las flechas del teclado para deslizar el lente con compresión acotada (scaleX <= 1.08) y bisel prismático solo en el foco activo.'
    },
    Capas: {
      eyebrow: 'Presupuesto de desenfoque GPU (blur-budget <= 10)',
      copy: 'El cristal esmerilado se reserva exclusivamente a la cápsula, el lente activo y el menú flotante; las tarjetas estáticas emplean superficies sólidas para sostener 60 fps.'
    },
    Óptica: {
      eyebrow: 'Refracción progresiva + borde especular arriba-izquierda',
      copy: 'El lente combina backdrop-filter (--lens-blur), filtro SVG progresivo de desplazamiento y realce especular direccional manteniendo contraste WCAG 2.2 AA en claro y oscuro.'
    },
    Ajustes: {
      eyebrow: 'Degradación inmediata ante prefers-reduced-motion',
      copy: 'Bajo el perfil Sin Movimiento o preferencia del sistema, el bucle rAF se cancela al instante y toda transición pasa a cambio inmediato sin deformación ni desplazamiento.'
    }
  };

  let activeSpringKey = isReducedMotionPreferred() ? 'reduced' : 'snappy';
  let backdropPaused = isReducedMotionPreferred();

  function renderBackdropState() {
    if (backdropTrack) {
      backdropTrack.classList.toggle('is-paused', backdropPaused);
    }
    if (backdropToggleBtn) {
      backdropToggleBtn.setAttribute('aria-pressed', String(backdropPaused));
      backdropToggleBtn.textContent = backdropPaused ? 'Mover fondo' : 'Pausar fondo';
    }
  }

  if (backdropToggleBtn) {
    backdropToggleBtn.addEventListener('click', () => {
      backdropPaused = !backdropPaused;
      renderBackdropState();
    });
  }
  renderBackdropState();

  const dynamicPillCtrl = createDynamicPill({
    element: liquidPillEl,
    preset: activeSpringKey,
    defaultDuration: 3000
  });

  slidingLensCtrl = createSlidingLens({
    container: liquidDockEl,
    itemSelector: '.liquid-dock-tab',
    lensElement: liquidThumbEl,
    activeAttr: 'aria-selected',
    preset: activeSpringKey,
    enableDrag: true,
    onChange: ({ value }) => {
      const label = value || 'Resumen';
      const detail = LENS_TAB_DETAILS[label] || LENS_TAB_DETAILS.Resumen;
      if (liquidActiveChip) liquidActiveChip.textContent = `VISTA · ${label.toUpperCase()}`;
      if (liquidReadoutEyebrow) liquidReadoutEyebrow.textContent = detail.eyebrow;
      if (liquidReadoutCopy) liquidReadoutCopy.textContent = detail.copy;
      dynamicPillCtrl.show(`Vista activa · ${label}`);
      refreshLoupeIfActive();
    }
  });

  const morphingMenuCtrl = createMorphingMenu({
    trigger: liquidMorphTrigger,
    menu: liquidMorphMenu,
    itemSelector: '.liquid-morph-item',
    preset: activeSpringKey,
    onOpen: () => {
      refreshLoupeIfActive();
    },
    onClose: () => {
      refreshLoupeIfActive();
    },
    onSelect: async ({ value }) => {
      if (value === 'Exportar tokens') {
        const snippet = [
          ':root {',
          '  --spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1);',
          '  --spring-fluid: cubic-bezier(0.16, 1, 0.3, 1);',
          '  --lens-blur: blur(20px) saturate(175%);',
          '  --lens-surface: rgba(248, 251, 255, 0.64);',
          '}'
        ].join('\n');
        await copyTextWithFallback(snippet);
        dynamicPillCtrl.show('Acción aplicada · Tokens CSS copiados');
      } else if (value === 'Modo Lupa') {
        const toggleBtn = document.querySelector('[data-loupe-toggle]');
        if (toggleBtn) toggleBtn.click();
        const isOn = loupeOverlay && loupeOverlay.isActive();
        dynamicPillCtrl.show(isOn ? 'Acción aplicada · Modo Lupa activo' : 'Acción aplicada · Modo Lupa cerrado');
      } else if (value === 'Esquema de color') {
        const isDark =
          document.documentElement.getAttribute('data-theme') === 'dark' ||
          (!document.documentElement.getAttribute('data-theme') &&
            window.matchMedia &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);
        const nextTheme = isDark ? 'light' : 'dark';
        const themeBtn = document.querySelector(`[data-set-theme="${nextTheme}"]`);
        if (themeBtn) {
          themeBtn.click();
        } else {
          document.documentElement.setAttribute('data-theme', nextTheme);
          requestAnimationFrame(updateWcagReadouts);
        }
        dynamicPillCtrl.show(`Acción aplicada · Esquema ${nextTheme === 'dark' ? 'Cámara Oscura' : 'Óptica Glacial'}`);
      } else if (value === 'Copiar receta') {
        const recipe =
          "import { createSlidingLens, createMorphingMenu, createDynamicPill } from './scripts/liquid-lens.js';";
        await copyTextWithFallback(recipe);
        dynamicPillCtrl.show('Acción aplicada · Receta Liquid Lens copiada');
      } else {
        dynamicPillCtrl.show(`Acción aplicada · ${value}`);
      }
    }
  });

  function applySpringPreset(presetKey, { announce = false } = {}) {
    const presetObj = SPRING_PRESETS[presetKey] || SPRING_PRESETS.snappy;
    activeSpringKey = presetObj.id;

    slidingLensCtrl.setPreset(activeSpringKey);
    morphingMenuCtrl.setPreset(activeSpringKey);
    dynamicPillCtrl.setPreset(activeSpringKey);

    springPresetButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-spring-preset') === activeSpringKey;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (paramStiffnessEl) paramStiffnessEl.textContent = String(presetObj.stiffness);
    if (paramDampingEl) paramDampingEl.textContent = String(presetObj.damping);
    if (paramIorEl) paramIorEl.textContent = presetObj.ior.toFixed(2);
    if (paramStretchEl) paramStretchEl.textContent = `${presetObj.maxStretch.toFixed(2)}x`;

    if (announce) {
      if (activeSpringKey === 'reduced' && !backdropPaused) {
        backdropPaused = true;
        renderBackdropState();
      }
      dynamicPillCtrl.show(`Física activa · ${presetObj.label}`);
    }
  }

  springPresetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-spring-preset') || 'snappy';
      applySpringPreset(key, { announce: true });
    });
  });

  if (copySpringBtn) {
    copySpringBtn.addEventListener('click', async () => {
      const presetObj = SPRING_PRESETS[activeSpringKey] || SPRING_PRESETS.snappy;
      const payload = JSON.stringify(presetObj, null, 2);
      const copied = await copyTextWithFallback(payload);
      dynamicPillCtrl.show(
        copied
          ? `Parámetros copiados · ${presetObj.label}`
          : `Perfil activo · stiffness ${presetObj.stiffness}, damping ${presetObj.damping}`
      );
    });
  }

  applySpringPreset(activeSpringKey, { announce: false });

  window.addEventListener(
    'pagehide',
    () => {
      slidingLensCtrl?.destroy?.();
      morphingMenuCtrl?.destroy?.();
      dynamicPillCtrl?.destroy?.();
    },
    { once: true }
  );

  // ==========================================================================
  // 2. Lab 2 · Inspector de 4 Capas de Vidrio Físico (Industrial Ice-Glass)
  // ==========================================================================
  const glassSpecimen = document.getElementById('glass-specimen');
  const glassLayerCount = document.getElementById('glass-layer-count');
  const glassCssReadout = document.getElementById('glass-css-readout');
  const layerButtons = document.querySelectorAll('[data-glass-layer]');
  const glassVariantButtons = document.querySelectorAll('[data-glass-variant]');

  const glassState = {
    blur: true,
    specular: true,
    refraction: true,
    elevation: true,
    variant: 'neutral'
  };

  function renderGlassLab() {
    if (!glassSpecimen) return;
    const isFlat = glassState.variant === 'flat';
    const isIce = glassState.variant === 'ice';

    glassSpecimen.classList.toggle('is-flat-antipattern', isFlat);
    glassSpecimen.classList.toggle('is-ice', isIce);
    glassSpecimen.classList.toggle('has-blur', !isFlat && glassState.blur);
    glassSpecimen.classList.toggle('has-specular', !isFlat && glassState.specular);
    glassSpecimen.classList.toggle('has-refraction', !isFlat && !isIce && glassState.refraction);

    const shadows = [];
    if (!isFlat && glassState.specular) shadows.push('var(--specular-rim)');
    if (!isFlat && glassState.elevation) shadows.push('var(--shadow-convex)');
    glassSpecimen.style.boxShadow = shadows.length ? shadows.join(', ') : 'none';

    layerButtons.forEach((btn) => {
      const key = btn.getAttribute('data-glass-layer');
      const pressed = !isFlat && Boolean(glassState[key]);
      btn.setAttribute('aria-pressed', String(pressed));
      btn.disabled = isFlat;
      const stateEl = btn.querySelector('.layer-toggle-state');
      if (stateEl) stateEl.textContent = pressed ? 'ACTIVA' : 'INACTIVA';
    });

    const activeCount = isFlat
      ? 0
      : [glassState.blur, glassState.specular, glassState.refraction, glassState.elevation].filter(Boolean).length;

    if (glassLayerCount) {
      glassLayerCount.textContent = isFlat
        ? 'Antipatrón plano (0/4 capas)'
        : `${activeCount}/4 capas físicas activas`;
    }

    if (glassCssReadout) {
      if (isFlat) {
        glassCssReadout.textContent =
          '/* Antipatrón: solo transparencia sin física óptica */\n' +
          'background: rgba(255, 255, 255, 0.45);\n' +
          'backdrop-filter: none;\n' +
          'border: none;\n' +
          'box-shadow: none;';
      } else {
        const lines = [
          isIce ? 'background: var(--bg-surface-ice);' : 'background-color: var(--bg-surface);',
          glassState.blur ? 'backdrop-filter: var(--glass-blur);' : '/* Capa 1 desactivada: sin desenfoque */',
          glassState.specular ? 'border: 1px solid var(--border-hairline);' : '/* Capa 2 desactivada: sin borde especular */',
          glassState.refraction && !isIce
            ? 'background-image: linear-gradient(145deg, var(--bg-surface-elevated) 0%, transparent 64%);'
            : (isIce ? '/* Velo glacial Industrial Ice-Glass activo */' : '/* Capa 3 desactivada: sin refracción */'),
          shadows.length ? `box-shadow: ${shadows.join(', ')};` : 'box-shadow: none;'
        ];
        glassCssReadout.textContent = lines.join('\n');
      }
    }
  }

  layerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-glass-layer');
      glassState[key] = !glassState[key];
      renderGlassLab();
    });
  });

  glassVariantButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      glassState.variant = btn.getAttribute('data-glass-variant');
      glassVariantButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGlassLab();
    });
  });

  renderGlassLab();

  // ==========================================================================
  // 3. Lab 3 · Fuente de Luz Única y Auditor en Vivo de Halos Neón
  // ==========================================================================
  const lightingTile = document.getElementById('lighting-tile');
  const lightingTitle = document.getElementById('lighting-tile-title');
  const lightingNote = document.getElementById('lighting-tile-note');
  const lightingAuditBadge = document.getElementById('lighting-audit-badge');
  const lightingAuditDetail = document.getElementById('lighting-audit-detail');
  const lightingButtons = document.querySelectorAll('[data-light-mode]');

  const LIGHT_MODES = {
    convex: {
      className: 'lighting-tile mode-convex',
      title: 'Superficie Convexa Elevada',
      note: 'Realce especular arriba-izquierda (inset 0 1px 0) y sombra proyectada multicapa abajo-derecha.',
      testShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 4px 12px rgba(20, 21, 24, 0.06), 0 18px 40px rgba(20, 21, 24, 0.10)'
    },
    concave: {
      className: 'lighting-tile mode-concave',
      title: 'Cavidad Cóncava / Riel',
      note: 'Sombra interior arriba-izquierda (inset 1px 2px 4px) y destello sutil de borde abajo-derecha.',
      testShadow: 'inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85)'
    },
    glow: {
      className: 'lighting-tile mode-glow-bad',
      title: 'Halo Neón Imposible (Prohibido)',
      note: 'Halo saturado sin desplazamiento direccional (0 0 32px rgba(99, 102, 241, 0.55)): contradice la física de luz.',
      testShadow: '0 0 32px rgba(99, 102, 241, 0.55)'
    }
  };

  function renderLightingMode(modeKey) {
    const cfg = LIGHT_MODES[modeKey] || LIGHT_MODES.convex;
    if (lightingTile) lightingTile.className = cfg.className;
    if (lightingTitle) lightingTitle.textContent = cfg.title;
    if (lightingNote) lightingNote.textContent = cfg.note;

    // Ejecuta el auditor real de Loupe sobre un nodo aislado con esa sombra
    const sandbox = document.createElement('div');
    sandbox.style.position = 'absolute';
    sandbox.style.left = '-9999px';
    sandbox.style.pointerEvents = 'none';
    const probe = document.createElement('article');
    probe.className = 'card';
    probe.style.boxShadow = cfg.testShadow;
    probe.textContent = cfg.title;
    sandbox.appendChild(probe);
    document.body.appendChild(sandbox);
    const result = runLoupeDomAudit(sandbox);
    sandbox.remove();

    if (lightingAuditBadge && lightingAuditDetail) {
      if (result.passed && result.totalIssues === 0) {
        lightingAuditBadge.className = 'badge-success';
        lightingAuditBadge.textContent = 'APROBADO · 0 INCIDENCIAS';
        lightingAuditDetail.textContent =
          'scripts/loupe-auditor.js valida esta sombra física direccional sin falsos positivos.';
      } else {
        lightingAuditBadge.className = 'badge-reject';
        lightingAuditBadge.textContent = `CRITICAL_REJECT · ${result.totalIssues} INCIDENCIA`;
        lightingAuditDetail.textContent = result.issues[0].reason;
      }
    }
  }

  lightingButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-light-mode');
      lightingButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderLightingMode(mode);
    });
  });

  renderLightingMode('convex');

  // ==========================================================================
  // 4. Lab 4 · Calculadora Interactiva de Radios Concéntricos
  // ==========================================================================
  const outerSlider = document.getElementById('slider-outer-radius');
  const padSlider = document.getElementById('slider-card-padding');
  const outerVal = document.getElementById('val-outer-radius');
  const padVal = document.getElementById('val-card-padding');
  const innerFormula = document.getElementById('concentric-formula-output');
  const outerBox = document.getElementById('concentric-outer-box');
  const innerBox = document.getElementById('concentric-inner-box');
  const concentricModeButtons = document.querySelectorAll('[data-concentric-mode]');
  const resetConcentricBtn = document.getElementById('btn-reset-concentric');

  let concentricMode = 'exact';

  function renderConcentricLab() {
    if (!outerSlider || !padSlider || !outerBox || !innerBox) return;
    const rOuter = Number(outerSlider.value);
    const padding = Number(padSlider.value);
    const rInnerExact = Math.max(4, rOuter - padding);
    const rInnerApplied = concentricMode === 'exact' ? rInnerExact : rOuter;

    if (outerVal) outerVal.textContent = `${rOuter}px`;
    if (padVal) padVal.textContent = `${padding}px`;

    outerBox.style.borderRadius = `${rOuter}px`;
    outerBox.style.padding = `${padding}px`;
    innerBox.style.borderRadius = `${rInnerApplied}px`;

    if (innerFormula) {
      innerFormula.textContent = concentricMode === 'exact'
        ? `R_interno = max(4px, ${rOuter}px − ${padding}px) = ${rInnerExact}px`
        : `Defecto (radios iguales): R_externo = ${rOuter}px y R_interno = ${rOuter}px (pellizco en esquinas)`;
    }

    refreshLoupeIfActive();
  }

  if (outerSlider) outerSlider.addEventListener('input', renderConcentricLab);
  if (padSlider) padSlider.addEventListener('input', renderConcentricLab);

  concentricModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      concentricMode = btn.getAttribute('data-concentric-mode');
      concentricModeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderConcentricLab();
    });
  });

  if (resetConcentricBtn && outerSlider && padSlider) {
    resetConcentricBtn.addEventListener('click', () => {
      outerSlider.value = '28';
      padSlider.value = '10';
      concentricMode = 'exact';
      concentricModeButtons.forEach((b) => {
        const active = b.getAttribute('data-concentric-mode') === 'exact';
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderConcentricLab();
    });
  }

  renderConcentricLab();

  // ==========================================================================
  // 5. Lab 5 · Centrado Óptico de Íconos Asimétricos (Cero Controles Inertes)
  // ==========================================================================
  const opticalRow = document.getElementById('optical-icons-row');
  const opticalModeButtons = document.querySelectorAll('[data-optical-mode]');
  const opticalGlyphButtons = document.querySelectorAll('.optical-circle-btn[data-optical-glyph]');
  const opticalActiveReadout = document.getElementById('optical-active-readout');
  const guidesToggleBtn = document.getElementById('btn-toggle-guides');

  const OPTICAL_GLYPHS = {
    play: {
      optical:
        'Reproducir · Modo óptico activo (translateX(+1.5px)): el triángulo concentra su masa visual en el borde izquierdo; desplazarlo +1.5px alinea su centroide óptico con el círculo.',
      geometric:
        'Reproducir · Modo matemático (translate(0px, 0px)): centrado solo por caja delimitadora; la punta derecha deja vacío visual y el ícono parece desplazado a la izquierda.'
    },
    'arrow-ne': {
      optical:
        'Flecha NE · Modo óptico activo (translate(+0.5px, -0.5px)): la punta diagonal concentra peso visual arriba-derecha; compensar +0.5px / -0.5px equilibra la diagonal dentro del círculo.',
      geometric:
        'Flecha NE · Modo matemático (translate(0px, 0px)): sin desplazamiento diagonal, la punta parece retraída hacia el cuadrante inferior-izquierdo.'
    },
    'chevron-left': {
      optical:
        'Chevron Izq. · Modo óptico activo (translateX(-1px)): los extremos abiertos desplazan la masa visual hacia la derecha; moverlo -1px centra el vértice perceptivamente.',
      geometric:
        'Chevron Izq. · Modo matemático (translate(0px, 0px)): sin corrección horizontal, las dos ramas abiertas hacen que el chevron parezca corrido hacia la derecha.'
    },
    'chevron-right': {
      optical:
        'Chevron Der. · Modo óptico activo (translateX(+1px)): los extremos abiertos desplazan la masa visual hacia la izquierda; compensar +1px equilibra el vértice en el botón.',
      geometric:
        'Chevron Der. · Modo matemático (translate(0px, 0px)): sin corrección horizontal, la apertura izquierda hace que el vértice parezca retraído hacia la izquierda.'
    }
  };

  let opticalMode = 'optical';
  let activeGlyphKey = 'play';

  const opticalOffsetEls = document.querySelectorAll('.optical-icon-offset');
  opticalOffsetEls.forEach((el) => {
    el.dataset.opticalText = el.textContent.trim();
  });

  function renderOpticalReadout() {
    if (!opticalActiveReadout) return;
    const glyphData = OPTICAL_GLYPHS[activeGlyphKey] || OPTICAL_GLYPHS.play;
    opticalActiveReadout.textContent = opticalMode === 'geometric'
      ? glyphData.geometric
      : glyphData.optical;
  }

  opticalGlyphButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGlyphKey = btn.getAttribute('data-optical-glyph') || 'play';
      opticalGlyphButtons.forEach((b) => {
        const isSelected = b === btn;
        b.setAttribute('aria-pressed', String(isSelected));
        const card = b.closest('.optical-icon-card');
        if (card) card.classList.toggle('is-selected', isSelected);
      });
      renderOpticalReadout();
    });
  });

  opticalModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      opticalMode = btn.getAttribute('data-optical-mode') || 'optical';
      const isGeometric = opticalMode === 'geometric';
      opticalModeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (opticalRow) {
        opticalRow.classList.toggle('is-geometric', isGeometric);
      }
      opticalOffsetEls.forEach((el) => {
        el.textContent = isGeometric ? 'translate(0px, 0px)' : (el.dataset.opticalText || '');
      });
      renderOpticalReadout();
    });
  });

  if (guidesToggleBtn && opticalRow) {
    guidesToggleBtn.addEventListener('click', () => {
      const pressed = guidesToggleBtn.getAttribute('aria-pressed') === 'true';
      const next = !pressed;
      guidesToggleBtn.setAttribute('aria-pressed', String(next));
      guidesToggleBtn.textContent = next ? 'Ocultar retícula óptica' : 'Mostrar retícula óptica';
      opticalRow.classList.toggle('show-guides', next);
    });
  }

  renderOpticalReadout();

  // ==========================================================================
  // 6. Lab 6 · Medidor Matemático de Contraste WCAG 2.2 AA en Vivo
  //    (Motor compartido con scripts/audit-wcag.js vía scripts/lib/wcag-contrast.js)
  // ==========================================================================
  function updateWcagReadouts() {
    const grid = document.getElementById('wcag-live-grid');
    if (!grid) return;

    const styles = getComputedStyle(document.documentElement);
    const baseBg = parseCssColor(styles.getPropertyValue('--bg-main')) || { r: 244, g: 246, b: 250, a: 1 };

    const pairs = [
      { id: 'wcag-obsidian', fgVar: '--control-active-text', bgVar: '--control-active-bg', threshold: 4.5 },
      { id: 'wcag-primary', fgVar: '--text-primary', bgVar: '--bg-surface-elevated', threshold: 4.5 },
      { id: 'wcag-secondary', fgVar: '--text-secondary', bgVar: '--bg-surface-elevated', threshold: 4.5 },
      { id: 'wcag-tertiary', fgVar: '--text-tertiary', bgVar: '--bg-surface-elevated', threshold: 4.5 },
      { id: 'wcag-accent', fgVar: '--accent-text', bgVar: '--accent', threshold: 4.5 },
      { id: 'wcag-link', fgVar: '--accent', bgVar: '--bg-surface-elevated', threshold: 4.5 }
    ];

    pairs.forEach((pair) => {
      const card = document.getElementById(pair.id);
      if (!card) return;
      const rawFg = parseCssColor(styles.getPropertyValue(pair.fgVar));
      const rawBg = parseCssColor(styles.getPropertyValue(pair.bgVar));
      if (!rawFg || !rawBg) return;

      const effectiveBg = rawBg.a < 1 ? compositeOver(rawBg, baseBg) : rawBg;
      const effectiveFg = rawFg.a < 1 ? compositeOver(rawFg, effectiveBg) : rawFg;
      const ratio = contrastRatio(effectiveFg, effectiveBg);

      const ratioEl = card.querySelector('.wcag-ratio');
      const levelEl = card.querySelector('.wcag-level');
      if (ratioEl) ratioEl.textContent = `${ratio.toFixed(2)}:1`;
      if (levelEl) {
        const level = ratio >= 7 ? 'AAA' : (ratio >= pair.threshold ? 'AA' : 'REVISAR');
        levelEl.textContent = level;
        levelEl.className = ratio >= pair.threshold ? 'badge-success wcag-level' : 'badge-reject wcag-level';
      }
    });
  }

  updateWcagReadouts();

  // ==========================================================================
  // 7. Lab 7 · Vidrio Espacial y Micro-Telemetría Nativa
  // ==========================================================================
  const telemetrySurface = document.getElementById('telemetry-specimen-surface');
  const scrimToggleBtn = document.getElementById('scrim-toggle-btn');
  const scrimStatusBadge = document.getElementById('scrim-status-badge');
  const arcSlider = document.getElementById('telemetry-arc-slider');
  const arcOutput = document.getElementById('telemetry-arc-output');
  const arcNode = document.getElementById('trajectory-glass-node');
  const arcSvg = document.getElementById('trajectory-arc-svg');
  const cycleMetricVal = document.getElementById('telemetry-cycle-value');
  const energyMetricVal = document.getElementById('telemetry-energy-value');
  const progressFill = document.getElementById('telemetry-progress-fill');
  const progressPctLabel = document.getElementById('telemetry-progress-pct');

  const spectrumSlider = document.getElementById('telemetry-spectrum-slider');
  const spectrumOutput = document.getElementById('telemetry-spectrum-output');
  const spectrumThumb = document.getElementById('spectrum-glass-thumb');
  const spectrumMetricVal = document.getElementById('telemetry-spectrum-value');
  const spectrumStateLabel = document.getElementById('telemetry-spectrum-state');

  const dockLayoutButtons = document.querySelectorAll('[data-dock-archetype]');
  const dockContainer = document.getElementById('telemetry-dock-demo');
  const dockItemButtons = document.querySelectorAll('.dock-item-btn');
  const dockFabBtn = document.getElementById('telemetry-dock-fab');
  const dockFeedback = document.getElementById('telemetry-dock-feedback');

  function updateTrajectoryArc(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const t = clamped / 100;
    // Curva cuadrática Bézier: P0(20, 82), P1(140, -14), P2(260, 82)
    const p0x = 20;
    const p0y = 82;
    const p1x = 140;
    const p1y = -14;
    const p2x = 260;
    const p2y = 82;

    const mt = 1 - t;
    const cx = mt * mt * p0x + 2 * mt * t * p1x + t * t * p2x;
    const cy = mt * mt * p0y + 2 * mt * t * p1y + t * t * p2y;

    if (arcNode) {
      arcNode.setAttribute('cx', cx.toFixed(1));
      arcNode.setAttribute('cy', cy.toFixed(1));
    }
    if (arcSvg) {
      arcSvg.setAttribute('aria-label', `Arco de trayectoria de ciclo al ${clamped}%`);
    }
    if (arcOutput) arcOutput.textContent = `${clamped}%`;
    if (cycleMetricVal) cycleMetricVal.textContent = (18 + t * 10.5).toFixed(1);
    if (energyMetricVal) energyMetricVal.textContent = (0.85 + t * 2.4).toFixed(2);
    if (progressFill) progressFill.style.setProperty('--progress-pct', `${clamped}%`);
    if (progressPctLabel) progressPctLabel.textContent = `${clamped}%`;
  }

  function updateSpectrumBar(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    if (spectrumThumb) spectrumThumb.style.setProperty('--thumb-pos', `${clamped}%`);
    if (spectrumOutput) spectrumOutput.textContent = `${clamped} idx`;
    if (spectrumMetricVal) spectrumMetricVal.textContent = String(clamped);
    if (spectrumStateLabel) {
      if (clamped < 35) spectrumStateLabel.textContent = 'Óptimo';
      else if (clamped < 70) spectrumStateLabel.textContent = 'Moderado';
      else spectrumStateLabel.textContent = 'Elevado';
    }
  }

  if (arcSlider) {
    arcSlider.addEventListener('input', (e) => updateTrajectoryArc(e.target.value));
    updateTrajectoryArc(arcSlider.value);
  }

  if (spectrumSlider) {
    spectrumSlider.addEventListener('input', (e) => updateSpectrumBar(e.target.value));
    updateSpectrumBar(spectrumSlider.value);
  }

  if (scrimToggleBtn && telemetrySurface) {
    scrimToggleBtn.addEventListener('click', () => {
      const next = scrimToggleBtn.getAttribute('aria-pressed') !== 'true';
      scrimToggleBtn.setAttribute('aria-pressed', String(next));
      scrimToggleBtn.classList.toggle('active', next);
      telemetrySurface.classList.toggle('has-scrim', next);
      const stateEl = scrimToggleBtn.querySelector('.layer-toggle-state');
      if (stateEl) stateEl.textContent = next ? 'ACTIVA' : 'INACTIVA';
      if (scrimStatusBadge) {
        scrimStatusBadge.textContent = next ? 'Velo AA ≥ 4.5:1' : 'Sin velo (riesgo AA)';
      }
    });
  }

  dockLayoutButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const archetype = btn.getAttribute('data-dock-archetype');
      dockLayoutButtons.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle('active', isSelected);
        b.setAttribute('aria-pressed', String(isSelected));
      });
      if (dockContainer) {
        dockContainer.classList.toggle('dock-row-detached', archetype === 'detached');
        dockContainer.classList.toggle('dock-bar-centered', archetype === 'centered');
      }
      if (dockFeedback) {
        dockFeedback.textContent = archetype === 'detached'
          ? 'Arquetipo A: cápsula flotante con botón circular separado del mismo radio y material.'
          : 'Arquetipo B: barra flotante con botón circular central elevado.';
      }
      refreshLoupeIfActive();
    });
  });

  dockItemButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dockItemButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (dockFeedback) {
        dockFeedback.textContent = `Destino activo: ${btn.getAttribute('aria-label')} (ícono relleno sólido; inactivos con trazo de 1.5px).`;
      }
    });
  });

  const TELEMETRY_PRESETS = [
    { arc: 68, spectrum: 42, label: 'Perfil equilibrado (68% ciclo · 42 idx)' },
    { arc: 86, spectrum: 24, label: 'Perfil eficiencia máxima (86% ciclo · 24 idx)' },
    { arc: 34, spectrum: 76, label: 'Perfil carga pico (34% ciclo · 76 idx)' }
  ];
  let presetIndex = 0;

  if (dockFabBtn) {
    dockFabBtn.addEventListener('click', () => {
      presetIndex = (presetIndex + 1) % TELEMETRY_PRESETS.length;
      const preset = TELEMETRY_PRESETS[presetIndex];
      if (arcSlider) arcSlider.value = String(preset.arc);
      if (spectrumSlider) spectrumSlider.value = String(preset.spectrum);
      updateTrajectoryArc(preset.arc);
      updateSpectrumBar(preset.spectrum);
      if (dockFeedback) {
        dockFeedback.textContent = `Acción del botón flotante ejecutada: ${preset.label}`;
      }
    });
  }
});
