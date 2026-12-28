/**
 * WebAtelier v2.8.0 - Laboratorio Interactivo Optical Craft & Luminous Glass
 * Controla cabecera/drawer/tema (paridad total con landing.js y news.js),
 * inspector de 4 capas Liquid Glass, auditor en vivo de iluminación física,
 * calculadora de radios concéntricos, centrado óptico y medidor WCAG 2.2 AA.
 */
import { runAntiAiAndQualityAudit } from './anti-ai-dom-auditor.js';
import { compositeOver, contrastRatio, parseCssColor } from './lib/wcag-contrast.js';

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Menú de Hamburguesa Móvil y Drawer Accesible (paridad landing/news)
  // ==========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.add('is-active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Cerrar menú de navegación');
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.remove('is-active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      if (mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => closeDrawer());
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  // ==========================================================================
  // 2. Selectores de Tema Cromático y Tamaño de Lectura
  // ==========================================================================
  const themeToggles = document.querySelectorAll('[data-set-theme]');
  const mobileQuickThemeBtn = document.getElementById('mobile-theme-btn');

  function applyTheme(theme) {
    if (theme === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    themeToggles.forEach((btn) => {
      const isActive = btn.getAttribute('data-set-theme') === theme;
      btn.classList.toggle('active', isActive);
      if (btn.hasAttribute('aria-pressed')) {
        btn.setAttribute('aria-pressed', String(isActive));
      }
    });
    updateWcagMeter();
  }

  themeToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.getAttribute('data-set-theme'));
    });
  });

  if (mobileQuickThemeBtn) {
    mobileQuickThemeBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const nextTheme = (currentTheme === 'dark' || (!currentTheme && isSystemDark)) ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  const fontToggles = document.querySelectorAll('[data-set-font]');
  fontToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const size = btn.getAttribute('data-set-font');
      if (size === 'small') {
        document.documentElement.style.fontSize = '92%';
      } else if (size === 'large') {
        document.documentElement.style.fontSize = '112%';
      } else {
        document.documentElement.style.fontSize = '';
      }
      fontToggles.forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-set-font') === size);
      });
    });
  });

  // ==========================================================================
  // 3. Lab 1 · Inspector de 4 Capas de Liquid Glass Físico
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
    const isWarm = glassState.variant === 'warm';

    glassSpecimen.classList.toggle('is-flat-antipattern', isFlat);
    glassSpecimen.classList.toggle('is-warm', isWarm);
    glassSpecimen.classList.toggle('has-blur', !isFlat && glassState.blur);
    glassSpecimen.classList.toggle('has-specular', !isFlat && glassState.specular);
    glassSpecimen.classList.toggle('has-refraction', !isFlat && !isWarm && glassState.refraction);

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
      if (stateEl) stateEl.textContent = pressed ? 'ON' : 'OFF';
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
          '/* Antipatrón Anti-AI: solo transparencia sin física óptica */\n' +
          'background: rgba(255, 255, 255, 0.45);\n' +
          'backdrop-filter: none;\n' +
          'border: none;\n' +
          'box-shadow: none;';
      } else {
        const lines = [
          isWarm ? 'background: var(--bg-surface-warm);' : 'background-color: var(--bg-surface);',
          glassState.blur ? 'backdrop-filter: var(--glass-blur);' : '/* Capa 1 desactivada: sin blur */',
          glassState.specular ? 'border: 1px solid var(--border-hairline);' : '/* Capa 2 desactivada: sin hairline especular */',
          glassState.refraction && !isWarm
            ? 'background-image: linear-gradient(145deg, var(--bg-surface-elevated) 0%, transparent 64%);'
            : (isWarm ? '/* Velo cálido protagonista activo */' : '/* Capa 3 desactivada: sin refracción */'),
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
  // 4. Lab 2 · Fuente de Luz Única y Auditor en Vivo de Glow Imposible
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
      note: 'Realce especular arriba-izquierda (inset 0 1px 0) + sombra proyectada multi-stop abajo-derecha.',
      testShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 4px 12px rgba(20, 21, 24, 0.06), 0 18px 40px rgba(20, 21, 24, 0.10)'
    },
    concave: {
      className: 'lighting-tile mode-concave',
      title: 'Cavidad Cóncava / Track',
      note: 'Sombra interior arriba-izquierda (inset 1px 2px 4px) + catch-light sutil abajo-derecha.',
      testShadow: 'inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85)'
    },
    glow: {
      className: 'lighting-tile mode-glow-bad',
      title: 'Glow Neón Imposible (Prohibido)',
      note: 'Halo saturado sin desplazamiento direccional (0 0 32px rgba(99, 102, 241, 0.55)): contradice la física de luz.',
      testShadow: '0 0 32px rgba(99, 102, 241, 0.55)'
    }
  };

  function renderLightingMode(modeKey) {
    const cfg = LIGHT_MODES[modeKey] || LIGHT_MODES.convex;
    if (lightingTile) lightingTile.className = cfg.className;
    if (lightingTitle) lightingTitle.textContent = cfg.title;
    if (lightingNote) lightingNote.textContent = cfg.note;

    // Ejecuta el auditor real de WebAtelier sobre un nodo aislado con esa sombra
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
    const result = runAntiAiAndQualityAudit(sandbox);
    sandbox.remove();

    if (lightingAuditBadge && lightingAuditDetail) {
      if (result.passed && result.totalIssues === 0) {
        lightingAuditBadge.className = 'badge-success';
        lightingAuditBadge.textContent = 'APROBADO · 0 INCIDENCIAS';
        lightingAuditDetail.textContent =
          'scripts/anti-ai-dom-auditor.js valida esta sombra física direccional sin falsos positivos.';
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
  // 5. Lab 3 · Calculadora Interactiva de Radios Concéntricos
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
  // 6. Lab 4 · Centrado Óptico de Íconos Asimétricos
  // ==========================================================================
  const opticalRow = document.getElementById('optical-icons-row');
  const opticalModeButtons = document.querySelectorAll('[data-optical-mode]');
  const guidesToggleBtn = document.getElementById('btn-toggle-guides');

  const opticalOffsetEls = document.querySelectorAll('.optical-icon-offset');
  opticalOffsetEls.forEach((el) => {
    el.dataset.opticalText = el.textContent.trim();
  });

  opticalModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-optical-mode');
      const isGeometric = mode === 'geometric';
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
    });
  });

  if (guidesToggleBtn && opticalRow) {
    guidesToggleBtn.addEventListener('click', () => {
      const pressed = guidesToggleBtn.getAttribute('aria-pressed') === 'true';
      const next = !pressed;
      guidesToggleBtn.setAttribute('aria-pressed', String(next));
      guidesToggleBtn.classList.toggle('active', next);
      guidesToggleBtn.textContent = next ? 'Ocultar retícula óptica' : 'Mostrar retícula óptica';
      opticalRow.classList.toggle('show-guides', next);
    });
  }

  // ==========================================================================
  // 7. Lab 5 · Medidor Matemático de Contraste WCAG 2.2 AA en Vivo
  //    (Motor compartido con scripts/audit-wcag.js vía scripts/lib/wcag-contrast.js)
  // ==========================================================================
  function updateWcagMeter() {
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

  updateWcagMeter();

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    updateWcagMeter();
  });

  // ==========================================================================
  // 8. Lab 6 · Spatial Studio Glass & Micro-Telemetry (v2.9.0)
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
      if (stateEl) stateEl.textContent = next ? 'ON' : 'OFF';
      if (scrimStatusBadge) {
        scrimStatusBadge.textContent = next ? 'Scrim AA ≥ 4.5:1' : 'Sin Scrim (riesgo AA)';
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
          ? 'Arquetipo A: Cápsula + FAB circular separado (mismo radio y material)'
          : 'Arquetipo B: Barra flotante con FAB circular central elevado';
      }
    });
  });

  dockItemButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dockItemButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (dockFeedback) {
        dockFeedback.textContent = `Destino activo: ${btn.getAttribute('aria-label')} (ícono relleno sólido; inactivos trazo 1.5px)`;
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
        dockFeedback.textContent = `Acción FAB ejecutada: ${preset.label}`;
      }
    });
  }
});
