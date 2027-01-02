/**
 * Loupe v1.2.0 — App 2: Editorial Scroll Feed ("Optical Dispatch")
 * Zero-dependency ES module implementing the Liquid Glass editorial feed showcase:
 *   1. Floating Top Liquid Glass Category Bar (`createSlidingLens` + FLIP card filtering)
 *   2. Scroll-Minimize Bottom Liquid Glass Tab Bar + Detached Back-to-Top Orb (`attachScrollMinimize`)
 *   3. Inline Search Popover & Latest / Saved Filter (`#feed-search-panel`, live diacritic-safe query)
 *   4. Bookmark Spring Priming (`#feed-reader-save` + Undo stage pill) & Inline Spatial Article Reader
 *   5. Live Spring Physics Sync, Specular Tilt (`attachSpecularTilt`), Bilingual EN/ES & Deterministic Cleanup
 *
 * Non-negotiable invariants:
 *   - Animates ONLY GPU compositor properties (`transform`, `opacity`)
 *   - Zero layout-morph (`width`/`height`) transitions and zero layout thrashing
 *   - Instant degradation under `preset === 'reduced'` or `prefers-reduced-motion: reduce`
 *   - Exact keyboard focus restoration on reader & search close
 */

import { t as defaultT } from './loupe-i18n.js';
import {
  createSlidingLens,
  attachScrollMinimize,
  attachSpecularTilt,
  isReducedMotionPreferred
} from './liquid-lens.js';
import { runFlipTransition, attachTactilePress } from './loupe-motion.js';

/**
 * Bilingual editorial catalog for all 8 Optical Dispatches.
 * English card strings mirror `showcase.html` verbatim so toggling EN <-> ES never drifts.
 */
