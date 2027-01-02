/**
 * Loupe v1.2.0 — Main Landing Page Interactive Engine
 * ("Industrial Ice-Glass & Liquid Lens Motion")
 * Delegates shared single-DOM header, theme, text-size, Loupe Mode, Command
 * Palette, and EN/ES i18n to scripts/loupe-chrome.js; integrates the 3D UI
 * Material Bench (landing-3d.js), sliding Liquid Lens (liquid-lens.js),
 * calibrated motion primitives (loupe-motion.js), Live DOM & Custom Code
 * Auditor (loupe-auditor.js), scrollspy nav, and SVG checkmark copy morphs.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { t } from './loupe-i18n.js';
import { INDEX_ES } from './i18n-es.js';
import { runLoupeDomAudit, auditHtmlSource, auditCssSource } from './loupe-auditor.js';
import { initLoupeStage, initBento3DTilt } from './landing-3d.js';
import { createSlidingLens } from './liquid-lens.js';
import {
  observeScrollReveal,
  animateCounter,
  attachCopyMorph,
  attachTactilePress,
  isReducedMotionPreferred
} from './loupe-motion.js';

const SIMULATED_SLOP_SVG_URI =
  "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20160%20100'%3E%3Crect%20width='160'%20height='100'%20fill='%23dce7f2'/%3E%3C/svg%3E";

const CUSTOM_SAMPLES = {
  html: {
    slop: `<section class="hero-demo">
  <span class="badge">✨ AI-Powered Platform</span>
  <h1 style="background-image: linear-gradient(90deg, #6366f1, #a855f7); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
    Launch faster 🚀
  </h1>
  <h4>Skipped heading hierarchy</h4>
  <label for="non-labelable-box">Status summary</label>
  <div id="non-labelable-box" style="border-left: 4px solid #3b82f6; box-shadow: 0 0 28px rgba(99, 102, 241, 0.55);">
    Welcome back! Here's what's happening today.
  </div>
  <img src="hero.png" alt="Missing dimensions" />
  <ul>
    <li>Order #402 <span class="status-badge">Delivered</span> <a href="/orders/402">View</a></li>
  </ul>
  <a href="#">Dead link</a>
</section>`,
    clean: `<section class="feature-card" aria-labelledby="feature-heading">
  <h2 id="feature-heading">Optical Calibration</h2>
  <p>Solid high-contrast typography over a matte machined surface with reserved media geometry.</p>
  <figure>
    <img src="lens-bench.svg" alt="Biconvex optical lens calibration diagram" width="640" height="360" />
  </figure>
  <form>
    <label for="target-ior">Refractive index (IOR)</label>
    <input id="target-ior" type="text" inputmode="decimal" placeholder="1.52" />
    <button type="submit" class="btn-primary">Apply calibration</button>
  </form>
</section>`
  },
  css: {
    slop: `.hero-heading {
  background-image: linear-gradient(90deg, #6366f1, #a855f7);
  -webkit-background-clip: text;
  background-clip: text;
}

.feature-card {
  min-height: 100vh;
  border-left: 4px solid #3b82f6;
  box-shadow: 0 0 32px rgba(99, 102, 241, 0.6);
}

.feature-card:hover {
  transform: translateY(-2px);
}

.morph-menu {
  transition: width 260ms ease, height 260ms ease;
}`,
    clean: `.optical-card {
  min-height: 100dvh;
  background: var(--bg-surface-solid);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-outer);
  box-shadow: var(--specular-rim), var(--shadow-convex);
  transition: transform 180ms var(--spring-snappy);
}

.morph-menu {
  transition: transform 240ms var(--spring-fluid), clip-path 240ms var(--spring-fluid), opacity 180ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .optical-card:hover {
    transform: translate3d(0, -1px, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .optical-card,
  .morph-menu {
    transition: none;
    transform: none;
  }
}`
  }
};

function emitToast(message, tone = 'info', extra = {}) {
  if (!message) return;
  window.dispatchEvent(
    new CustomEvent('loupe:toast', {
      detail: { message, tone, ...extra }
    })
  );
}

function createCopyMorphTarget(btn) {
  const labelEl = btn?.querySelector('.copy-btn-label');
  if (!labelEl) return btn;
  return {
    addEventListener: (...args) => btn.addEventListener(...args),
    removeEventListener: (...args) => btn.removeEventListener(...args),
    classList: btn.classList,
    dataset: btn.dataset,
    get textContent() {
      return labelEl.textContent;
    },
    set textContent(val) {
      labelEl.textContent = val;
    }
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const cleanupTasks = [];

  // ==========================================================================
  // 1. Shared Chrome (Single-<nav>, Persistent Theme, Font Size & EN/ES i18n)
  // ==========================================================================
  let playgroundLensCtrl = null;
  let lastAuditState = null;

  initLoupeChrome({
    pageI18n: INDEX_ES,
    onFontChange: () => requestAnimationFrame(() => playgroundLensCtrl?.syncLayout?.()),
    onLangChange: () => {
      syncDynamicStrings();
      requestAnimationFrame(() => playgroundLensCtrl?.syncLayout?.());
    }
  });

  // ==========================================================================
  // 2. 3D UI Material Bench + Live Hero IOR Chip Sync + Bento Tilt
  // ==========================================================================
  const cleanup3D = initLoupeStage('hero-3d-stage');
  if (typeof cleanup3D === 'function') {
    cleanupTasks.push(cleanup3D);
  }
  initBento3DTilt();

  const heroIorValueEl = document.getElementById('hero-ior-value');
  const stageIorSlider = document.getElementById('stage-ior-slider');
  const stageIorOutput = document.getElementById('stage-ior-value');

  if (heroIorValueEl && stageIorSlider) {
    const syncHeroIor = () => {
      const numeric = parseFloat(stageIorSlider.value);
      if (Number.isFinite(numeric)) {
        heroIorValueEl.textContent = numeric.toFixed(2);
      } else if (stageIorOutput && stageIorOutput.textContent) {
        heroIorValueEl.textContent = stageIorOutput.textContent.trim();
      }
    };

    stageIorSlider.addEventListener('input', syncHeroIor);
    stageIorSlider.addEventListener('change', syncHeroIor);
    cleanupTasks.push(() => {
      stageIorSlider.removeEventListener('input', syncHeroIor);
      stageIorSlider.removeEventListener('change', syncHeroIor);
    });

    if (stageIorOutput && typeof MutationObserver === 'function') {
      const iorObserver = new MutationObserver(() => {
        const raw = (stageIorOutput.textContent || '').trim();
        if (raw) heroIorValueEl.textContent = raw;
      });
      iorObserver.observe(stageIorOutput, {
        childList: true,
        characterData: true,
        subtree: true
      });
      cleanupTasks.push(() => iorObserver.disconnect());
    }

    syncHeroIor();
  }

  // ==========================================================================
  // 3. Calibrated Motion Choreography (loupe-motion.js)
  // ==========================================================================
  const revealGroups = [
    { selector: '.bento-card', staggerMs: 55, maxDelayMs: 220, distancePx: 12 },
    { selector: '.kpi-card', staggerMs: 65, maxDelayMs: 195, distancePx: 12 },
    { selector: '.prompt-card', staggerMs: 55, maxDelayMs: 220, distancePx: 12 },
    { selector: '.install-step', staggerMs: 50, maxDelayMs: 200, distancePx: 10 }
  ];

  revealGroups.forEach(({ selector, staggerMs, maxDelayMs, distancePx }) => {
    const nodes = document.querySelectorAll(selector);
    if (nodes.length > 0) {
      const ctrl = observeScrollReveal(nodes, { staggerMs, maxDelayMs, distancePx });
      cleanupTasks.push(() => ctrl.destroy());
    }
  });

  const tactileTargets = document.querySelectorAll(
    '.hero-cta-group .btn-island, .hero-cta-group .btn-secondary, .btn-material-chip, .bench-light-btn, .toggle-switch-btn, .console-mode-btn, .custom-preset-btn, .terminal-copy-btn'
  );
  tactileTargets.forEach((el) => {
    const pressCtrl = attachTactilePress(el, {
      pressScale: 0.97,
      pressDuration: 80,
      releaseDuration: 180
    });
    cleanupTasks.push(() => pressCtrl.destroy());
  });

  // KPI Counters in #quality (run once on viewport intersection; instant on reduced-motion)
  const kpiSection = document.querySelector('.kpi-cards-row');
  const kpiValueEls = Array.from(document.querySelectorAll('.kpi-value[data-counter-to]'));
  const activeCounters = [];
  let kpisAnimated = false;

  function triggerKpiCounters() {
    if (kpisAnimated) return;
    kpisAnimated = true;
    kpiValueEls.forEach((el) => {
      const from = parseFloat(el.getAttribute('data-counter-from') || '0');
      const to = parseFloat(el.getAttribute('data-counter-to') || '0');
      const decimals = parseInt(el.getAttribute('data-counter-decimals') || '0', 10);
      const suffix = el.getAttribute('data-counter-suffix') || '';
      const safeTo = Number.isFinite(to) ? to : 0;
      if (safeTo === 0) {
        el.textContent = `0${suffix}`;
        return;
      }
      const counter = animateCounter(el, {
        from: Number.isFinite(from) ? from : 0,
        to: safeTo,
        decimals: Number.isFinite(decimals) ? decimals : 0,
        suffix,
        duration: 380,
        locale: 'en-US'
      });
      activeCounters.push(counter);
    });
  }

  if (kpiSection && kpiValueEls.length > 0) {
    if (isReducedMotionPreferred() || typeof IntersectionObserver !== 'function') {
      triggerKpiCounters();
    } else {
      const kpiObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerKpiCounters();
            kpiObserver.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      kpiObserver.observe(kpiSection);
      cleanupTasks.push(() => kpiObserver.disconnect());
    }
  }
  cleanupTasks.push(() => {
    activeCounters.forEach((c) => c?.cancel?.());
  });

  // ==========================================================================
  // 4. Scrollspy Active Nav State (#architecture, #playground, #live-auditor, #quality)
  // ==========================================================================
  const spySectionIds = ['architecture', 'playground', 'live-auditor', 'quality'];
  const spyNavLinks = new Map();
  spySectionIds.forEach((id) => {
    const link = document.querySelector(`#primary-nav .nav-link[href="#${id}"]`);
    if (link) spyNavLinks.set(id, link);
  });

  let currentSpyId = null;
  function setActiveSpySection(activeId) {
    if (currentSpyId === activeId) return;
    currentSpyId = activeId;
    spyNavLinks.forEach((link, id) => {
      const active = id === activeId;
      link.classList.toggle('is-active-section', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else if (link.getAttribute('aria-current') === 'location') {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (spyNavLinks.size > 0 && typeof IntersectionObserver === 'function') {
    const visibleRatios = new Map();
    const observedSections = ['hero', ...spySectionIds]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = null;
        let bestRatio = 0;
        for (const id of spySectionIds) {
          const ratio = visibleRatios.get(id) || 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId && bestRatio > 0.08) {
          setActiveSpySection(bestId);
        } else if ((visibleRatios.get('hero') || 0) > 0.35) {
          setActiveSpySection(null);
        }
      },
      {
        rootMargin: '-18% 0px -48% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75]
      }
    );

    observedSections.forEach((sec) => spyObserver.observe(sec));
    cleanupTasks.push(() => spyObserver.disconnect());
  }

  // ==========================================================================
  // 5. Playground: WAI-ARIA Tabs + Sliding Liquid Lens (60 fps Compositor)
  // ==========================================================================
  const playgroundTablist = document.getElementById('playground-tablist');
  const playgroundLensEl = document.getElementById('playground-lens');
  const playgroundTabs = Array.from(document.querySelectorAll('.playground-tab-btn'));
  const playgroundPanels = Array.from(document.querySelectorAll('.playground-panel'));

  function syncPlaygroundPanels(targetTab) {
    if (!targetTab) return;
    const targetId = targetTab.getAttribute('aria-controls') || targetTab.getAttribute('data-tab');

    playgroundTabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });

    playgroundPanels.forEach((panel) => {
      const active = panel.id === targetId;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
  }

  if (playgroundTablist && playgroundLensEl && playgroundTabs.length > 0) {
    playgroundLensCtrl = createSlidingLens({
      container: playgroundTablist,
      itemSelector: '.playground-tab-btn',
      lensElement: playgroundLensEl,
      activeAttr: 'aria-selected',
      preset: 'snappy',
      enableDrag: true,
      onChange: (payload) => {
        const idx = typeof payload === 'number' ? payload : payload?.index;
        if (typeof idx === 'number' && playgroundTabs[idx]) {
          syncPlaygroundPanels(playgroundTabs[idx]);
        }
      }
    });
    playgroundTablist.classList.add('has-sliding-lens');
    cleanupTasks.push(() => playgroundLensCtrl?.destroy?.());
  } else {
    playgroundTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        syncPlaygroundPanels(tab);
      });

      tab.addEventListener('keydown', (event) => {
        if (playgroundTabs.length === 0) return;
        let nextIndex = null;

        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % playgroundTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + playgroundTabs.length) % playgroundTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = playgroundTabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          syncPlaygroundPanels(playgroundTabs[nextIndex]);
          playgroundTabs[nextIndex].focus();
        }
      });
    });
  }

  // ==========================================================================
  // 6. Playground Panel 1: "UI Slop vs. Loupe v1.2 Standard" + Roving Nav
  // ==========================================================================
  const btnUnslopBad = document.getElementById('toggle-unslop-bad');
  const btnUnslopGood = document.getElementById('toggle-unslop-good');
  const unslopViewBad = document.getElementById('unslop-view-bad');
  const unslopViewGood = document.getElementById('unslop-view-good');
  const unslopNotes = document.getElementById('unslop-notes-text');
  const unslopDetailReadout = document.getElementById('unslop-row-detail');
  const unslopRowBtns = Array.from(document.querySelectorAll('.unslop-row-btn'));
  let unslopMode = 'good';
  let slopMiniClicked = false;

  function renderUnslopNotes() {
    if (!unslopNotes) return;
    if (unslopMode === 'bad') {
      unslopNotes.innerHTML = t(
        '<span class="note-status-bad">UI Slop detected:</span> filler greeting, colored left borders (4px), badges on every normal row, and a tiny "View" link instead of a full clickable row.',
        '<span class="note-status-bad">UI Slop detectado:</span> saludo de relleno, bordes laterales de colores (4px), insignias en todas las filas normales y enlace reducido «Ver» en lugar de fila interactiva completa.'
      );
    } else {
      unslopNotes.innerHTML = t(
        '<span class="note-status-good">Loupe v1.2 Standard:</span> plain copy, neutral 1px dividers, full-row clickable targets with directional chevrons, and a badge reserved strictly for the exception ("Delayed").',
        '<span class="note-status-good">Estándar Loupe v1.2:</span> redacción llana, divisores neutros de 1px, filas interactivas completas con indicador direccional e insignia reservada únicamente para la excepción («Retrasado»).'
      );
    }
  }

  function animateReadoutSwap() {
    if (!unslopDetailReadout || isReducedMotionPreferred() || typeof unslopDetailReadout.animate !== 'function') {
      return;
    }
    unslopDetailReadout.animate(
      [
        { opacity: 0.55, transform: 'translate3d(0, 3px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ],
      { duration: 160, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  }

  function renderUnslopReadout({ animate = false } = {}) {
    if (!unslopDetailReadout) return;
    const prevText = unslopDetailReadout.textContent;
    let nextText = '';

    if (slopMiniClicked) {
      nextText = t(
        'In the UI slop pattern only this tiny button responds to clicks; the rest of the row is inert.',
        'En el patrón con UI slop solo este pequeño control responde al clic; el resto de la fila queda inerte.'
      );
    } else {
      const activeBtn =
        unslopRowBtns.find((b) => b.getAttribute('aria-pressed') === 'true') || unslopRowBtns[0];
      nextText = activeBtn ? activeBtn.getAttribute('data-row-summary') || '' : '';
    }

    unslopDetailReadout.textContent = nextText;
    if (animate && nextText !== prevText) {
      animateReadoutSwap();
    }
  }

  function selectUnslopRow(targetBtn, { focus = false } = {}) {
    if (!targetBtn) return;
    slopMiniClicked = false;
    unslopRowBtns.forEach((b) => {
      const active = b === targetBtn;
      b.setAttribute('aria-pressed', String(active));
      b.setAttribute('tabindex', active ? '0' : '-1');
    });
    if (focus) targetBtn.focus();
    renderUnslopReadout({ animate: true });
  }

  if (btnUnslopBad && btnUnslopGood && unslopViewBad && unslopViewGood) {
    btnUnslopBad.addEventListener('click', () => {
      unslopMode = 'bad';
      unslopViewBad.hidden = false;
      unslopViewGood.hidden = true;
      btnUnslopBad.classList.add('active', 'is-bad');
      btnUnslopBad.setAttribute('aria-pressed', 'true');
      btnUnslopGood.classList.remove('active', 'is-good');
      btnUnslopGood.setAttribute('aria-pressed', 'false');
      renderUnslopNotes();
    });

    btnUnslopGood.addEventListener('click', () => {
      unslopMode = 'good';
      slopMiniClicked = false;
      unslopViewBad.hidden = true;
      unslopViewGood.hidden = false;
      btnUnslopGood.classList.add('active', 'is-good');
      btnUnslopGood.setAttribute('aria-pressed', 'true');
      btnUnslopBad.classList.remove('active', 'is-bad');
      btnUnslopBad.setAttribute('aria-pressed', 'false');
      renderUnslopNotes();
      renderUnslopReadout({ animate: true });
    });
  }

  unslopRowBtns.forEach((rowBtn, idx) => {
    rowBtn.addEventListener('click', () => {
      selectUnslopRow(rowBtn, { focus: false });
    });

    rowBtn.addEventListener('keydown', (event) => {
      if (unslopRowBtns.length === 0) return;
      let nextIdx = null;
      if (event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % unslopRowBtns.length;
      } else if (event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + unslopRowBtns.length) % unslopRowBtns.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = unslopRowBtns.length - 1;
      }

      if (nextIdx !== null) {
        event.preventDefault();
        selectUnslopRow(unslopRowBtns[nextIdx], { focus: true });
      }
    });
  });

  document.querySelectorAll('.slop-demo-mini-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      slopMiniClicked = true;
      renderUnslopReadout({ animate: true });
    });
  });

  // ==========================================================================
  // 7. Playground Panel 2: Anti-AI Visual Comparator (with data-loupe-ignore)
  // ==========================================================================
  const btnToggleBad = document.getElementById('toggle-state-bad');
  const btnToggleGood = document.getElementById('toggle-state-good');
  const previewCard = document.getElementById('live-preview-card');
  const previewNotes = document.getElementById('preview-notes-text');
  let antiAiMode = 'good';

  function renderPreviewNotes() {
    if (!previewNotes) return;
    if (antiAiMode === 'bad') {
      previewNotes.innerHTML = t(
        '<span class="note-status-bad">AI fingerprints detected:</span> violet heading gradient, artificial neon glow, and decorative clutter.',
        '<span class="note-status-bad">Huellas de IA detectadas:</span> degradado violeta en titular, halo neón artificial y sobrecarga decorativa.'
      );
    } else {
      previewNotes.innerHTML = t(
        '<span class="note-status-good">Loupe v1.2 Standard:</span> single top-left light source, Industrial Ice-Glass surface, obsidian interactive anchor, and solid high-contrast typography.',
        '<span class="note-status-good">Estándar Loupe v1.2:</span> fuente de luz única arriba-izquierda, superficie Industrial Ice-Glass, ancla interactiva obsidiana y tipografía sólida de alto contraste.'
      );
    }
  }

  if (btnToggleBad && btnToggleGood && previewCard) {
    btnToggleBad.addEventListener('click', () => {
      antiAiMode = 'bad';
      previewCard.className = 'preview-card-display state-ai-bad';
      previewCard.setAttribute('data-loupe-ignore', 'true');
      btnToggleBad.classList.add('active', 'is-bad');
      btnToggleBad.setAttribute('aria-pressed', 'true');
      btnToggleGood.classList.remove('active', 'is-good');
      btnToggleGood.setAttribute('aria-pressed', 'false');
      renderPreviewNotes();
    });

    btnToggleGood.addEventListener('click', () => {
      antiAiMode = 'good';
      previewCard.className = 'preview-card-display state-loupe-good';
      previewCard.removeAttribute('data-loupe-ignore');
      btnToggleGood.classList.add('active', 'is-good');
      btnToggleGood.setAttribute('aria-pressed', 'true');
      btnToggleBad.classList.remove('active', 'is-bad');
      btnToggleBad.setAttribute('aria-pressed', 'false');
      renderPreviewNotes();
    });
  }

  // ==========================================================================
  // 8. Interactive Live DOM & Custom Code Auditor (3 Modes)
  // ==========================================================================
  const consoleOutput = document.getElementById('auditor-output');
  const btnRunBad = document.getElementById('btn-audit-bad');
  const btnRunGood = document.getElementById('btn-audit-good');
  const btnRunCustomMode = document.getElementById('btn-audit-custom');
  const customWorkbench = document.getElementById('custom-audit-workbench');
  const customInput = document.getElementById('custom-audit-input');
  const customSyntaxBtns = Array.from(document.querySelectorAll('[data-audit-syntax]'));
  const btnLoadSlopSample = document.getElementById('btn-load-slop-sample');
  const btnLoadCleanSample = document.getElementById('btn-load-clean-sample');
  const btnRunCustomAudit = document.getElementById('btn-run-custom-audit');
  const btnClearCustomAudit = document.getElementById('btn-clear-custom-audit');
  const customAuditStatus = document.getElementById('custom-audit-status');
  const consoleReportBar = document.getElementById('console-report-bar');
  const consoleSeverityChips = document.getElementById('console-severity-chips');
  const btnCopyAuditReport = document.getElementById('btn-copy-audit-report');

  let activeAuditMode = null;
  let customSyntax = 'html';
  let customDebounceTimer = 0;

  function setAuditModeButtons(mode) {
    activeAuditMode = mode;
    if (btnRunBad) btnRunBad.setAttribute('aria-pressed', String(mode === 'bad'));
    if (btnRunGood) btnRunGood.setAttribute('aria-pressed', String(mode === 'good'));
    if (btnRunCustomMode) btnRunCustomMode.setAttribute('aria-pressed', String(mode === 'custom'));
    if (customWorkbench) customWorkbench.hidden = mode !== 'custom';
  }

  function setCustomSyntax(syntax) {
    customSyntax = syntax === 'css' ? 'css' : 'html';
    customSyntaxBtns.forEach((btn) => {
      const active = btn.getAttribute('data-audit-syntax') === customSyntax;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function getAuditCaseName(state) {
    if (!state) return '';
    if (state.mode === 'bad') {
      return t('Case: AI Cliché & UI Slop Specimen', 'Caso: Espécimen con Clichés de IA y UI Slop');
    }
    if (state.mode === 'good') {
      return t('Case: Loupe v1.2.0 Landing Page (Live DOM)', 'Caso: Página Principal Loupe v1.2.0 (DOM en Vivo)');
    }
    const langLabel = (state.syntax || customSyntax).toUpperCase();
    return t(`Custom ${langLabel} Snippet`, `Fragmento ${langLabel} Personalizado`);
  }

  function buildMarkdownAuditReport(state) {
    if (!state || !state.result) return '';
    const { result } = state;
    const caseName = getAuditCaseName(state);
    const verdict =
      result.totalIssues === 0 && result.passed
        ? 'PASSED (0 issues)'
        : `REJECTED (${result.totalIssues} issues)`;
    const blurLine =
      typeof result.visibleBlurCount === 'number'
        ? `- **GPU Blur Budget (DOM):** ${result.visibleBlurCount}/10`
        : typeof result.activeBlurRuleCount === 'number'
          ? `- **GPU Blur Budget (CSS):** ${result.activeBlurRuleCount}/10`
          : null;

    const lines = [
      '# /loupe-audit Report (Loupe v1.2.0)',
      `- **Target:** ${caseName}`,
      `- **Verdict:** ${verdict}`,
      `- **Severity:** CRITICAL_REJECT: ${result.criticalCount || 0} · HIGH: ${result.highCount || 0} · MEDIUM: ${result.mediumCount || 0}`
    ];
    if (blurLine) lines.push(blurLine);
    lines.push('');

    if (result.issues.length === 0) {
      lines.push('No Anti-Slop, concentric radii, blur-budget, layout-morph, or accessibility defects detected.');
    } else {
      lines.push('## Findings');
      result.issues.forEach((rawIssue, idx) => {
        const issue = localizeAuditIssue(rawIssue);
        const loc = issue.line ? `line ${issue.line}` : issue.element || 'DOM';
        lines.push(`${idx + 1}. **[${issue.severity}]** \`${issue.dimension}\` (${loc}): ${issue.reason}`);
        if (issue.snippet) {
          lines.push(`   - Snippet: \`${String(issue.snippet).replace(/`/g, "'")}\``);
        }
      });
    }

    return lines.join('\n');
  }

  function runCustomSnippetAudit({ notify = true } = {}) {
    if (!customInput || !consoleOutput) return;
    const source = customInput.value;
    if (!source.trim()) {
      lastAuditState = null;
      if (consoleReportBar) consoleReportBar.hidden = true;
      consoleOutput.innerHTML = `<p class="console-placeholder">${escapeHtml(
        t(
          'Paste HTML or CSS above or click "Load Cliché Sample" / "Load Clean Sample" to inspect findings live.',
          'Pega código HTML o CSS arriba o pulsa «Cargar Ejemplo Cliché» / «Cargar Ejemplo Limpio» para inspeccionar hallazgos en vivo.'
        )
      )}</p>`;
      if (customAuditStatus) {
        customAuditStatus.textContent = t(
          'Runs isomorphic auditHtmlSource() / auditCssSource() locally — zero network calls.',
          'Ejecuta auditHtmlSource() / auditCssSource() de forma local — cero llamadas de red.'
        );
      }
      return;
    }

    const result =
      customSyntax === 'css'
        ? auditCssSource(source, 'custom.css')
        : auditHtmlSource(source, 'custom.html');

    lastAuditState = { mode: 'custom', syntax: customSyntax, result };
    renderAuditOutput(result, getAuditCaseName(lastAuditState));

    if (customAuditStatus) {
      const fnName = customSyntax === 'css' ? 'auditCssSource()' : 'auditHtmlSource()';
      const lineCount = source.split('\n').length;
      customAuditStatus.textContent = t(
        `${fnName} · ${lineCount} lines · ${result.totalIssues} findings`,
        `${fnName} · ${lineCount} líneas · ${result.totalIssues} hallazgos`
      );
    }

    if (notify) {
      const isClean = result.totalIssues === 0 && result.passed;
      emitToast(
        isClean
          ? t(
              `Custom ${customSyntax.toUpperCase()} audit · PASSED (0 issues)`,
              `Auditoría ${customSyntax.toUpperCase()} · APROBADO (0 incidencias)`
            )
          : t(
              `Custom ${customSyntax.toUpperCase()} audit · ${result.totalIssues} issues`,
              `Auditoría ${customSyntax.toUpperCase()} · ${result.totalIssues} incidencias`
            ),
        isClean ? 'success' : 'danger'
      );
    }
  }

  if (consoleOutput && btnRunBad && btnRunGood) {
    btnRunBad.addEventListener('click', () => {
      setAuditModeButtons('bad');
      consoleOutput.innerHTML = `<p class="console-placeholder">${escapeHtml(
        t('Analyzing simulated template with UI slop patterns...', 'Analizando plantilla simulada con patrones de UI slop...')
      )}</p>`;
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const sandbox = document.createElement('div');
        sandbox.id = 'ai-simulation-sandbox';
        sandbox.className = 'audit-simulation-sandbox';

        sandbox.innerHTML = `
          <meta name="generator" content="Framer AI v12" />
          <span class="badge">✨ AI-Powered Platform</span>
          <h1 style="background-image: linear-gradient(90deg, #6366f1, #a855f7); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
            Revolutionize your business with AI 🚀
          </h1>
          <h4>Subtitle skipping heading hierarchy to H4</h4>
          <div class="card" style="box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); border-left: 4px solid #3b82f6;">Artificial glow and chromatic border</div>
          <dialog open><button type="button" data-open-modal="nested">Confirm</button></dialog>
          <img src="${SIMULATED_SLOP_SVG_URI}" alt="Missing geometry" height="120" />
          <ul><li>Order #101 <span class="status-badge">Delivered</span> <a href="/orders/101">View</a></li></ul>
          <a href="javascript:void(0);">Empty link</a>
          <p>Welcome back! Let's go! type here... Search</p>
        `;

        document.body.appendChild(sandbox);
        const result = runLoupeDomAudit(sandbox);
        sandbox.remove();

        lastAuditState = { mode: 'bad', result };
        renderAuditOutput(result, getAuditCaseName(lastAuditState));
        emitToast(
          t(
            `Anti-Slop simulation · ${result.totalIssues} issues detected`,
            `Simulación Anti-Slop · ${result.totalIssues} incidencias detectadas`
          ),
          'danger'
        );
      }, 120);
    });

    btnRunGood.addEventListener('click', () => {
      setAuditModeButtons('good');
      consoleOutput.innerHTML = `<p class="console-placeholder">${escapeHtml(
        t('Analyzing Loupe v1.2.0 live DOM...', 'Analizando DOM vivo de Loupe v1.2.0...')
      )}</p>`;
      setTimeout(() => {
        const oldSandbox = document.getElementById('ai-simulation-sandbox');
        if (oldSandbox) oldSandbox.remove();

        const result = runLoupeDomAudit(document);
        lastAuditState = { mode: 'good', result };
        renderAuditOutput(result, getAuditCaseName(lastAuditState));

        const isClean = result.totalIssues === 0 && result.passed;
        emitToast(
          isClean
            ? t('Live audit · PASSED (0 issues)', 'Auditoría en vivo · APROBADO (0 incidencias)')
            : t(`Live audit · ${result.totalIssues} issues`, `Auditoría en vivo · ${result.totalIssues} incidencias`),
          isClean ? 'success' : 'danger'
        );
      }, 120);
    });

    if (btnRunCustomMode) {
      btnRunCustomMode.addEventListener('click', () => {
        setAuditModeButtons('custom');
        if (customInput && customInput.value.trim()) {
          runCustomSnippetAudit({ notify: false });
        } else {
          lastAuditState = null;
          if (consoleReportBar) consoleReportBar.hidden = true;
          consoleOutput.innerHTML = `<p class="console-placeholder">${escapeHtml(
            t(
              'Paste HTML or CSS above or click "Load Cliché Sample" / "Load Clean Sample" to inspect findings live.',
              'Pega código HTML o CSS arriba o pulsa «Cargar Ejemplo Cliché» / «Cargar Ejemplo Limpio» para inspeccionar hallazgos en vivo.'
            )
          )}</p>`;
        }
        requestAnimationFrame(() => customInput?.focus());
      });
    }
  }

  customSyntaxBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextSyntax = btn.getAttribute('data-audit-syntax') || 'html';
      if (nextSyntax === customSyntax) return;
      setCustomSyntax(nextSyntax);
      if (customInput && customInput.value.trim()) {
        runCustomSnippetAudit({ notify: false });
      }
    });
  });

  if (btnLoadSlopSample && customInput) {
    btnLoadSlopSample.addEventListener('click', () => {
      setAuditModeButtons('custom');
      customInput.value = CUSTOM_SAMPLES[customSyntax].slop;
      runCustomSnippetAudit({ notify: true });
    });
  }

  if (btnLoadCleanSample && customInput) {
    btnLoadCleanSample.addEventListener('click', () => {
      setAuditModeButtons('custom');
      customInput.value = CUSTOM_SAMPLES[customSyntax].clean;
      runCustomSnippetAudit({ notify: true });
    });
  }

  if (btnRunCustomAudit) {
    btnRunCustomAudit.addEventListener('click', () => {
      runCustomSnippetAudit({ notify: true });
    });
  }

  if (btnClearCustomAudit && customInput) {
    btnClearCustomAudit.addEventListener('click', () => {
      clearTimeout(customDebounceTimer);
      customInput.value = '';
      runCustomSnippetAudit({ notify: false });
      customInput.focus();
    });
  }

  if (customInput) {
    customInput.addEventListener('input', () => {
      clearTimeout(customDebounceTimer);
      customDebounceTimer = setTimeout(() => {
        if (activeAuditMode === 'custom') {
          runCustomSnippetAudit({ notify: false });
        }
      }, 260);
    });
    cleanupTasks.push(() => clearTimeout(customDebounceTimer));
  }

  if (btnCopyAuditReport) {
    const reportCopyCtrl = attachCopyMorph(createCopyMorphTarget(btnCopyAuditReport), {
      getText: () => buildMarkdownAuditReport(lastAuditState),
      getDefaultLabel: () => t('Copy /loupe-audit Report', 'Copiar Reporte /loupe-audit'),
      getCopiedLabel: () => t('Report Copied!', '¡Reporte Copiado!'),
      duration: 2000,
      onCopy: () => {
        emitToast(
          t('Markdown /loupe-audit report copied', 'Reporte Markdown /loupe-audit copiado'),
          'success'
        );
      }
    });
    cleanupTasks.push(() => reportCopyCtrl.destroy());
  }

  const DIMENSION_EN_MAP = {
    'Anti-AI Design': 'Anti-AI Design',
    'SEO Semántico': 'Semantic SEO',
    'Accesibilidad': 'Accessibility',
    'Calidad WordPress': 'WordPress Quality',
    'Localización WordPress': 'WordPress Localization',
    'Anti-AI Design / Jerarquía UX': 'Anti-AI Design / UX Hierarchy',
    'Anti-AI Design / Iluminación Física': 'Anti-AI Design / Physical Lighting',
    'Anti-AI Design / Dead UI': 'Anti-AI Design / Dead UI',
    'Input UX / Captura de Datos': 'Input UX / Data Entry',
    'Loupe Anti-Slop / Visual': 'Loupe Anti-Slop / Visual',
    'Loupe Anti-Slop / Estabilidad (CLS = 0)': 'Loupe Anti-Slop / Stability (CLS = 0)',
    'Loupe Anti-Slop / Interacción': 'Loupe Anti-Slop / Interaction',
    'Loupe Anti-Slop / Copy y Densidad': 'Loupe Anti-Slop / Copy & Density',
    'Loupe Anti-Slop / Arquitectura DOM': 'Loupe Anti-Slop / DOM Architecture',
    'Loupe Anti-Slop / Tokens & Inline CSS': 'Loupe Anti-Slop / Tokens & Inline CSS',
    'Accesibilidad / Semántica HTML': 'Accessibility / HTML Semantics',
    'Accesibilidad / Movimiento Reducido': 'Accessibility / Reduced Motion',
    'Mobile-Native / Hover Guard': 'Mobile-Native / Hover Guard',
    'Mobile-Native / Viewport': 'Mobile-Native / Viewport',
    'Loupe Optical Craft / Radios Concéntricos': 'Loupe Optical Craft / Concentric Radii',
    'Loupe Optical Craft / Rendimiento GPU': 'Loupe Optical Craft / GPU Performance',
    'Loupe Liquid Lens Motion / Compositor GPU': 'Loupe Liquid Lens Motion / GPU Compositor'
  };

  function localizeAuditIssue(issue) {
    if (t('en', 'es') === 'es') return issue;

    const dimension = DIMENSION_EN_MAP[issue.dimension] || issue.dimension;
    const raw = String(issue.reason || '');
    let reason = raw;

    const patterns = [
      [
        /^Prohibición violada: Titular con degradado o background-clip: text\.$/,
        'Prohibition violated: Heading uses a gradient or background-clip: text.'
      ],
      [
        /^Prohibición violada: background-clip: text aplicado a un selector de titular\.$/,
        'Prohibition violated: background-clip: text applied to a heading selector.'
      ],
      [
        /^Prohibición violada: Uso de emojis en titular como iconografía\.$/,
        'Prohibition violated: Emojis used in heading as iconography.'
      ],
      [
        /^Salto de jerarquía de encabezados: de H(\d+) a H(\d+)\.$/,
        'Heading hierarchy skip: jumped from H$1 to H$2.'
      ],
      [
        /^Huella de IA detectada: Píldora\/Badge genérico tipo "AI-Powered" sobre titular\.$/,
        'AI fingerprint detected: Generic "AI-Powered" pill/badge above heading.'
      ],
      [
        /^Enlace vacío con javascript:void\(0\) detectado\. Usar <button> semántico\.$/,
        'Empty javascript:void(0) link detected. Use a semantic <button> instead.'
      ],
      [
        /^URL mal formada con espacios \(%20\) detectada\.$/,
        'Malformed URL with spaces (%20) detected.'
      ],
      [
        /^Metaetiqueta de constructor automático detectada: "(.+)"\.$/,
        'Auto-builder generator meta tag detected: "$1".'
      ],
      [
        /^Cadena de plantilla sin localizar detectada: "(.+)"\.$/,
        'Unlocalized template residue detected: "$1".'
      ],
      [
        /^Huella de sobre-envoltorio: Tarjetas anidadas detectadas\. Cada elemento debe cumplir una función clara sin empaquetados redundantes\.$/,
        'Over-wrapping detected: Nested cards found. Keep structure flat without redundant wrappers.'
      ],
      [
        /^Prohibición violada: Halo neón \/ glow imposible detectado \(box-shadow cromático saturado sin desplazamiento direccional\)\.$/,
        'Prohibition violated: Impossible neon glow detected (saturated chromatic box-shadow with zero directional offset).'
      ],
      [
        /^Prohibición violada: Halo neón \/ glow imposible detectado en CSS \(box-shadow cromático saturado sin desplazamiento direccional\)\.$/,
        'Prohibition violated: Impossible neon glow detected in CSS (saturated chromatic box-shadow with zero directional offset).'
      ],
      [
        /^Prohibición violada: Halo neón \/ glow imposible detectado en estilo inline\.$/,
        'Prohibition violated: Impossible neon glow detected in inline style.'
      ],
      [
        /^Enlace muerto \(Dead UI\) con href="#" sin destino ni manejador real\. Usa un destino real o un <button> semántico\.$/,
        'Dead UI link with href="#" and no real target or handler. Use a real URL or a semantic <button>.'
      ],
      [
        /^Prohibición Input UX: input\[type="number"\] en campo monetario o de cantidad\. Usa type="text" \+ inputmode="numeric" \+ formato de miles en vivo\.$/,
        'Input UX violation: input[type="number"] used on a monetary or quantity field. Use type="text" + inputmode="numeric" with live formatting.'
      ],
      [
        /^Ejemplo destructivo detectado dentro de (value\/<textarea>|value|<textarea>)\. Mueve el (?:texto de )?ejemplo al atributo placeholder\.$/,
        'Destructive example text detected inside $1. Move example text to the placeholder attribute.'
      ],
      [
        /^Prohibición Anti-Slop \(no-colored-left-border\): borde lateral cromático >= 3px decorativo en tarjeta o fila\. Usa espaciado o divisor hairline neutro\.$/,
        'Anti-Slop violation (no-colored-left-border): decorative chromatic left border >= 3px on card or row. Use spacing or a neutral 1px hairline divider.'
      ],
      [
        /^Prohibición Anti-Slop \(no-colored-left-border\): borde lateral cromático >= 3px decorativo\. Usa espaciado o divisor hairline neutro de 1px\.$/,
        'Anti-Slop violation (no-colored-left-border): decorative chromatic left border >= 3px. Use spacing or a neutral 1px hairline divider.'
      ],
      [
        /^Prohibición Anti-Slop \(no-colored-left-border\): borde lateral cromático >= 3px en estilo inline\.$/,
        'Anti-Slop violation (no-colored-left-border): chromatic left border >= 3px in inline style.'
      ],
      [
        /^Riesgo de Layout Shift \(CLS\): medio sin width\+height ni aspect-ratio explícito desde el primer render\.$/,
        'Layout Shift (CLS) risk: media element missing explicit width+height or aspect-ratio on first render.'
      ],
      [
        /^Riesgo de Layout Shift \(CLS\): <(.+?)> sin width\+height ni aspect-ratio explícito\.$/,
        'Layout Shift (CLS) risk: <$1> missing explicit width+height or aspect-ratio.'
      ],
      [
        /^Prohibición Anti-Slop \(no-nested-modals\): modal o disparador de modal anidado dentro de otro modal\. Resuelve el flujo inline\.$/,
        'Anti-Slop violation (no-nested-modals): modal or modal trigger nested inside another modal. Resolve the flow inline.'
      ],
      [
        /^Prohibición Anti-Slop \(no-nested-modals\): modal anidado dentro de otro modal\. Resuelve el flujo inline\.$/,
        'Anti-Slop violation (no-nested-modals): modal nested inside another modal. Resolve the flow inline.'
      ],
      [
        /^Prohibición Anti-Slop \(no-nested-modals\): disparador de un segundo modal dentro de un modal abierto\.$/,
        'Anti-Slop violation (no-nested-modals): trigger for a second modal inside an open modal.'
      ],
      [
        /^Badge de estado normal \("(.+)"\) en fila de lista\/tabla\. (?:Los badges se reservan estrictamente|Reserva los badges solo) para excepciones o alertas\.$/,
        'Normal-status badge ("$1") on a list/table row. Reserve badges strictly for exceptions or alerts.'
      ],
      [
        /^Exceso de badges en lista\/tabla \((\d+) de (\d+) filas\)\. Los badges deben reservarse solo para excepciones\.$/,
        'Excessive badges in list/table ($1 of $2 rows). Reserve badges strictly for exceptions.'
      ],
      [
        /^Fila navegable reducida a enlace\/botón genérico "(.+)"\. Haz clickeable toda la fila con chevron discreto\.$/,
        'Navigable row reduced to a generic "$1" link/button. Make the entire row clickable with a subtle chevron.'
      ],
      [
        /^Copy de relleno o publicitario detectado \("(.+)"\)\. Usa texto llano, literal y funcional\.$/,
        'Filler or promotional copy detected ("$1"). Use plain, literal, functional wording.'
      ],
      [
        /^Color literal "(.+)" detectado en atributo style inline\. Mueve el estilo a la hoja CSS usando tokens semánticos var\(--\*\)\.$/,
        'Inline literal color "$1" detected in a style attribute. Move styling into CSS using semantic var(--*) tokens.'
      ],
      [
        /^Prohibición single-dom-nav: se detectaron (\d+) menús <nav> primarios en el DOM\. Usa un único <nav> responsivo en lugar de duplicar desktop \+ mobile\.$/,
        'single-dom-nav violation: detected $1 primary <nav> menus in the DOM. Use a single responsive <nav> instead of duplicating desktop + mobile.'
      ],
      [
        /^<label for="(.+?)"> apunta a <(.+?)>, que no es un elemento etiquetable de formulario\. Usa <p>\/<span> o asocia el label a un control válido\.$/,
        'valid-label-for violation: <label for="$1"> targets <$2>, which is not a labelable form control. Use <p>/<span> or bind the label to a valid form control.'
      ],
      [
        /^Violación audit-concentric: R_inner actual \((.+?)px\) excede el esperado <= (.+?)px \(±2px\) para R_outer (.+?)px y padding (.+?)px\.$/,
        'audit-concentric violation: actual R_inner ($1px) exceeds expected <= $2px (±2px) for R_outer $3px and padding $4px.'
      ],
      [
        /^Prohibición Liquid Lens Motion \(no-layout-morph-transition\): animación de layout \((.+?)\) en componente morph\/menu\/pill\/lens\. Usa propiedades de compositor GPU \(transform y clip-path\) para evitar reflows y preservar 60fps\.$/,
        'Liquid Lens Motion violation (no-layout-morph-transition): layout property animation ($1) on morph/menu/pill/lens component. Use GPU compositor properties (transform and clip-path) to avoid reflows and keep 60 fps.'
      ],
      [
        /^Presupuesto de desenfoque excedido \(blur-budget\): se detectaron (\d+) superficies visibles simultáneas con backdrop-filter: blur\(\.\.\.\) en el DOM \(máximo (\d+)\)\. Limita el blur en vivo a capas clave para preservar 60fps\.$/,
        'Blur budget exceeded (blur-budget): detected $1 simultaneous visible backdrop-filter: blur() surfaces in the DOM (maximum $2). Limit live blur to key layers to sustain 60 fps.'
      ],
      [
        /^Presupuesto de desenfoque excedido \(blur-budget\): se detectaron (\d+) bloques CSS con backdrop-filter: blur\(\.\.\.\) activo \(máximo (\d+) por hoja de estilos\)\. Limita el vidrio esmerilado a superficies clave o usa fondos translúcidos sin blur\.$/,
        'Blur budget exceeded (blur-budget): detected $1 CSS blocks with active backdrop-filter: blur() (maximum $2 per stylesheet). Limit frosted glass to key surfaces or use translucent fills without blur.'
      ],
      [
        /^Regla :hover fuera de @media \(hover: hover\)\. Encapsula :hover para evitar estados pegajosos en pantallas táctiles\.$/,
        'Unguarded :hover rule outside @media (hover: hover). Wrap :hover to avoid sticky hover states on touch devices.'
      ],
      [
        /^Uso de 100vh sin respaldo 100dvh en el mismo bloque\. Añade 100dvh para evitar cortes con la barra móvil\.$/,
        '100vh used without a 100dvh fallback in the same rule block. Add 100dvh to avoid mobile browser bar clipping.'
      ],
      [
        /^Se declararon animaciones o transiciones sin guardia @media \(prefers-reduced-motion: reduce\)\.$/,
        'Animations or transitions declared without a @media (prefers-reduced-motion: reduce) guard.'
      ]
    ];

    for (const [regex, replacement] of patterns) {
      if (regex.test(raw)) {
        reason = raw.replace(regex, replacement);
        break;
      }
    }

    return { ...issue, dimension, reason };
  }

  function renderSeveritySummary(result) {
    if (!consoleReportBar || !consoleSeverityChips) return;
    consoleReportBar.hidden = false;

    const chips = [];
    if (result.totalIssues === 0 && result.passed) {
      chips.push(
        `<span class="severity-chip severity-chip--pass">${escapeHtml(
          t('PASSED · 0 ISSUES', 'APROBADO · 0 INCIDENCIAS')
        )}</span>`
      );
    } else {
      if (result.criticalCount > 0) {
        chips.push(
          `<span class="severity-chip severity-chip--critical">CRITICAL_REJECT: ${result.criticalCount}</span>`
        );
      }
      if (result.highCount > 0) {
        chips.push(
          `<span class="severity-chip severity-chip--high">HIGH: ${result.highCount}</span>`
        );
      }
      if (result.mediumCount > 0) {
        chips.push(
          `<span class="severity-chip severity-chip--medium">MEDIUM: ${result.mediumCount}</span>`
        );
      }
    }

    if (typeof result.visibleBlurCount === 'number') {
      chips.push(
        `<span class="severity-chip severity-chip--blur">BLUR ${result.visibleBlurCount}/10</span>`
      );
    } else if (typeof result.activeBlurRuleCount === 'number') {
      chips.push(
        `<span class="severity-chip severity-chip--blur">CSS BLUR ${result.activeBlurRuleCount}/10</span>`
      );
    }

    consoleSeverityChips.innerHTML = chips.join('');
  }

  function renderAuditOutput(result, caseName) {
    const isClean = result.totalIssues === 0 && result.passed;
    const blurSummary =
      typeof result.visibleBlurCount === 'number'
        ? ` · blur-budget ${result.visibleBlurCount}/10`
        : typeof result.activeBlurRuleCount === 'number'
          ? ` · CSS blur-budget ${result.activeBlurRuleCount}/10`
          : '';

    renderSeveritySummary(result);

    const statusLabel = t('Status', 'Estado');
    const passText = t('PASSED (0 Issues)', 'APROBADO (0 Incidencias)');
    const failText = t(`REJECTED (${result.totalIssues} Issues)`, `RECHAZADO (${result.totalIssues} Incidencias)`);

    let html = `<div class="console-summary">
      ${escapeHtml(caseName)} · ${escapeHtml(statusLabel)}: ${
        isClean
          ? `<span class="console-status-pass">${escapeHtml(passText)}</span>`
          : `<span class="console-status-fail">${escapeHtml(failText)}</span>`
      }
    </div>`;

    if (result.issues.length === 0) {
      const badgeLabel = t('PASSED', 'APROBADO');
      const passBody = t(
        `<strong>100% Loupe v1.2.0 Compliant:</strong> single <code>&lt;nav&gt;</code>, verified concentric radii (<code>audit-concentric</code>), active GPU budget (<code>blur-budget &le; 10</code>${escapeHtml(blurSummary)}), zero layout-morph transitions, zero heading gradients, <code>CLS = 0</code>, and WCAG 2.2 AA contrast.`,
        `<strong>100% Conforme con Loupe v1.2.0:</strong> un único <code>&lt;nav&gt;</code>, radios concéntricos verificados (<code>audit-concentric</code>), presupuesto GPU activo (<code>blur-budget &le; 10</code>${escapeHtml(blurSummary)}), cero transiciones de layout morph, cero degradados en titulares, <code>CLS = 0</code> y contraste WCAG 2.2 AA.`
      );
      html += `
        <div class="log-entry">
          <span class="badge-success">${escapeHtml(badgeLabel)}</span>
          <div>${passBody}</div>
        </div>
      `;
    } else {
      const snippetPrefix = t('Snippet', 'Fragmento');
      const linePrefix = t('Line', 'Línea');
      result.issues.forEach((rawIssue) => {
        const issue = localizeAuditIssue(rawIssue);
        const badgeClass =
          issue.severity === 'CRITICAL_REJECT' ? 'badge-reject' : 'badge-high';
        const lineMeta = issue.line ? ` · ${escapeHtml(linePrefix)} ${issue.line}` : '';
        html += `
          <div class="log-entry">
            <span class="${badgeClass}">${escapeHtml(issue.severity)}</span>
            <div>
              <strong>${escapeHtml(issue.dimension)}${lineMeta}:</strong> ${escapeHtml(issue.reason)}
              <div class="console-snippet">${escapeHtml(snippetPrefix)}: "${escapeHtml(issue.snippet)}"</div>
            </div>
          </div>
        `;
      });
    }

    consoleOutput.innerHTML = html;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==========================================================================
  // 9. Copy Prompts & Commands (attachCopyMorph + SVG Checkmark Draw + Toast)
  // ==========================================================================
  document.querySelectorAll('.terminal-copy-btn[data-copy]').forEach((btn) => {
    const kind = btn.getAttribute('data-copy-kind');
    const copyCtrl = attachCopyMorph(createCopyMorphTarget(btn), {
      getText: () => btn.getAttribute('data-copy') || '',
      getDefaultLabel: () =>
        kind === 'prompt' ? t('Copy Prompt', 'Copiar Prompt') : t('Copy', 'Copiar'),
      getCopiedLabel: () => t('Copied!', '¡Copiado!'),
      duration: 2000,
      onCopy: () => {
        emitToast(
          kind === 'prompt'
            ? t('Prompt copied to clipboard', 'Prompt copiado al portapapeles')
            : t('Command copied to clipboard', 'Comando copiado al portapapeles'),
          'success'
        );
      }
    });
    cleanupTasks.push(() => copyCtrl.destroy());
  });

  function syncDynamicStrings() {
    renderUnslopNotes();
    renderUnslopReadout({ animate: false });
    renderPreviewNotes();

    if (lastAuditState && consoleOutput) {
      renderAuditOutput(lastAuditState.result, getAuditCaseName(lastAuditState));
    }
  }

  syncDynamicStrings();

  // Deterministic teardown on pagehide (WebGL, Observers, Motion & Copy controllers)
  window.addEventListener(
    'pagehide',
    () => {
      cleanupTasks.forEach((fn) => {
        try {
          fn();
        } catch {
          // Ignore teardown errors on unload
        }
      });
    },
    { once: true }
  );
});
