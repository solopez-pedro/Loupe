/**
 * Loupe v1.2.0 — App 3: Spatial Telemetry Dashboard ("Studio Control Center")
 * Zero-dependency ES module driving the Liquid Glass telemetry dashboard inside
 * Lab 1 (`#app-panel-dashboard`):
 *   - Atmospheric Horizon Contrast Scrim toggle (`#dash-scrim-btn`, `#dash-status-pill`)
 *   - Interactive animated SVG metric rings (`clarity`, `fps`, `wcag`) + inline detail strip
 *   - Tactile `− / +` IOR & Frost calibration steppers + Energy/Load Bank gauge + concentric mini-map
 *   - Floating bottom Liquid Glass control dock (`overview | optics | sector`)
 *   - Toggleable draggable & keyboard-steerable Optical Inspection Loupe Puck (hidden at rest)
 *   - Linear-style FLIP Morphing Glass actions menu (`#liquid-morph-trigger`, `#liquid-morph-menu`)
 *
 * Strict invariants:
 *   - Zero external dependencies
 *   - Compositor-only GPU animations (`transform`, `opacity`, SVG `stroke-dashoffset`)
 *   - Zero layout shift (CLS = 0) and full `prefers-reduced-motion` / `reduced` preset compliance
 *   - Deterministic `onDeactivate()` and `destroy()` cleanup
 */
import { t } from './loupe-i18n.js';
import {
  createMorphingMenu,
  createOpticalLoupe,
  attachSpecularTilt,
  isReducedMotionPreferred
} from './liquid-lens.js';
import { attachTactilePress } from './loupe-motion.js';

const IOR_MIN = 1.2;
const IOR_MAX = 2.0;
const IOR_STEP = 0.04;
const DEFAULT_IOR = 1.52;

const FROST_MIN = 4;
const FROST_MAX = 28;
const FROST_STEP = 2;
const DEFAULT_FROST = 16;

const DEFAULT_SCRIM = true;
const DEFAULT_VIEW = 'overview';
const DEFAULT_METRIC = 'clarity';

// Circumference for r="25" SVG ring circles (matches stroke-dasharray: 157.08 in CSS)
const RING_CIRCUMFERENCE = 2 * Math.PI * 25;

// Base neutral sector coordinates (Santiago, CL)
const BASE_LAT = 33.4;
const BASE_LON = 70.6;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function roundTo2(value) {
  return Math.round(value * 100) / 100;
}