const DISPATCHES = Object.freeze({
  '1': Object.freeze({
    id: '1',
    category: 'optics',
    categoryEn: 'Optics',
    categoryEs: 'Óptica',
    kickerEn: 'OPTICS · 3 MIN',
    kickerEs: 'ÓPTICA · 3 MIN',
    titleEn: 'Fresnel Edge Refraction at 60 fps',
    titleEs: 'Refracción Fresnel de Borde a 60 fps',
    excerptEn:
      'Signed-distance bevel normals keep inner typography razor-sharp while bending peripheral light along glass rims.',
    excerptEs:
      'Las normales de bisel por distancia con signo mantienen la tipografía interior nítida mientras curvan la luz periférica en los bordes.',
    metaEn: 'Optical Dispatch 01 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho Óptico 01 · Referencia Loupe v1.2.0',
    bodyEn:
      'Signed-distance bevel maps confine displacement exclusively to the outer optical rim while locking the interior core to neutral rgb(128,128,128) so body copy and numerals remain completely distortion-free. Precomputing analytical cubic Fresnel slopes onto a capped 192px canvas and caching each geometry key in an LRU map keeps SVG feDisplacementMap locked to 60 fps without redrawing during scroll.',
    bodyEs:
      'Los mapas de bisel por distancia con signo confinan el desplazamiento exclusivamente al borde óptico exterior mientras fijan el núcleo interior en rgb(128,128,128) neutro para que el texto y los números queden libres de distorsión. Precalcular pendientes Fresnel cúbicas en un lienzo acotado a 192px con caché LRU mantiene SVG feDisplacementMap estable a 60 fps sin redibujar al hacer scroll.',
    spec: 'SDF core = rgb(128, 128, 128) · bevelRatio = 0.30 · blur-budget <= 10'
  }),
  '2': Object.freeze({
    id: '2',
    category: 'motion',
    categoryEn: 'Motion',
    categoryEs: 'Movimiento',
    kickerEn: 'MOTION · 4 MIN',
    kickerEs: 'MOVIMIENTO · 4 MIN',
    titleEn: 'Interruptible Spring Physics Without Reflow',
    titleEs: 'Física de Resortes Interrumpible sin Reflow',
    excerptEn:
      'Retargeting mid-flight velocity inside a single compositor transform eliminates snap-back artifacts across touch and pointer devices.',
    excerptEs:
      'Redirigir la velocidad en pleno vuelo dentro de un único transform de compositor elimina saltos bruscos en táctil y puntero.',
    metaEn: 'Motion Dispatch 02 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho de Movimiento 02 · Referencia Loupe v1.2.0',
    bodyEn:
      'Duration-based CSS transitions discard momentum whenever a user redirects a gesture mid-flight, causing abrupt reversals. Integrating an underdamped spring-damper solver inside a self-canceling requestAnimationFrame loop lets Sliding Liquid Lenses preserve pointer inertia while bounding velocity stretch strictly inside translate3d and scaleX/scaleY—never transitioning width or height.',
    bodyEs:
      'Las transiciones CSS por duración descartan la inercia cuando el usuario redirige un gesto en pleno vuelo, provocando inversiones bruscas. Integrar un resorte amortiguado dentro de un bucle requestAnimationFrame autocancelable permite que los lentes deslizantes conserven la velocidad del puntero con estiramiento acotado únicamente en translate3d y scaleX/scaleY, sin animar jamás width ni height.',
    spec: 'stiffness = 420 · damping = 32 · stretch <= 1.08 · auto-cancel rAF'
  }),
  '3': Object.freeze({
    id: '3',
    category: 'spatial',
    categoryEn: 'Spatial',
    categoryEs: 'Espacial',
    kickerEn: 'SPATIAL · 3 MIN',
    kickerEs: 'ESPACIAL · 3 MIN',
    titleEn: 'Horizon Dissolve & Verified AA Scrims',
    titleEs: 'Disolución de Horizonte y Scrims AA Verificados',
    excerptEn:
      'Continuous alpha masks dissolve atmospheric backdrops into glass plates while directional scrims lock legibility above 4.5:1.',
    excerptEs:
      'Máscaras alfa continuas funden fondos atmosféricos en placas de cristal mientras los scrims direccionales garantizan contraste >= 4.5:1.',
    metaEn: 'Spatial Dispatch 03 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho Espacial 03 · Referencia Loupe v1.2.0',
    bodyEn:
      'Translucent glass floating over vivid photography fails readability the instant a bright highlight drifts beneath secondary copy. Loupe pairs continuous top and bottom scroll-edge scrims with calibrated surface opacity and mathematical alpha compositing so foreground ink stays locked above WCAG 2.2 AA (4.5:1 for text, 3:1 for controls) across both Glacial Optics and Darkroom themes.',
    bodyEs:
      'El cristal translúcido sobre fondos luminosos pierde legibilidad en cuanto un reflejo brillante cruza bajo el texto secundario. Loupe combina scrims direccionales en los bordes de scroll con opacidad calibrada y composición alfa matemática para mantener la tinta sobre WCAG 2.2 AA (4.5:1 en texto, 3:1 en controles) tanto en Glacial Optics como en Darkroom.',
    spec: 'WCAG 2.2 AA >= 4.5:1 · alpha-composite scrim · dual-theme verified'
  }),
  '4': Object.freeze({
    id: '4',
    category: 'optics',
    categoryEn: 'Optics',
    categoryEs: 'Óptica',
    kickerEn: 'OPTICS · 2 MIN',
    kickerEs: 'ÓPTICA · 2 MIN',
    titleEn: 'Concentric Radii & Zero-Pinch Geometry',
    titleEs: 'Radios Concéntricos y Geometría sin Pinzamiento',
    excerptEn:
      'Enforcing R_inner = max(4px, R_outer − pad) aligns every nested glass capsule and elevated container around one center.',
    excerptEs:
      'Aplicar R_inner = max(4px, R_outer − pad) alinea cada cápsula anidada y contenedor elevado alrededor de un mismo centro.',
    metaEn: 'Optical Dispatch 04 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho Óptico 04 · Referencia Loupe v1.2.0',
    bodyEn:
      'When an inner media frame reuses the exact same border-radius as its padded card shell, corner gutters pinch unevenly and break optical calm. Enforcing R_inner = max(4px, R_outer − pad) locks outer cards (18px), 6px frame padding, and inner art plates (12px) around a single shared radius center across desktop grids and 390px mobile frames.',
    bodyEs:
      'Cuando un marco interior repite exactamente el mismo border-radius que su tarjeta exterior con relleno, las esquinas se pinzan de forma irregular. Imponer R_inner = max(4px, R_outer − pad) alinea tarjetas exteriores (18px), relleno de 6px y placas de arte interiores (12px) sobre un único centro geométrico en escritorio y móvil de 390px.',
    spec: 'R_outer = 18px · pad = 6px · R_inner = 12px · concentric = true'
  }),
  '5': Object.freeze({
    id: '5',
    category: 'motion',
    categoryEn: 'Motion',
    categoryEs: 'Movimiento',
    kickerEn: 'MOTION · 3 MIN',
    kickerEs: 'MOVIMIENTO · 3 MIN',
    titleEn: 'Scroll-Minimized Floating Toolbars',
    titleEs: 'Barras Flotantes Minimizables al Scroll',
    excerptEn:
      'Hysteresis thresholds prevent jitter while collapsing floating glass docks via pure transform and clip-path on scroll down.',
    excerptEs:
      'Umbrales de histéresis evitan parpadeos al compactar docks flotantes mediante transform y clip-path puros al bajar.',
    metaEn: 'Motion Dispatch 05 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho de Movimiento 05 · Referencia Loupe v1.2.0',
    bodyEn:
      'Floating controls should cede viewport height the moment a reader commits to scrolling, without oscillating on micro-reversals or rubber-band overscroll. A passive scroll listener batched into a single rAF applies a 42px threshold and 10px directional hysteresis, minimizing the glass pill via pure transform scale while emerging a detached circular Back-to-Top orb.',
    bodyEs:
      'Los controles flotantes deben ceder espacio en cuanto el lector avanza por el contenido, sin oscilar ante micro-reversiones ni rebotes de overscroll. Un listener pasivo agrupado en un solo rAF aplica un umbral de 42px e histéresis direccional de 10px, compactando la píldora de cristal con transform puro mientras emerge el orbe circular de volver arriba.',
    spec: 'threshold = 42px · delta = 10px · passive scroll + 1 rAF · CLS = 0'
  }),
  '6': Object.freeze({
    id: '6',
    category: 'spatial',
    categoryEn: 'Spatial',
    categoryEs: 'Espacial',
    kickerEn: 'SPATIAL · 4 MIN',
    kickerEs: 'ESPACIAL · 4 MIN',
    titleEn: 'Single Top-Left Light Physics in Darkroom',
    titleEs: 'Física de Luz Superior Izquierda en Darkroom',
    excerptEn:
      'Directional top-left specular rims and downward cast shadows convey tactile altitude without synthetic neon glow halos.',
    excerptEs:
      'Biselados especulares superior-izquierdos y sombras proyectadas hacia abajo transmiten altitud táctil sin halos neón.',
    metaEn: 'Spatial Dispatch 06 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho Espacial 06 · Referencia Loupe v1.2.0',
    bodyEn:
      'Dark workspaces lose spatial hierarchy when every panel emits symmetrical neon bloom. Loupe anchors a single upper-left directional light vector across all elevation tiers: a hairline 1px specular rim catches the leading edge, pointer-tracked sheen shifts subtly via CSS custom properties, and physically grounded downward cast shadows articulate altitude without muddying contrast.',
    bodyEs:
      'Los espacios oscuros pierden jerarquía cuando cada panel emite resplandor neón simétrico. Loupe fija un único vector de luz superior izquierdo en todos los niveles: un bisel especular de 1px ilumina el borde principal, el brillo sigue al puntero mediante variables CSS y las sombras proyectadas hacia abajo articulan la elevación sin ensuciar el contraste.',
    spec: 'lightOrigin = top-left · 1px specular rim · zero neon bloom'
  }),
  '7': Object.freeze({
    id: '7',
    category: 'optics',
    categoryEn: 'Optics',
    categoryEs: 'Óptica',
    kickerEn: 'OPTICS · 3 MIN',
    kickerEs: 'ÓPTICA · 3 MIN',
    titleEn: 'Hard Blur Budgets & Compositor Layers',
    titleEs: 'Presupuestos Estrictos de Blur y Capas de Compositor',
    excerptEn:
      'Capping active backdrop-filter surfaces at ten per view keeps mobile GPUs locked to 60 fps while elevating floating controls.',
    excerptEs:
      'Limitar las superficies activas con backdrop-filter a diez por vista mantiene las GPUs móviles en 60 fps elevando los controles flotantes.',
    metaEn: 'Optical Dispatch 07 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho Óptico 07 · Referencia Loupe v1.2.0',
    bodyEn:
      'Each backdrop-filter layer demands an extra offscreen GPU sampling pass. Nesting blurred glass inside blurred glass collapses fill-rate on mobile screens and flattens visual hierarchy. Loupe enforces a strict ceiling of 10 active blur surfaces per view—keeping editorial feed cards opaque and crisp while reserving real optical refraction exclusively for floating navigation chrome.',
    bodyEs:
      'Cada capa con backdrop-filter exige una pasada adicional de muestreo en GPU. Anidar cristal desenfocado sobre cristal desenfocado desploma el rendimiento móvil y aplana la jerarquía. Loupe impone un tope estricto de 10 superficies con blur activas por vista, manteniendo las tarjetas editoriales opacas y reservando la refracción real para el cromo flotante.',
    spec: 'maxBlurSurfaces <= 10 · solid content cards · zero glass-on-glass'
  }),
  '8': Object.freeze({
    id: '8',
    category: 'motion',
    categoryEn: 'Motion',
    categoryEs: 'Movimiento',
    kickerEn: 'MOTION · 4 MIN',
    kickerEs: 'MOVIMIENTO · 4 MIN',
    titleEn: 'FLIP Clip-Path Morphing Menus',
    titleEs: 'Menús Morphing con FLIP y Clip-Path',
    excerptEn:
      'Expanding a circular action trigger into a contextual glass menu via inset clip-path preserves focus return and zero layout shift.',
    excerptEs:
      'Expandir un disparador circular hacia un menú contextual de cristal con clip-path inset conserva el foco y cero salto de layout.',
    metaEn: 'Motion Dispatch 08 · Loupe v1.2.0 Reference',
    metaEs: 'Despacho de Movimiento 08 · Referencia Loupe v1.2.0',
    bodyEn:
      'Spatial continuity snaps when contextual popovers teleport into place. Measuring trigger and menu bounds once before animating strictly transform, clip-path inset(), and opacity lets a circular button unfurl directly into its glass sheet with zero reflow. Under prefers-reduced-motion: reduce, the transition resolves instantly while retaining Escape close and exact focus return.',
    bodyEs:
      'La continuidad espacial se rompe cuando un menú contextual aparece de golpe. Medir los límites del disparador y del menú una sola vez antes de animar estrictamente transform, clip-path inset() y opacity permite desplegar la hoja de cristal sin reflow. Bajo prefers-reduced-motion: reduce, se resuelve al instante conservando Escape y el retorno exacto del foco.',
    spec: 'FLIP transform + clip-path · exact focus return · reduced-motion safe'
  })
});

function normalizeSearchText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function safeRaf(fn) {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
  return setTimeout(() => fn(typeof performance !== 'undefined' ? performance.now() : Date.now()), 16);
}

function safeCancelRaf(id) {
  if (!id) return;
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
  else clearTimeout(id);
}

function safeFocus(el) {
  if (!el || typeof el.focus !== 'function') return;
  try {
    el.focus({ preventScroll: true });
  } catch {
    try {
      el.focus();
    } catch {
      // Ignore focus errors in detached environments
    }
  }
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
 * Initializes App 2 — Editorial Scroll Feed ("Optical Dispatch") inside `rootEl`.
 *
 * @param {HTMLElement} rootEl - `#app-panel-feed`
 * @param {object} [ctx] - Shared Lab 1 suite callbacks
 * @returns {{
 *   setSpringPreset: (presetKey: string) => void,
 *   setSpringParams: (params: object) => void,
 *   setRefractScale: (scale: number) => void,
 *   onActivate: () => void,
 *   onDeactivate: () => void,
 *   onLangChange: () => void,
 *   onThemeChange: () => void,
 *   destroy: () => void
 * }}
 */
export function initLabFeed(rootEl, ctx = {}) {
  if (!rootEl || typeof rootEl.querySelector !== 'function') {
    return createNoopController();
  }

  const tr = typeof ctx.t === 'function' ? ctx.t : defaultT;
  const showStagePill = typeof ctx.showStagePill === 'function' ? ctx.showStagePill : () => {};
  const onBlurBudgetChange = typeof ctx.onBlurBudgetChange === 'function' ? ctx.onBlurBudgetChange : () => {};
  const onStretchChange = typeof ctx.onStretchChange === 'function' ? ctx.onStretchChange : () => {};

  // DOM References (frozen showcase.html contract)
  const catBar = rootEl.querySelector('#feed-cat-bar');
  const catTablist = rootEl.querySelector('#feed-cat-tablist');
  const catThumb = rootEl.querySelector('#feed-cat-thumb');
  const countReadout = rootEl.querySelector('#feed-count-readout');

  const searchPanel = rootEl.querySelector('#feed-search-panel');
  const searchInput = rootEl.querySelector('#feed-search-input');
  const searchClearBtn = rootEl.querySelector('#feed-search-clear');

  const feedScroller = rootEl.querySelector('#feed-scroller');
  const cardsGrid = rootEl.querySelector('#feed-cards-grid');
  const emptyStateEl = rootEl.querySelector('#feed-empty-state');

  const bottomBar = rootEl.querySelector('#feed-bottom-bar');
  const tabLatestBtn = rootEl.querySelector('#feed-tab-latest');
  const tabSavedBtn = rootEl.querySelector('#feed-tab-saved');
  const savedCountEl = rootEl.querySelector('#feed-saved-count');
  const tabSearchBtn = rootEl.querySelector('#feed-tab-search');
  const topBtn = rootEl.querySelector('#feed-top-btn');

  const readerEl = rootEl.querySelector('#feed-reader');
  const readerCloseBtn = rootEl.querySelector('#feed-reader-close');
  const readerSaveBtn = rootEl.querySelector('#feed-reader-save');
  const readerSaveLabel = rootEl.querySelector('#feed-reader-save-label');
  const readerKicker = rootEl.querySelector('#feed-reader-kicker');
  const readerTitle = rootEl.querySelector('#feed-reader-title');
  const readerMeta = rootEl.querySelector('#feed-reader-meta');
  const readerBody = rootEl.querySelector('#feed-reader-body');
  const readerSpec = rootEl.querySelector('#feed-reader-spec');
  const readerScroll = readerEl ? readerEl.querySelector('.lg-feed-reader-scroll') : null;

  const topbarWrap = rootEl.querySelector('.lg-feed-topbar-wrap');
  const dockWrap = rootEl.querySelector('.lg-feed-dock-wrap');

  const cardEls = Array.from(rootEl.querySelectorAll('.lg-feed-card[data-feed-id]'));
  const inlineSaveBtns = Array.from(rootEl.querySelectorAll('[data-feed-save], [data-feed-like]'));

  // Internal State
  let currentPreset = typeof ctx.getSpringPreset === 'function' ? ctx.getSpringPreset() || 'snappy' : 'snappy';
  let currentRefractScale = typeof ctx.getRefractScale === 'function' ? Number(ctx.getRefractScale()) || 8 : 8;
  let activeCategory = 'all';
  let activeSort = 'latest';
  let searchQuery = '';
  let searchOpen = false;
  let readerOpen = false;
  let activeArticleId = null;
  let lastOpenerBtn = null;
  let isActive = !rootEl.hidden;
  let destroyed = false;

  const savedIds = new Set();
  const cleanups = [];
  let activeFlipHandle = null;
  let activeEnterAnims = [];
  let activePulseAnim = null;
  let activateRafId = 0;
  let langRafId = 0;

  function isMotionReduced() {
    return currentPreset === 'reduced' || isReducedMotionPreferred();
  }

  function addListener(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  function cancelPendingCardAnims() {
    if (activeFlipHandle) {
      activeFlipHandle.cancel();
      activeFlipHandle = null;
    }
    if (activeEnterAnims.length > 0) {
      for (const anim of activeEnterAnims) {
        try {
          anim.cancel();
        } catch {
          // Ignore already finished animations
        }
      }
      activeEnterAnims = [];
    }
  }

  function pulseSpringScale(el) {
    if (!el || isMotionReduced() || typeof el.animate !== 'function') return;
    if (activePulseAnim) {
      try {
        activePulseAnim.cancel();
      } catch {
        // Ignore
      }
      activePulseAnim = null;
    }
    try {
      activePulseAnim = el.animate(
        [
          { transform: 'scale3d(1, 1, 1)' },
          { transform: 'scale3d(0.91, 0.91, 1)', offset: 0.25 },
          { transform: 'scale3d(1.1, 1.1, 1)', offset: 0.62 },
          { transform: 'scale3d(1, 1, 1)' }
        ],
        {
          duration: 260,
          easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
          fill: 'none'
        }
      );
    } catch {
      activePulseAnim = null;
    }
  }

  function getDispatch(id) {
    const key = String(id || '');
    return DISPATCHES[key] || null;
  }

  function getCategoryLabel(cat) {
    if (cat === 'optics') return tr('Optics', 'Óptica');
    if (cat === 'motion') return tr('Motion', 'Movimiento');
    if (cat === 'spatial') return tr('Spatial', 'Espacial');
    return tr('All', 'Todas');
  }

  function syncCardDomCopy() {
    for (const card of cardEls) {
      const dispatch = getDispatch(card.dataset.feedId);
      if (!dispatch) continue;
      const kickerEl = card.querySelector('.lg-feed-card-kicker');
      const titleEl = card.querySelector('.lg-feed-card-title');
      const excerptEl = card.querySelector('.lg-feed-card-excerpt');
      if (kickerEl) kickerEl.textContent = tr(dispatch.kickerEn, dispatch.kickerEs);
      if (titleEl) titleEl.textContent = tr(dispatch.titleEn, dispatch.titleEs);
      if (excerptEl) excerptEl.textContent = tr(dispatch.excerptEn, dispatch.excerptEs);
    }
  }

  function syncSavedBadges() {
    if (savedCountEl) {
      savedCountEl.textContent = String(savedIds.size);
    }
    for (const card of cardEls) {
      const id = card.dataset.feedId || '';
      const isSaved = savedIds.has(id);
      card.dataset.saved = isSaved ? 'true' : 'false';
      card.classList.toggle('is-saved', isSaved);
    }
    for (const btn of inlineSaveBtns) {
      const id = btn.dataset.feedSave || btn.dataset.feedLike || btn.closest('.lg-feed-card')?.dataset.feedId || '';
      const isSaved = savedIds.has(id);
      btn.setAttribute('aria-pressed', String(isSaved));
      btn.classList.toggle('is-saved', isSaved);
    }
  }

  function syncReaderSaveButton() {
    if (!readerSaveBtn || !activeArticleId) return;
    const isSaved = savedIds.has(activeArticleId);
    readerSaveBtn.setAttribute('aria-pressed', String(isSaved));
    readerSaveBtn.classList.toggle('is-saved', isSaved);

    const iconSvg = readerSaveBtn.querySelector('svg');
    if (iconSvg) {
      iconSvg.setAttribute('fill', isSaved ? 'currentColor' : 'none');
    }

    if (readerSaveLabel) {
      readerSaveLabel.textContent = isSaved ? tr('Saved', 'Guardado') : tr('Save', 'Guardar');
    }
  }

  function populateReader(id) {
    const dispatch = getDispatch(id);
    if (!dispatch) return;
    if (readerKicker) readerKicker.textContent = tr(dispatch.kickerEn, dispatch.kickerEs);
    if (readerTitle) readerTitle.textContent = tr(dispatch.titleEn, dispatch.titleEs);
    if (readerMeta) readerMeta.textContent = tr(dispatch.metaEn, dispatch.metaEs);
    if (readerBody) readerBody.textContent = tr(dispatch.bodyEn, dispatch.bodyEs);
    if (readerSpec) readerSpec.textContent = dispatch.spec;
    syncReaderSaveButton();
  }

  function cardMatchesFilter(card) {
    const id = card.dataset.feedId || '';
    const category = card.dataset.feedCategory || '';
    if (activeCategory !== 'all' && category !== activeCategory) {
      return false;
    }
    if (activeSort === 'saved' && !savedIds.has(id)) {
      return false;
    }
    if (searchQuery) {
      const dispatch = getDispatch(id);
      const haystack = dispatch
        ? normalizeSearchText(
            [
              dispatch.titleEn,
              dispatch.titleEs,
              dispatch.kickerEn,
              dispatch.kickerEs,
              dispatch.excerptEn,
              dispatch.excerptEs,
              dispatch.category,
              dispatch.categoryEn,
              dispatch.categoryEs,
              dispatch.spec
            ].join(' ')
          )
        : normalizeSearchText(card.textContent);
      if (!haystack.includes(searchQuery)) {
        return false;
      }
    }
    return true;
  }

  function updateCountAndEmptyState(visibleCount) {
    if (countReadout) {
      countReadout.textContent =
        visibleCount === 1
          ? tr('1 dispatch', '1 despacho')
          : `${visibleCount} ${tr('dispatches', 'despachos')}`;
    }

    if (emptyStateEl) {
      emptyStateEl.hidden = visibleCount > 0;
      if (visibleCount === 0) {
        if (activeSort === 'saved' && savedIds.size === 0 && !searchQuery) {
          emptyStateEl.textContent = tr(
            'No saved dispatches yet. Open any card and tap Save to bookmark it.',
            'Aún no hay despachos guardados. Abre cualquier tarjeta y pulsa Guardar para añadirla.'
          );
        } else if (searchQuery && searchInput && searchInput.value.trim()) {
          const rawQuery = searchInput.value.trim();
          emptyStateEl.textContent = tr(
            `No dispatches match “${rawQuery}”.`,
            `Ningún despacho coincide con «${rawQuery}».`
          );
        } else {
          emptyStateEl.textContent = tr(
            'No dispatches match this filter yet.',
            'Ningún despacho coincide aún con este filtro.'
          );
        }
      }
    }
  }

  let scrollMinCtrl = null;

  function applyFeedFilter({ animate = true, announce = false } = {}) {
    if (destroyed) return 0;
    cancelPendingCardAnims();

    const stayingCards = [];
    const enteringCards = [];
    const nextVisibility = new Map();
    let visibleCount = 0;

    for (const card of cardEls) {
      const wasVisible = !card.hidden;
      const willBeVisible = cardMatchesFilter(card);
      nextVisibility.set(card, willBeVisible);
      if (willBeVisible) {
        visibleCount += 1;
        if (wasVisible) stayingCards.push(card);
        else enteringCards.push(card);
      }
    }

    const mutateDom = () => {
      for (const card of cardEls) {
        card.hidden = !nextVisibility.get(card);
      }
    };

    const shouldAnimate = animate && isActive && !isMotionReduced();
    if (shouldAnimate && stayingCards.length > 0) {
      activeFlipHandle = runFlipTransition(stayingCards, mutateDom, {
        duration: currentPreset === 'fluid' ? 320 : 250,
        reducedMotion: false
      });
    } else {
      mutateDom();
    }

    // Subtle compositor-only entrance for newly revealed cards (avoids viewport-origin FLIP jump)
    if (shouldAnimate && enteringCards.length > 0) {
      const enterDuration = currentPreset === 'fluid' ? 240 : 185;
      enteringCards.forEach((card, idx) => {
        if (typeof card.animate !== 'function') return;
        try {
          const anim = card.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 8px, 0) scale(0.985)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
            ],
            {
              duration: enterDuration,
              delay: Math.min(idx * 24, 96),
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'backwards'
            }
          );
          activeEnterAnims.push(anim);
        } catch {
          // Ignore animation errors in unsupported environments
        }
      });
    }

    updateCountAndEmptyState(visibleCount);

    if (scrollMinCtrl) {
      scrollMinCtrl.refresh();
    }

    if (announce) {
      const catLabel = getCategoryLabel(activeCategory);
      const countText =
        visibleCount === 1
          ? tr('1 dispatch', '1 despacho')
          : `${visibleCount} ${tr('dispatches', 'despachos')}`;
      showStagePill(`${catLabel} · ${countText}`, { tone: 'neutral' });
    }

    return visibleCount;
  }

  function setBackgroundInert(inertState) {
    const val = Boolean(inertState);
    if (feedScroller) feedScroller.inert = val;
    if (topbarWrap) topbarWrap.inert = val;
    if (searchPanel) searchPanel.inert = val;
    if (dockWrap) dockWrap.inert = val;
  }

  function openReader(articleId, openerBtn) {
    const dispatch = getDispatch(articleId);
    if (!dispatch || !readerEl) return;

    activeArticleId = dispatch.id;
    lastOpenerBtn = openerBtn || rootEl.querySelector(`[data-feed-open="${dispatch.id}"]`);
    readerOpen = true;

    populateReader(dispatch.id);
    if (readerScroll) readerScroll.scrollTop = 0;

    setBackgroundInert(true);
    readerEl.hidden = false;
    readerEl.inert = false;
    rootEl.dataset.readerOpen = 'true';

    if (readerCloseBtn) {
      safeFocus(readerCloseBtn);
    }
  }

  function closeReader({ restoreFocus = true } = {}) {
    if (!readerOpen && (!readerEl || readerEl.hidden)) return;
    readerOpen = false;

    if (readerEl) {
      readerEl.hidden = true;
      readerEl.inert = true;
    }
    setBackgroundInert(false);
    rootEl.dataset.readerOpen = 'false';

    if (restoreFocus && isActive) {
      const targetBtn =
        lastOpenerBtn &&
        lastOpenerBtn.isConnected &&
        !lastOpenerBtn.closest('[hidden]')
          ? lastOpenerBtn
          : activeSort === 'saved' && tabSavedBtn
            ? tabSavedBtn
            : feedScroller;
      safeFocus(targetBtn);
    }
  }

  function setSavedState(articleId, nextSaved, { announce = true, fromUndo = false, pulseEl = null } = {}) {
    const dispatch = getDispatch(articleId);
    if (!dispatch) return;

    const alreadySaved = savedIds.has(dispatch.id);
    const shouldSave = Boolean(nextSaved);
    if (alreadySaved === shouldSave) return;

    if (shouldSave) {
      savedIds.add(dispatch.id);
    } else {
      savedIds.delete(dispatch.id);
    }

    syncSavedBadges();
    if (activeArticleId === dispatch.id) {
      syncReaderSaveButton();
    }
    if (pulseEl) {
      pulseSpringScale(pulseEl);
    }

    if (activeSort === 'saved') {
      applyFeedFilter({ animate: !readerOpen, announce: false });
    }

    if (announce) {
      const title = tr(dispatch.titleEn, dispatch.titleEs);
      if (fromUndo) {
        showStagePill(
          shouldSave
            ? tr(`Restored “${title}”`, `Restaurado «${title}»`)
            : tr(`Undid save · ${title}`, `Guardado deshecho · ${title}`),
          { tone: 'neutral' }
        );
      } else if (shouldSave) {
        showStagePill(tr(`Saved “${title}”`, `Guardado «${title}»`), {
          tone: 'success',
          actionLabel: tr('Undo', 'Deshacer'),
          onAction: () => {
            if (!destroyed) {
              setSavedState(dispatch.id, false, { announce: true, fromUndo: true, pulseEl: readerOpen ? readerSaveBtn : null });
            }
          }
        });
      } else {
        showStagePill(tr(`Removed “${title}”`, `Eliminado «${title}»`), {
          tone: 'neutral',
          actionLabel: tr('Undo', 'Deshacer'),
          onAction: () => {
            if (!destroyed) {
              setSavedState(dispatch.id, true, { announce: true, fromUndo: true, pulseEl: readerOpen ? readerSaveBtn : null });
            }
          }
        });
      }
    }
  }

  function setSortMode(nextSort, { announce = true } = {}) {
    const normalized = nextSort === 'saved' ? 'saved' : 'latest';
    activeSort = normalized;

    if (tabLatestBtn) {
      const latestActive = activeSort === 'latest';
      tabLatestBtn.setAttribute('aria-pressed', String(latestActive));
      tabLatestBtn.classList.toggle('active', latestActive);
    }
    if (tabSavedBtn) {
      const savedActive = activeSort === 'saved';
      tabSavedBtn.setAttribute('aria-pressed', String(savedActive));
      tabSavedBtn.classList.toggle('active', savedActive);
    }

    const count = applyFeedFilter({ animate: true, announce: false });
    if (feedScroller && feedScroller.scrollTop > 0) {
      feedScroller.scrollTop = 0;
    }
    if (scrollMinCtrl) {
      scrollMinCtrl.expand();
      scrollMinCtrl.refresh();
    }

    if (announce) {
      const label =
        activeSort === 'saved'
          ? tr(`Saved dispatches · ${count}`, `Despachos guardados · ${count}`)
          : tr(`Latest dispatches · ${count}`, `Últimos despachos · ${count}`);
      showStagePill(label, { tone: 'neutral' });
    }
  }

  function openSearch() {
    if (!searchPanel) return;
    searchOpen = true;
    searchPanel.hidden = false;
    searchPanel.inert = readerOpen;
    if (tabSearchBtn) {
      tabSearchBtn.setAttribute('aria-expanded', 'true');
      tabSearchBtn.classList.add('active');
    }
    if (scrollMinCtrl) {
      scrollMinCtrl.expand();
    }
    if (searchInput) {
      safeFocus(searchInput);
      if (typeof searchInput.select === 'function' && searchInput.value) {
        searchInput.select();
      }
    }
    onBlurBudgetChange();
  }

  function closeSearch({ restoreFocus = false, clearQuery = false } = {}) {
    if (!searchPanel) return;
    const hadQuery = Boolean(searchQuery || (searchInput && searchInput.value));
    if (clearQuery && hadQuery) {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      applyFeedFilter({ animate: isActive && !readerOpen, announce: false });
    }
    if (!searchOpen && searchPanel.hidden) return;
    searchOpen = false;
    searchPanel.hidden = true;
    if (tabSearchBtn) {
      tabSearchBtn.setAttribute('aria-expanded', 'false');
      tabSearchBtn.classList.remove('active');
    }
    if (restoreFocus && isActive && !readerOpen) {
      safeFocus(tabSearchBtn);
    }
    onBlurBudgetChange();
  }

  // --------------------------------------------------------------------------
  // 1. Floating Top Liquid Glass Category Bar (`createSlidingLens`)
  // --------------------------------------------------------------------------
  const catLensCtrl = createSlidingLens({
    container: catTablist,
    lensElement: catThumb,
    itemSelector: '[role="tab"]',
    activeAttr: 'aria-selected',
    preset: currentPreset,
    enableDrag: true,
    onChange: ({ element }) => {
      const nextCat = element?.dataset?.feedCat || 'all';
      if (nextCat !== activeCategory) {
        activeCategory = nextCat;
        applyFeedFilter({ animate: true, announce: true });
      }
    },
    onPhysicsFrame: ({ stretchX, active }) => {
      onStretchChange(active ? stretchX : 1);
    }
  });
  cleanups.push(() => catLensCtrl.destroy());

  if (typeof ctx.getSpringParams === 'function' && currentPreset !== 'reduced') {
    const initialParams = ctx.getSpringParams();
    if (initialParams && Number.isFinite(initialParams.stiffness) && initialParams.stiffness > 0) {
      catLensCtrl.setSpringParams(initialParams);
    }
  }

  // --------------------------------------------------------------------------
  // 2. Scroll-Minimize Bottom Toolbar + Emerging Back-to-Top Orb
  // --------------------------------------------------------------------------
  scrollMinCtrl = attachScrollMinimize({
    scroller: feedScroller,
    bar: bottomBar,
    backToTop: topBtn,
    thresholdPx: 42,
    deltaPx: 10,
    onStateChange: ({ minimized }) => {
      if (bottomBar) {
        bottomBar.dataset.state = minimized ? 'minimized' : 'expanded';
      }
    }
  });
  cleanups.push(() => scrollMinCtrl.destroy());

  // Tapping or focusing a minimized bottom bar smoothly expands it
  addListener(bottomBar, 'pointerdown', () => {
    if (bottomBar && bottomBar.dataset.minimized === 'true') {
      scrollMinCtrl.expand();
    }
  });
  addListener(bottomBar, 'click', () => {
    if (bottomBar && bottomBar.dataset.minimized === 'true') {
      scrollMinCtrl.expand();
    }
  });
  addListener(bottomBar, 'focusin', () => {
    if (bottomBar && bottomBar.dataset.minimized === 'true') {
      scrollMinCtrl.expand();
    }
  });

  // Back-to-top orb: keep focus valid if activated via keyboard and orb hides at top
  addListener(topBtn, 'click', () => {
    if (typeof document !== 'undefined' && document.activeElement === topBtn) {
      safeFocus(feedScroller);
    }
  });

  // --------------------------------------------------------------------------
  // 3. Sort Tabs (Latest / Saved) & Inline Search Panel
  // --------------------------------------------------------------------------
  addListener(tabLatestBtn, 'click', () => {
    if (activeSort !== 'latest') {
      setSortMode('latest', { announce: true });
    } else if (feedScroller && feedScroller.scrollTop > 0) {
      if (typeof feedScroller.scrollTo === 'function') {
        feedScroller.scrollTo({ top: 0, behavior: isMotionReduced() ? 'auto' : 'smooth' });
      } else {
        feedScroller.scrollTop = 0;
      }
      scrollMinCtrl.expand();
    }
  });

  addListener(tabSavedBtn, 'click', () => {
    setSortMode('saved', { announce: true });
  });

  addListener(tabSearchBtn, 'click', () => {
    if (searchOpen) {
      closeSearch({ restoreFocus: false, clearQuery: false });
    } else {
      openSearch();
    }
  });

  addListener(searchInput, 'input', () => {
    const nextQuery = normalizeSearchText(searchInput.value);
    if (nextQuery !== searchQuery) {
      searchQuery = nextQuery;
      applyFeedFilter({ animate: true, announce: false });
    }
  });

  addListener(searchInput, 'keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeSearch({ restoreFocus: true, clearQuery: true });
    }
  });

  addListener(searchClearBtn, 'click', () => {
    if (searchInput && searchInput.value.trim()) {
      searchInput.value = '';
      searchQuery = '';
      applyFeedFilter({ animate: true, announce: false });
      safeFocus(searchInput);
    } else {
      closeSearch({ restoreFocus: true, clearQuery: true });
    }
  });

  // --------------------------------------------------------------------------
  // 4. Card Clicks, Optional Inline Save/Like Buttons & Inline Article Reader
  // --------------------------------------------------------------------------
  addListener(cardsGrid, 'click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const inlineSaveTrigger = target.closest('[data-feed-save], [data-feed-like]');
    if (inlineSaveTrigger && cardsGrid.contains(inlineSaveTrigger)) {
      event.preventDefault();
      event.stopPropagation();
      const id =
        inlineSaveTrigger.dataset.feedSave ||
        inlineSaveTrigger.dataset.feedLike ||
        inlineSaveTrigger.closest('.lg-feed-card')?.dataset.feedId;
      if (id) {
        setSavedState(id, !savedIds.has(id), { announce: true, pulseEl: inlineSaveTrigger });
      }
      return;
    }

    const openBtn = target.closest('[data-feed-open]');
    if (!openBtn || !cardsGrid.contains(openBtn)) return;
    const id = openBtn.dataset.feedOpen;
    if (id) {
      openReader(id, openBtn);
    }
  });

  addListener(readerCloseBtn, 'click', () => {
    closeReader({ restoreFocus: true });
  });

  addListener(readerSaveBtn, 'click', () => {
    if (!activeArticleId) return;
    const nextSaved = !savedIds.has(activeArticleId);
    setSavedState(activeArticleId, nextSaved, { announce: true, pulseEl: readerSaveBtn });
  });

  // Escape closes active reader (highest priority) or active search panel
  addListener(typeof document !== 'undefined' ? document : null, 'keydown', (event) => {
    if (destroyed || !isActive || event.key !== 'Escape') return;
    if (readerOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeReader({ restoreFocus: true });
    } else if (searchOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeSearch({ restoreFocus: true, clearQuery: true });
    }
  });

  // --------------------------------------------------------------------------
  // 5. Specular Tilt & Tactile Press Primitives
  // --------------------------------------------------------------------------
  if (catBar) {
    const tiltTop = attachSpecularTilt(catBar, { maxShift: 14 });
    cleanups.push(() => tiltTop.destroy());
  }
  if (bottomBar) {
    const tiltBottom = attachSpecularTilt(bottomBar, { maxShift: 14 });
    cleanups.push(() => tiltBottom.destroy());
  }

  const tactileTargets = [
    tabLatestBtn,
    tabSavedBtn,
    tabSearchBtn,
    readerCloseBtn,
    readerSaveBtn,
    searchClearBtn,
    ...inlineSaveBtns
  ];
  for (const btn of tactileTargets) {
    if (!btn) continue;
    const pressHandle = attachTactilePress(btn, {
      pressScale: 0.96,
      pressDuration: 80,
      releaseDuration: 180
    });
    cleanups.push(() => pressHandle.destroy());
  }

  // Initial sync (safe when panel starts hidden)
  rootEl.dataset.springPreset = currentPreset;
  rootEl.dataset.refractScale = String(currentRefractScale);
  rootEl.dataset.readerOpen = 'false';
  syncCardDomCopy();
  syncSavedBadges();
  applyFeedFilter({ animate: false, announce: false });

  return {
    setSpringPreset(presetKey) {
      if (destroyed) return;
      currentPreset = presetKey || 'snappy';
      rootEl.dataset.springPreset = currentPreset;
      catLensCtrl.setPreset(currentPreset);
    },

    setSpringParams(params = {}) {
      if (destroyed) return;
      if (params && Number.isFinite(params.stiffness) && params.stiffness > 0) {
        catLensCtrl.setSpringParams(params);
      }
    },

    setRefractScale(scale) {
      if (destroyed) return;
      const numeric = Number(scale);
      if (Number.isFinite(numeric)) {
        currentRefractScale = numeric;
        rootEl.dataset.refractScale = String(numeric);
      }
    },

    onActivate() {
      if (destroyed) return;
      isActive = true;
      syncCardDomCopy();
      syncSavedBadges();
      updateCountAndEmptyState(cardEls.filter((c) => !c.hidden).length);
      catLensCtrl.syncLayout();
      scrollMinCtrl.refresh();

      safeCancelRaf(activateRafId);
      activateRafId = safeRaf(() => {
        activateRafId = 0;
        if (destroyed || !isActive) return;
        catLensCtrl.syncLayout();
        if (!feedScroller || feedScroller.scrollTop <= 16) {
          scrollMinCtrl.refresh();
        }
      });
    },

    onDeactivate() {
      if (destroyed) return;
      isActive = false;
      safeCancelRaf(activateRafId);
      activateRafId = 0;
      safeCancelRaf(langRafId);
      langRafId = 0;
      cancelPendingCardAnims();
      closeReader({ restoreFocus: false });
      closeSearch({ restoreFocus: false, clearQuery: false });
      onStretchChange(1);
    },

    onLangChange() {
      if (destroyed) return;
      syncCardDomCopy();
      updateCountAndEmptyState(cardEls.filter((c) => !c.hidden).length);
      if (activeArticleId) {
        populateReader(activeArticleId);
      }
      if (isActive) {
        safeCancelRaf(langRafId);
        langRafId = safeRaf(() => {
          langRafId = 0;
          if (!destroyed && isActive) {
            catLensCtrl.syncLayout();
          }
        });
      }
    },

    onThemeChange() {
      if (destroyed || !isActive) return;
      catLensCtrl.syncLayout();
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      isActive = false;
      safeCancelRaf(activateRafId);
      activateRafId = 0;
      safeCancelRaf(langRafId);
      langRafId = 0;
      cancelPendingCardAnims();
      if (activePulseAnim) {
        try {
          activePulseAnim.cancel();
        } catch {
          // Ignore
        }
        activePulseAnim = null;
      }
      setBackgroundInert(false);
      if (readerEl) {
        readerEl.hidden = true;
        readerEl.inert = true;
      }
      for (const cleanup of cleanups) {
        try {
          cleanup();
        } catch {
          // Ignore cleanup errors
        }
      }
      cleanups.length = 0;
    }
  };
}