function isDarkThemeActive() {
  if (typeof document === 'undefined' || !document.documentElement) return false;
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function createNoopController() {
  return {
    setSpringPreset() {},
    setSpringParams() {},
    setRefractScale() {},
    onActivate() {},
    onDeactivate() {},
    onLangChange() {},
    onThemeChange() {},
    destroy() {}
  };
}

/**
 * Initializes the Spatial Telemetry Dashboard inside `#app-panel-dashboard`.
 *
 * @param {HTMLElement|null} rootEl
 * @param {object} [ctx]
 */
export function initLabDashboard(rootEl, ctx = {}) {
  if (!rootEl) {
    return createNoopController();
  }

  const tr = typeof ctx.t === 'function' ? ctx.t : t;
  const q = (selector) => rootEl.querySelector(selector);
  const qa = (selector) => Array.from(rootEl.querySelectorAll(selector));

  // Horizon & Scrim elements
  const loupeBounds = q('#dash-loupe-bounds') || rootEl;
  const horizonSubEl = q('#dash-horizon-sub');
  const statusPillEl = q('#dash-status-pill');
  const scrimBtn = q('#dash-scrim-btn');

  // Metric rings & detail strip
  const ringButtons = qa('[data-dash-metric]');
  const ringArcEls = {
    clarity: q('#dash-arc-clarity'),
    fps: q('#dash-arc-fps'),
    wcag: q('#dash-arc-wcag')
  };
  const ringValEls = {
    clarity: q('#dash-val-clarity'),
    fps: q('#dash-val-fps'),
    wcag: q('#dash-val-wcag')
  };
  const detailPanelEl = q('#dash-detail-panel');
  const detailTitleEl = q('#dash-detail-title');
  const detailFormulaEl = q('#dash-detail-formula');
  const detailDescEl = q('#dash-detail-desc');

  // Calibration card, load gauge, steppers & mini-map
  const cardCalibrationEl = q('#dash-card-calibration');
  const cardMapEl = q('#dash-card-map');
  const loadValEl = q('#dash-load-val');
  const loadFillEl = q('#dash-load-fill');
  const iorValEl = q('#dash-ior-val');
  const iorMinusBtn = q('#dash-ior-minus');
  const iorPlusBtn = q('#dash-ior-plus');
  const frostValEl = q('#dash-frost-val');
  const frostMinusBtn = q('#dash-frost-minus');
  const frostPlusBtn = q('#dash-frost-plus');
  const sectorCoordsEl = q('#dash-sector-coords');
  const mapPinGroupEl = q('#dash-map-pin-group');

  // Toggleable optical inspection loupe puck
  const loupePuckEl = q('#dash-loupe-puck');
  const loupeCoordsEl = q('#dash-loupe-coords');
  const loupeToggleBtn = q('#dash-loupe-toggle');

  // Floating dock & morphing glass menu
  const dockEl = q('#dash-dock');
  const viewButtons = qa('[data-dash-view-btn]');
  const morphTriggerEl = q('#liquid-morph-trigger');
  const morphMenuEl = q('#liquid-morph-menu');

  // Dashboard state
  let ior = DEFAULT_IOR;
  let frost = DEFAULT_FROST;
  let scrimEnabled = rootEl.classList.contains('has-scrim') ? true : DEFAULT_SCRIM;
  let activeView = rootEl.dataset.dashView || DEFAULT_VIEW;
  let selectedMetric = DEFAULT_METRIC;
  let loupeVisible = false;

  let currentPreset =
    typeof ctx.getSpringPreset === 'function' ? ctx.getSpringPreset() || 'snappy' : 'snappy';
  let currentSpringParams =
    typeof ctx.getSpringParams === 'function' ? ctx.getSpringParams() : null;
  let currentRefractScale =
    typeof ctx.getRefractScale === 'function' ? clamp(Number(ctx.getRefractScale()) || 8, 0, 24) : 8;

  let destroyed = false;
  let loupeCtrl = null;
  let morphMenuCtrl = null;
  let detailAnim = null;
  let viewCardAnim = null;
  let loupeSyncRafId = 0;
  let blurSyncTimer = 0;

  const cleanupFns = [];
  const subControllers = [];

  function isInstantMode() {
    return currentPreset === 'reduced' || isReducedMotionPreferred();
  }

  function showPill(message, opts = {}) {
    if (destroyed) return;
    if (typeof ctx.showStagePill === 'function') {
      ctx.showStagePill(message, opts);
    } else if (typeof ctx.showSuiteToast === 'function') {
      ctx.showSuiteToast(message, opts);
    }
  }

  function notifyBlurBudget({ deferPostClose = false } = {}) {
    if (destroyed) return;
    if (typeof ctx.onBlurBudgetChange === 'function') {
      ctx.onBlurBudgetChange();
    }
    if (deferPostClose && typeof window !== 'undefined') {
      if (blurSyncTimer) window.clearTimeout(blurSyncTimer);
      blurSyncTimer = window.setTimeout(() => {
        blurSyncTimer = 0;
        if (!destroyed && typeof ctx.onBlurBudgetChange === 'function') {
          ctx.onBlurBudgetChange();
        }
      }, 260);
    }
  }

  function cancelAnim(anim) {
    if (!anim) return;
    try {
      anim.cancel();
    } catch {
      // Ignore already finished animations
    }
  }

  function animateCompositorSettle(el, offsetY = 3, duration = 180) {
    if (!el || isInstantMode() || typeof el.animate !== 'function') return null;
    try {
      return el.animate(
        [
          { opacity: 0.72, transform: `translate3d(0, ${offsetY}px, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        {
          duration: currentPreset === 'fluid' ? duration + 50 : duration,
          easing:
            currentPreset === 'fluid'
              ? 'cubic-bezier(0.16, 1, 0.3, 1)'
              : 'cubic-bezier(0.2, 0.9, 0.25, 1)',
          fill: 'none'
        }
      );
    } catch {
      return null;
    }
  }

  function computeTelemetry() {
    const iorNorm = clamp((ior - IOR_MIN) / (IOR_MAX - IOR_MIN), 0, 1);
    const frostNorm = clamp((frost - FROST_MIN) / (FROST_MAX - FROST_MIN), 0, 1);
    const refractNorm = clamp((currentRefractScale - 4) / 8, 0, 1);
    const dark = isDarkThemeActive();

    // Optical Load / Energy Bank (0..100%)
    const loadPct = Math.round(
      clamp(
        30 + frostNorm * 42 + iorNorm * 18 + refractNorm * 6 + (loupeVisible ? 6 : 0),
        12,
        98
      )
    );

    // Metric 1: Optical Clarity (76%..99%; peaks near optical crown glass IOR 1.52 & moderate frost)
    const iorDeviationPenalty = Math.abs(ior - DEFAULT_IOR) * 14;
    const frostScatterPenalty = Math.max(0, frost - 14) * 0.45;
    const refractEdgePenalty = refractNorm * 0.8;
    const clarityPct = Math.round(
      clamp(99 - iorDeviationPenalty - frostScatterPenalty - refractEdgePenalty, 76, 99)
    );

    // Metric 2: Compositor Frame Rate (52..60fps; stays 60fps within nominal blur/load budget)
    const overload = Math.max(0, loadPct - 82);
    const fpsVal = Math.round(clamp(60 - overload * 0.35, 52, 60));

    // Metric 3: WCAG Contrast Margin (reacts strongly to AA Scrim toggle, theme, and frost)
    let wcagRatio;
    if (scrimEnabled) {
      const baseContrast = dark ? 15.8 : 16.9;
      wcagRatio = clamp(baseContrast + (frost - DEFAULT_FROST) * 0.06, 14.5, 18.2);
    } else {
      const rawBase = dark ? 4.1 : 3.4;
      wcagRatio = clamp(rawBase + (frost - DEFAULT_FROST) * 0.04, 2.8, 4.4);
    }
    wcagRatio = Math.round(wcagRatio * 10) / 10;

    // Mini-map coordinates & pin delta (compositor translate3d)
    const dIor = (ior - DEFAULT_IOR) / (IOR_MAX - IOR_MIN);
    const dFrost = (frost - DEFAULT_FROST) / (FROST_MAX - FROST_MIN);
    const lat = BASE_LAT - dFrost * 1.6;
    const lon = BASE_LON + dIor * 2.4;
    const pinDx = Math.round(clamp(dIor * 44, -26, 30));
    const pinDy = Math.round(clamp(dFrost * 34, -22, 22));

    return {
      dark,
      loadPct,
      clarityPct,
      fpsVal,
      wcagRatio,
      lat,
      lon,
      pinDx,
      pinDy
    };
  }

  function renderHorizon(metrics) {
    rootEl.classList.toggle('has-scrim', scrimEnabled);
    if (scrimBtn) {
      scrimBtn.setAttribute('aria-pressed', String(scrimEnabled));
    }

    if (statusPillEl) {
      statusPillEl.textContent = scrimEnabled
        ? tr('AA Scrim >= 4.5:1', 'Velo AA >= 4.5:1')
        : tr('Raw Horizon', 'Horizonte sin velo');
    }

    if (horizonSubEl) {
      const modeLabel = metrics.dark
        ? tr('Darkroom Optics', 'Óptica Darkroom')
        : tr('Glacial Optics', 'Óptica Glacial');
      horizonSubEl.textContent = `${modeLabel} · IOR ${ior.toFixed(2)} · ${tr('Frost', 'Escarcha')} ${frost}px`;
    }
  }

  function renderRings(metrics) {
    const clarityFraction = clamp(metrics.clarityPct / 100, 0.1, 0.99);
    const fpsFraction = clamp((metrics.fpsVal / 60) * 0.96, 0.15, 0.97);
    const wcagFraction = clamp(metrics.wcagRatio / 21, 0.12, 0.96);

    if (ringValEls.clarity) {
      ringValEls.clarity.textContent = `${metrics.clarityPct}%`;
    }
    if (ringArcEls.clarity) {
      ringArcEls.clarity.style.setProperty(
        '--ring-offset',
        (RING_CIRCUMFERENCE * (1 - clarityFraction)).toFixed(2)
      );
    }

    if (ringValEls.fps) {
      ringValEls.fps.textContent = `${metrics.fpsVal}fps`;
    }
    if (ringArcEls.fps) {
      ringArcEls.fps.style.setProperty(
        '--ring-offset',
        (RING_CIRCUMFERENCE * (1 - fpsFraction)).toFixed(2)
      );
    }

    if (ringValEls.wcag) {
      ringValEls.wcag.textContent = `${metrics.wcagRatio.toFixed(1)}:1`;
    }
    if (ringArcEls.wcag) {
      ringArcEls.wcag.style.setProperty(
        '--ring-offset',
        (RING_CIRCUMFERENCE * (1 - wcagFraction)).toFixed(2)
      );
    }

    ringButtons.forEach((btn) => {
      const isSelected = btn.dataset.dashMetric === selectedMetric;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderDetailPanel(metrics, { animate = false } = {}) {
    if (!detailTitleEl && !detailFormulaEl && !detailDescEl) return;

    let title = '';
    let formula = '';
    let desc = '';

    if (selectedMetric === 'fps') {
      title = `${tr('Compositor Budget', 'Presupuesto Compositor')} · ${metrics.fpsVal}fps`;
      formula = `${tr('Load', 'Carga')} ${metrics.loadPct}% · ${tr('Transform only', 'Solo transform')} · 0-idle rAF`;
      desc = tr(
        'All metric rings, gauges, and glass lenses animate exclusively on GPU compositor properties with zero layout morphs.',
        'Todos los anillos, medidores y lentes se animan solo en propiedades de compositor GPU sin morphs de layout.'
      );
    } else if (selectedMetric === 'wcag') {
      const grade = metrics.wcagRatio >= 7 ? 'AAA' : metrics.wcagRatio >= 4.5 ? 'AA' : tr('Low', 'Bajo');
      title = `${tr('WCAG Contrast Margin', 'Margen WCAG 2.2')} · ${metrics.wcagRatio.toFixed(1)}:1`;
      formula = scrimEnabled
        ? `${tr('AA Scrim ON', 'Velo AA ACTIVO')} · ${grade} (>= 4.5:1)`
        : `${tr('Raw Horizon', 'Horizonte sin velo')} · ${tr('Below AA threshold', 'Bajo umbral AA')}`;
      desc = scrimEnabled
        ? tr(
            'Directional atmospheric scrim holds horizon text above WCAG AA across bright sky gradients and theme switches.',
            'El velo atmosférico direccional sostiene el texto del horizonte sobre WCAG AA ante cielos claros y cambios de tema.'
          )
        : tr(
            'Scrim disabled: luminous atmospheric gradients reduce headline contrast. Re-enable AA Scrim to restore verified compliance.',
            'Velo desactivado: el cielo luminoso reduce el contraste del encabezado. Reactiva el Velo AA para recuperar cumplimiento.'
          );
    } else {
      title = `${tr('Optical Clarity', 'Claridad Óptica')} · ${metrics.clarityPct}%`;
      formula = `IOR ${ior.toFixed(2)} · ${tr('Frost', 'Escarcha')} ${frost}px · SDF ${currentRefractScale}px`;
      desc = tr(
        'SDF inner core locked at neutral rgb(128,128,128) keeps telemetry numerals crisp while refracting along the outer bevel.',
        'El núcleo interno SDF fijado en rgb(128,128,128) mantiene los dígitos nítidos mientras refracta únicamente el bisel exterior.'
      );
    }

    if (detailTitleEl) detailTitleEl.textContent = title;
    if (detailFormulaEl) detailFormulaEl.textContent = formula;
    if (detailDescEl) detailDescEl.textContent = desc;

    if (animate && detailPanelEl) {
      cancelAnim(detailAnim);
      detailAnim = animateCompositorSettle(detailPanelEl, 3, 180);
    }
  }

  function renderCalibrationAndMap(metrics) {
    if (loadValEl) {
      loadValEl.textContent = String(metrics.loadPct);
    }
    if (loadFillEl) {
      loadFillEl.style.setProperty('--progress-scale', (metrics.loadPct / 100).toFixed(3));
    }

    if (iorValEl) {
      iorValEl.textContent = ior.toFixed(2);
    }
    if (iorMinusBtn) {
      iorMinusBtn.setAttribute('aria-disabled', String(ior <= IOR_MIN + 1e-6));
    }
    if (iorPlusBtn) {
      iorPlusBtn.setAttribute('aria-disabled', String(ior >= IOR_MAX - 1e-6));
    }

    if (frostValEl) {
      frostValEl.textContent = `${frost}px`;
    }
    if (frostMinusBtn) {
      frostMinusBtn.setAttribute('aria-disabled', String(frost <= FROST_MIN));
    }
    if (frostPlusBtn) {
      frostPlusBtn.setAttribute('aria-disabled', String(frost >= FROST_MAX));
    }

    if (sectorCoordsEl) {
      sectorCoordsEl.textContent = `${metrics.lat.toFixed(1)}°S · ${metrics.lon.toFixed(1)}°W`;
    }
    if (mapPinGroupEl) {
      mapPinGroupEl.style.transition = isInstantMode()
        ? 'none'
        : 'transform 260ms var(--spring-snappy, cubic-bezier(0.2, 0.9, 0.25, 1))';
      mapPinGroupEl.style.transform = `translate3d(${metrics.pinDx}px, ${metrics.pinDy}px, 0)`;
    }
  }

  function renderAll({ animateDetail = false } = {}) {
    const metrics = computeTelemetry();
    renderHorizon(metrics);
    renderRings(metrics);
    renderDetailPanel(metrics, { animate: animateDetail });
    renderCalibrationAndMap(metrics);
    return metrics;
  }

  // --------------------------------------------------------------------------
  // Feature 1: Atmospheric Horizon Contrast Scrim Toggle
  // --------------------------------------------------------------------------
  function toggleScrim() {
    scrimEnabled = !scrimEnabled;
    const metrics = renderAll({ animateDetail: selectedMetric === 'wcag' });
    showPill(
      scrimEnabled
        ? tr(
            `AA Scrim enabled · Horizon contrast ${metrics.wcagRatio.toFixed(1)}:1`,
            `Velo AA activado · Contraste horizonte ${metrics.wcagRatio.toFixed(1)}:1`
          )
        : tr(
            `Raw Horizon mode · Contrast drops to ${metrics.wcagRatio.toFixed(1)}:1`,
            `Horizonte sin velo · Contraste baja a ${metrics.wcagRatio.toFixed(1)}:1`
          ),
      { tone: scrimEnabled ? 'success' : 'neutral', duration: 2800 }
    );
  }

  // --------------------------------------------------------------------------
  // Feature 2: Interactive Metric Rings Selection
  // --------------------------------------------------------------------------
  function selectMetric(metricKey, { announce = true } = {}) {
    if (!metricKey || !['clarity', 'fps', 'wcag'].includes(metricKey)) return;
    selectedMetric = metricKey;
    const metrics = renderAll({ animateDetail: true });

    if (announce) {
      const label =
        metricKey === 'clarity'
          ? `${tr('Optical Clarity', 'Claridad Óptica')} ${metrics.clarityPct}%`
          : metricKey === 'fps'
            ? `${tr('Compositor', 'Compositor')} ${metrics.fpsVal}fps`
            : `${tr('WCAG Margin', 'Margen WCAG')} ${metrics.wcagRatio.toFixed(1)}:1`;
      showPill(label, { tone: 'neutral', duration: 2000 });
    }
  }

  // --------------------------------------------------------------------------
  // Feature 3: Tactile IOR & Frost Calibration Steppers
  // --------------------------------------------------------------------------
  function stepIor(delta) {
    const next = roundTo2(clamp(ior + delta, IOR_MIN, IOR_MAX));
    if (Math.abs(next - ior) < 1e-6) {
      showPill(
        delta < 0
          ? tr(`IOR at minimum (${IOR_MIN.toFixed(2)})`, `IOR en mínimo (${IOR_MIN.toFixed(2)})`)
          : tr(`IOR at maximum (${IOR_MAX.toFixed(2)})`, `IOR en máximo (${IOR_MAX.toFixed(2)})`),
        { tone: 'neutral', duration: 1800 }
      );
      return;
    }
    ior = next;
    const metrics = renderAll();
    showPill(
      tr(
        `Refraction IOR ${ior.toFixed(2)} · Load ${metrics.loadPct}%`,
        `Refracción IOR ${ior.toFixed(2)} · Carga ${metrics.loadPct}%`
      ),
      { tone: 'neutral', duration: 2000 }
    );
  }

  function stepFrost(delta) {
    const next = Math.round(clamp(frost + delta, FROST_MIN, FROST_MAX));
    if (next === frost) {
      showPill(
        delta < 0
          ? tr(`Frost at minimum (${FROST_MIN}px)`, `Escarcha en mínimo (${FROST_MIN}px)`)
          : tr(`Frost at maximum (${FROST_MAX}px)`, `Escarcha en máximo (${FROST_MAX}px)`),
        { tone: 'neutral', duration: 1800 }
      );
      return;
    }
    frost = next;
    const metrics = renderAll();
    showPill(
      tr(
        `Optical Frost ${frost}px · Load ${metrics.loadPct}%`,
        `Escarcha Óptica ${frost}px · Carga ${metrics.loadPct}%`
      ),
      { tone: 'neutral', duration: 2000 }
    );
  }

  // --------------------------------------------------------------------------
  // Feature 4: Floating Bottom Liquid Glass Control Dock Views
  // --------------------------------------------------------------------------
  function setDashView(nextView, { announce = true } = {}) {
    if (!['overview', 'optics', 'sector'].includes(nextView)) return;
    activeView = nextView;
    rootEl.dataset.dashView = activeView;

    viewButtons.forEach((btn) => {
      const isCurrent = btn.dataset.dashViewBtn === activeView;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    // Subtle compositor-only focus settle on visible card(s) (zero CLS)
    const focusTarget =
      activeView === 'optics'
        ? cardCalibrationEl
        : activeView === 'sector'
          ? cardMapEl
          : null;
    if (focusTarget) {
      cancelAnim(viewCardAnim);
      viewCardAnim = animateCompositorSettle(focusTarget, 4, 200);
    }

    if (loupeVisible && loupeCtrl && typeof requestAnimationFrame === 'function') {
      if (loupeSyncRafId) cancelAnimationFrame(loupeSyncRafId);
      loupeSyncRafId = requestAnimationFrame(() => {
        loupeSyncRafId = 0;
        if (!destroyed && loupeVisible) loupeCtrl?.syncBounds();
      });
    }

    if (announce) {
      const viewLabel =
        activeView === 'optics'
          ? tr('Optics Calibration view', 'Vista de Calibración Óptica')
          : activeView === 'sector'
            ? tr('Optical Sector map view', 'Vista de Sector Óptico')
            : tr('Overview telemetry view', 'Vista general de telemetría');
      showPill(viewLabel, { tone: 'neutral', duration: 2000 });
    }
  }

  // --------------------------------------------------------------------------
  // Feature 5: Toggleable Draggable Optical Inspection Loupe Puck
  // --------------------------------------------------------------------------
  function teardownLoupe() {
    if (loupeSyncRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(loupeSyncRafId);
      loupeSyncRafId = 0;
    }
    if (loupeCtrl) {
      loupeCtrl.destroy();
      loupeCtrl = null;
    }
    if (typeof ctx.onStretchChange === 'function') {
      ctx.onStretchChange(1);
    }
  }

  function mountLoupe() {
    if (!loupePuckEl || !loupeBounds) return;
    teardownLoupe();

    loupeCtrl = createOpticalLoupe({
      stage: loupeBounds,
      puck: loupePuckEl,
      preset: currentPreset,
      onMove: ({ x, y, stretch }) => {
        if (loupeCoordsEl) {
          loupeCoordsEl.textContent = `${x}, ${y}`;
        }
        if (typeof ctx.onStretchChange === 'function') {
          ctx.onStretchChange(stretch);
        }
      }
    });

    if (currentSpringParams) {
      loupeCtrl.setSpringParams(currentSpringParams);
    }

    loupeCtrl.syncBounds({ recenter: true });
    if (typeof requestAnimationFrame === 'function') {
      loupeSyncRafId = requestAnimationFrame(() => {
        loupeSyncRafId = 0;
        if (!destroyed && loupeVisible && loupeCtrl) {
          loupeCtrl.syncBounds({ recenter: true });
        }
      });
    }
  }

  function setLoupeVisible(nextVisible, { announce = true, focusPuck = false, restoreFocus = false } = {}) {
    const visible = Boolean(nextVisible);
    if (visible === loupeVisible && (visible ? Boolean(loupeCtrl) : !loupeCtrl)) {
      return;
    }

    loupeVisible = visible;

    if (loupeToggleBtn) {
      loupeToggleBtn.setAttribute('aria-pressed', String(loupeVisible));
      loupeToggleBtn.classList.toggle('active', loupeVisible);
    }

    if (loupePuckEl) {
      loupePuckEl.hidden = !loupeVisible;
    }

    if (loupeVisible) {
      mountLoupe();
      if (focusPuck && loupePuckEl && typeof loupePuckEl.focus === 'function') {
        loupePuckEl.focus({ preventScroll: true });
      }
    } else {
      teardownLoupe();
      if (restoreFocus && loupeToggleBtn && typeof loupeToggleBtn.focus === 'function') {
        loupeToggleBtn.focus({ preventScroll: true });
      }
    }

    renderAll();
    notifyBlurBudget();

    if (announce) {
      showPill(
        loupeVisible
          ? tr(
              'Inspection Loupe active · Drag or use Arrow keys (Home centers, Esc hides)',
              'Lupa de inspección activa · Arrastra o usa flechas (Inicio centra, Esc oculta)'
            )
          : tr(
              'Inspection Loupe hidden · Blur budget restored',
              'Lupa de inspección oculta · Presupuesto blur restaurado'
            ),
        { tone: loupeVisible ? 'success' : 'neutral', duration: 2800 }
      );
    }
  }

  // --------------------------------------------------------------------------
  // Feature 6: Linear-Style FLIP Morphing Glass Actions Menu
  // --------------------------------------------------------------------------
  function resetCalibrationWithUndo() {
    const snapshot = {
      ior,
      frost,
      scrimEnabled
    };

    const alreadyDefault =
      Math.abs(ior - DEFAULT_IOR) < 1e-6 &&
      frost === DEFAULT_FROST &&
      scrimEnabled === DEFAULT_SCRIM;

    ior = DEFAULT_IOR;
    frost = DEFAULT_FROST;
    scrimEnabled = DEFAULT_SCRIM;
    renderAll({ animateDetail: true });

    if (alreadyDefault) {
      showPill(
        tr(
          'Calibration already at optical baseline (IOR 1.52 · 16px · AA Scrim)',
          'Calibración ya en línea base óptica (IOR 1.52 · 16px · Velo AA)'
        ),
        { tone: 'neutral', duration: 2400 }
      );
      return;
    }

    showPill(
      tr(
        'Optical calibration reset to IOR 1.52 · Frost 16px · AA Scrim ON',
        'Calibración óptica restablecida a IOR 1.52 · Escarcha 16px · Velo AA ON'
      ),
      {
        tone: 'success',
        duration: 4800,
        actionLabel: tr('Undo', 'Deshacer'),
        onAction: () => {
          if (destroyed) return;
          ior = snapshot.ior;
          frost = snapshot.frost;
          scrimEnabled = snapshot.scrimEnabled;
          renderAll({ animateDetail: true });
          showPill(
            tr(
              `Restored IOR ${ior.toFixed(2)} · Frost ${frost}px`,
              `Restaurado IOR ${ior.toFixed(2)} · Escarcha ${frost}px`
            ),
            { tone: 'neutral', duration: 2200 }
          );
        }
      }
    );
  }

  function handleMorphAction(action) {
    if (action === 'toggle-loupe-puck') {
      setLoupeVisible(!loupeVisible, { announce: true });
      return;
    }

    if (action === 'reset-calibration') {
      resetCalibrationWithUndo();
      return;
    }

    if (action === 'export-tokens' || action === 'loupe-mode' || action === 'color-scheme') {
      if (typeof ctx.onDashboardAction === 'function') {
        ctx.onDashboardAction(action);
      } else {
        showPill(
          tr(`Dashboard action: ${action}`, `Acción del panel: ${action}`),
          { tone: 'neutral', duration: 2000 }
        );
      }
    }
  }

  // --------------------------------------------------------------------------
  // Event Binding & Motion / Specular Primitives
  // --------------------------------------------------------------------------
  function bind(el, type, handler, options) {
    if (!el || typeof el.addEventListener !== 'function') return;
    el.addEventListener(type, handler, options);
    cleanupFns.push(() => el.removeEventListener(type, handler, options));
  }

  bind(scrimBtn, 'click', toggleScrim);

  ringButtons.forEach((btn) => {
    bind(btn, 'click', () => {
      selectMetric(btn.dataset.dashMetric, { announce: true });
    });
  });

  bind(iorMinusBtn, 'click', () => stepIor(-IOR_STEP));
  bind(iorPlusBtn, 'click', () => stepIor(IOR_STEP));
  bind(frostMinusBtn, 'click', () => stepFrost(-FROST_STEP));
  bind(frostPlusBtn, 'click', () => stepFrost(FROST_STEP));

  viewButtons.forEach((btn) => {
    bind(btn, 'click', () => {
      setDashView(btn.dataset.dashViewBtn, { announce: true });
    });
  });

  bind(loupeToggleBtn, 'click', () => {
    setLoupeVisible(!loupeVisible, { announce: true, focusPuck: !loupeVisible });
  });

  bind(loupePuckEl, 'keydown', (event) => {
    if (event.key === 'Escape' && loupeVisible) {
      event.preventDefault();
      event.stopPropagation();
      setLoupeVisible(false, { announce: true, restoreFocus: true });
    }
  });

  // Wire tactile press micro-physics on steppers, scrim button, dock buttons, and morph FAB
  const tactileTargets = [
    iorMinusBtn,
    iorPlusBtn,
    frostMinusBtn,
    frostPlusBtn,
    scrimBtn,
    loupeToggleBtn,
    morphTriggerEl,
    ...viewButtons
  ].filter(Boolean);

  tactileTargets.forEach((btn) => {
    subControllers.push(attachTactilePress(btn, { pressScale: 0.95 }));
  });

  // Wire subtle pointer specular sheen on telemetry cards and glass dock
  [cardCalibrationEl, cardMapEl, dockEl].filter(Boolean).forEach((el) => {
    subControllers.push(attachSpecularTilt(el, { maxShift: 14 }));
  });

  // Wire Linear-style FLIP Morphing Glass menu
  if (morphTriggerEl && morphMenuEl) {
    morphMenuCtrl = createMorphingMenu({
      trigger: morphTriggerEl,
      menu: morphMenuEl,
      itemSelector: '[role="menuitem"]',
      preset: currentPreset,
      onOpen: () => {
        notifyBlurBudget();
      },
      onClose: () => {
        notifyBlurBudget({ deferPostClose: true });
      },
      onSelect: ({ value }) => {
        handleMorphAction(value);
      }
    });
  }

  // Initial deterministic render (Loupe puck remains hidden at rest for minimal blur budget)
  if (loupePuckEl) {
    loupePuckEl.hidden = true;
  }
  if (loupeToggleBtn) {
    loupeToggleBtn.setAttribute('aria-pressed', 'false');
    loupeToggleBtn.classList.remove('active');
  }
  rootEl.dataset.dashView = activeView;
  rootEl.dataset.springPreset = currentPreset;
  setDashView(activeView, { announce: false });
  renderAll({ animateDetail: false });

  // --------------------------------------------------------------------------
  // Public Controller Contract
  // --------------------------------------------------------------------------
  return {
    setSpringPreset(presetKey) {
      if (destroyed) return;
      currentPreset = presetKey || 'snappy';
      rootEl.dataset.springPreset = currentPreset;
      morphMenuCtrl?.setPreset(currentPreset);
      loupeCtrl?.setPreset(currentPreset);
    },

    setSpringParams(params) {
      if (destroyed) return;
      currentSpringParams = params ? { ...params } : null;
      if (currentSpringParams && loupeCtrl) {
        loupeCtrl.setSpringParams(currentSpringParams);
      }
    },

    setRefractScale(scale) {
      if (destroyed) return;
      currentRefractScale = clamp(Number(scale) || 8, 0, 24);
      renderAll({ animateDetail: false });
    },

    onActivate() {
      if (destroyed) return;
      renderAll({ animateDetail: false });
      if (loupeVisible && loupeCtrl && typeof requestAnimationFrame === 'function') {
        if (loupeSyncRafId) cancelAnimationFrame(loupeSyncRafId);
        loupeSyncRafId = requestAnimationFrame(() => {
          loupeSyncRafId = 0;
          if (!destroyed && loupeVisible) loupeCtrl?.syncBounds();
        });
      }
      notifyBlurBudget();
    },

    onDeactivate() {
      if (destroyed) return;
      if (morphMenuCtrl && morphMenuCtrl.isOpen()) {
        morphMenuCtrl.close({ restoreFocus: false });
      }
      if (loupeVisible) {
        setLoupeVisible(false, { announce: false, restoreFocus: false });
      } else {
        notifyBlurBudget({ deferPostClose: true });
      }
    },

    onLangChange() {
      if (destroyed) return;
      renderAll({ animateDetail: false });
    },

    onThemeChange() {
      if (destroyed) return;
      renderAll({ animateDetail: false });
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;

      if (blurSyncTimer && typeof window !== 'undefined') {
        window.clearTimeout(blurSyncTimer);
        blurSyncTimer = 0;
      }

      cancelAnim(detailAnim);
      detailAnim = null;
      cancelAnim(viewCardAnim);
      viewCardAnim = null;

      teardownLoupe();

      if (morphMenuCtrl) {
        morphMenuCtrl.destroy();
        morphMenuCtrl = null;
      }

      subControllers.forEach((ctrl) => {
        if (ctrl && typeof ctrl.destroy === 'function') {
          ctrl.destroy();
        }
      });
      subControllers.length = 0;

      cleanupFns.forEach((fn) => fn());
      cleanupFns.length = 0;
    }
  };
}
