/**
 * Loupe v1.2.0 — Industrial Ice-Glass & Liquid Lens Interactive Lab
 * Initializes shared single-DOM header + EN/ES i18n (scripts/loupe-chrome.js),
 * Loupe Mode optical inspector (scripts/loupe-overlay.js), 60 fps Liquid Lens
 * motion engine (scripts/liquid-lens.js), Optical Glass Material Workbench,
 * and all 8 interactive labs with zero Dead UI.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { getLang, t } from './loupe-i18n.js';
import { SHOWCASE_ES } from './i18n-es.js';
import { initLoupeOverlay } from './loupe-overlay.js';
import { runLoupeDomAudit } from './loupe-auditor.js';
import { compositeOver, contrastRatio, parseCssColor } from './lib/wcag-contrast.js';
import {
  SPRING_PRESETS,
  isReducedMotionPreferred,
  createSlidingLens,
  createMorphingMenu,
  createDynamicPill,
  buildRadialLensMapDataUrl,
  computeSpringCurvePoints,
  attachSpecularTilt,
  createOpticalLoupe
} from './liquid-lens.js';
import {
  HANDBOOK_CATEGORIES,
  buildLoupeAnimationPrompt,
  getAnimationBySlug,
  getCatalogStats,
  getRuleNote,
  queryAnimations
} from './animation-catalog.js';
import {
  animateCounter,
  attachCopyMorph,
  attachSwipeDismiss,
  attachTactilePress,
  observeScrollReveal,
  runFlipTransition,
  triggerErrorShake
} from './loupe-motion.js';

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

function getSpringLabel(presetKey) {
  if (presetKey === 'fluid') return t('Fluid (Liquid)', 'Fluido (Liquid)');
  if (presetKey === 'reduced') return t('No Motion (Reduced)', 'Sin Movimiento (Reduced)');
  return t('Snappy', 'Preciso (Snappy)');
}

function emitSuiteToast(message, tone = 'neutral') {
  try {
    window.dispatchEvent(new CustomEvent('loupe:toast', { detail: { message, tone } }));
  } catch {
    // Ignore event dispatch issues in restricted environments
  }
}

function formatTimecode(totalSec) {
  const safe = Math.max(0, Math.round(Number(totalSec) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Shared Single-DOM Chrome, Theme, Font, EN/ES i18n & Loupe Mode
  // ==========================================================================
  let slidingLensCtrl = null;
  let opticalLoupeCtrl = null;
  let renderGlassLabFn = null;

  initLoupeChrome({
    pageI18n: SHOWCASE_ES,
    onThemeChange: () =>
      requestAnimationFrame(() => {
        updateWcagReadouts();
        renderGlassLabFn?.();
      }),
    onFontChange: () =>
      requestAnimationFrame(() => {
        slidingLensCtrl?.syncLayout?.();
        opticalLoupeCtrl?.syncBounds?.();
      }),
    onLangChange: () => {
      syncAllLabStrings();
      requestAnimationFrame(() => {
        slidingLensCtrl?.syncLayout?.();
        opticalLoupeCtrl?.syncBounds?.();
      });
    }
  });

  const loupeOverlay = initLoupeOverlay();

  function refreshLoupeIfActive() {
    if (loupeOverlay && loupeOverlay.isActive()) {
      requestAnimationFrame(() => loupeOverlay.refresh());
    }
  }

  // Gentle compositor-only scroll reveal on lab shells (instant on reduced motion)
  const labRevealCtrl = observeScrollReveal(document.querySelectorAll('.lab-section .lab-shell'), {
    staggerMs: 40,
    maxDelayMs: 120,
    distancePx: 10
  });

  // ==========================================================================
  // 1B. Lab 1 (Flagship v1.2.0) · Liquid Lens & Spatial Glass Lab
  // ==========================================================================
  const lab1Section = document.getElementById('lab-liquid-lens');
  const stageEl = document.getElementById('liquid-refraction-stage');
  const backdropTrack = document.getElementById('liquid-backdrop-track');
  const backdropToggleBtn = document.getElementById('btn-toggle-backdrop');
  const envButtons = document.querySelectorAll('[data-backdrop-env].liquid-env-btn');
  const liquidActiveChip = document.getElementById('liquid-active-chip');
  const liquidBlurChip = document.getElementById('liquid-blur-chip');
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
  const stiffnessSlider = document.getElementById('slider-spring-stiffness');
  const dampingSlider = document.getElementById('slider-spring-damping');
  const stiffnessValEl = document.getElementById('val-spring-stiffness');
  const dampingValEl = document.getElementById('val-spring-damping');
  const copySpringBtn = document.getElementById('btn-copy-spring');
  const copyLab1CodeBtn = document.getElementById('btn-copy-lab1-code');
  const lab1CodeSnippet = document.getElementById('lab1-code-snippet');

  // Procedural radial biconvex lens displacement map for #loupe-lens-refract
  const lensDispImg = document.getElementById('loupe-lens-disp-img');
  const lensDispMap = document.getElementById('loupe-lens-disp-map');
  if (lensDispImg) {
    const radialUrl = buildRadialLensMapDataUrl(128);
    if (radialUrl) {
      lensDispImg.setAttribute('href', radialUrl);
    }
  }

  // Specimen panels
  const specimenPanels = {
    console: document.getElementById('lens-panel-console'),
    loupe: document.getElementById('lens-panel-loupe'),
    morph: document.getElementById('lens-panel-morph'),
    physics: document.getElementById('lens-panel-physics')
  };

  // Tab 1 · Spatial Console refs
  const consoleCardEl = document.getElementById('liquid-console-card');
  const consoleWaveformEl = document.getElementById('console-waveform');
  const consoleTitleEl = document.getElementById('console-track-title');
  const consoleFormatEl = document.getElementById('console-track-format');
  const consoleSubEl = document.getElementById('console-track-sub');
  const consoleSeekSlider = document.getElementById('console-seek-slider');
  const consoleProgressFill = document.getElementById('console-progress-fill');
  const consoleTimeElapsedEl = document.getElementById('console-time-elapsed');
  const consoleTimeTotalEl = document.getElementById('console-time-total');
  const consoleStatusEl = document.getElementById('console-status-readout');
  const consolePlayBtn = document.getElementById('console-play-btn');
  const consolePrevBtn = document.getElementById('console-prev-btn');
  const consoleNextBtn = document.getElementById('console-next-btn');
  const spatialModeButtons = document.querySelectorAll('[data-spatial-mode]');

  // Tab 2 · Optical Loupe refs
  const loupeArenaEl = document.getElementById('liquid-loupe-arena');
  const loupePuckEl = document.getElementById('liquid-loupe-puck');
  const loupeCoordsEl = document.getElementById('loupe-puck-coords');
  const loupeTelemetryEl = document.getElementById('loupe-telemetry-readout');
  const refractScaleButtons = document.querySelectorAll('[data-refract-scale]');
  const centerLoupeBtn = document.getElementById('btn-center-loupe');

  // Tab 3 · Morph & Pill refs
  const launchMorphBtn = document.getElementById('btn-launch-morph');
  const triggerActionPillBtn = document.getElementById('btn-trigger-action-pill');
  const cyclePillToneBtn = document.getElementById('btn-cycle-pill-tone');
  const morphEventLogEl = document.getElementById('morph-event-log');

  // Tab 4 · Physics & GPU refs
  const springCurvePathEl = document.getElementById('spring-curve-path');
  const springCurveAreaEl = document.getElementById('spring-curve-area');
  const springCurveDotEl = document.getElementById('spring-curve-dot');
  const springSettleChip = document.getElementById('spring-settle-chip');
  const springOvershootChip = document.getElementById('spring-overshoot-chip');
  const springZetaChip = document.getElementById('spring-zeta-chip');
  const gpuBlurMeterVal = document.getElementById('gpu-blur-meter-val');
  const gpuRafStatus = document.getElementById('gpu-raf-status');
  const gpuStretchVal = document.getElementById('gpu-stretch-val');

  const LENS_TABS = {
    console: { labelEn: 'Console', labelEs: 'Consola' },
    loupe: { labelEn: 'Loupe', labelEs: 'Lupa' },
    morph: { labelEn: 'Morph', labelEs: 'Morph' },
    physics: { labelEn: 'Physics', labelEs: 'Física' }
  };

  const CONSOLE_TRACKS = [
    {
      titleEn: 'Glacial Acoustics',
      titleEs: 'Acústica Glacial',
      subEn: 'Industrial Ice-Glass · Mastering Reference 01',
      subEs: 'Industrial Ice-Glass · Referencia de Estudio 01',
      format: '48kHz · 24-bit',
      durationSec: 228
    },
    {
      titleEn: 'Optical Studio Field',
      titleEs: 'Campo Óptico de Estudio',
      subEn: 'Biconvex Crown Glass · Spatial Calibration 02',
      subEs: 'Cristal Biconvexo · Calibración Espacial 02',
      format: '96kHz · 32-bit',
      durationSec: 194
    },
    {
      titleEn: 'Darkroom Acoustic Floor',
      titleEs: 'Piso Acústico Cámara Oscura',
      subEn: 'Low-Noise Reference · Compositor Thread 03',
      subEs: 'Referencia Silenciosa · Hilo Compositor 03',
      format: '48kHz · 24-bit',
      durationSec: 262
    }
  ];

  const BACKDROP_ENVS = ['grid', 'horizon', 'type'];
  let activeBackdropEnv = 'grid';
  let activeLensKey = 'console';
  let activeSpringKey = isReducedMotionPreferred() ? 'reduced' : 'snappy';
  let customStiffness = SPRING_PRESETS[activeSpringKey].stiffness || 420;
  let customDamping = SPRING_PRESETS[activeSpringKey].damping || 32;
  let backdropUserPaused = isReducedMotionPreferred();
  let backdropInViewport = true;

  // Spatial Console state
  let consoleTrackIdx = 0;
  let consolePlaying = false;
  let consoleProgressPct = 36;
  let consoleSpatialMode = 'stereo';
  let consoleTickTimer = 0;

  // Morph & Pill telemetry state
  let pillToneIdx = 0;
  const morphLogEntries = [];

  function appendMorphLog(enMsg, esMsg) {
    const now = new Date();
    const stamp = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    morphLogEntries.unshift({ stamp, en: enMsg, es: esMsg });
    if (morphLogEntries.length > 4) morphLogEntries.pop();
    renderMorphLog();
  }

  function renderMorphLog() {
    if (!morphEventLogEl) return;
    if (morphLogEntries.length === 0) {
      morphEventLogEl.textContent = t(
        'Ready · Click "Open Morphing Menu (+)" or press Escape inside the menu to trace FLIP + exact focus return.',
        'Listo · Pulsa «Abrir Menú Morphing (+)» o Escape dentro del menú para trazar FLIP y el retorno exacto de foco.'
      );
      return;
    }
    morphEventLogEl.textContent = morphLogEntries
      .map((entry) => `[${entry.stamp}] ${t(entry.en, entry.es)}`)
      .join('\n');
  }

  function measureVisibleBlurNodes() {
    let count = 0;
    const all = document.querySelectorAll('*');
    for (let i = 0; i < all.length; i++) {
      const el = all[i];
      if (el.hidden || el.inert || el.closest('[hidden], [inert], [aria-hidden="true"]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const bf = cs.backdropFilter || cs.webkitBackdropFilter || '';
      if (bf && bf !== 'none' && bf.includes('blur(')) {
        count++;
      }
    }
    return count;
  }

  function updateBlurBudgetTelemetry() {
    const visible = measureVisibleBlurNodes();
    if (liquidBlurChip) {
      liquidBlurChip.textContent = `BLUR ${visible}/10`;
    }
    if (gpuBlurMeterVal) {
      gpuBlurMeterVal.textContent = `${visible} / 10`;
    }
  }

  function renderBackdropState() {
    const effectivePaused = backdropUserPaused || !backdropInViewport || isReducedMotionPreferred();
    if (backdropTrack) {
      backdropTrack.classList.toggle('is-paused', effectivePaused);
    }
    if (backdropToggleBtn) {
      backdropToggleBtn.setAttribute('aria-pressed', String(backdropUserPaused));
      backdropToggleBtn.textContent = backdropUserPaused
        ? t('Resume backdrop', 'Mover fondo')
        : t('Pause backdrop', 'Pausar fondo');
    }
  }

  function setBackdropEnv(envKey, { announce = false } = {}) {
    activeBackdropEnv = BACKDROP_ENVS.includes(envKey) ? envKey : 'grid';
    if (stageEl) stageEl.setAttribute('data-backdrop-env', activeBackdropEnv);
    envButtons.forEach((btn) => {
      const active = btn.getAttribute('data-backdrop-env') === activeBackdropEnv;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (announce) {
      const names = {
        grid: t('Optical Grid', 'Retícula Óptica'),
        horizon: t('Atmospheric Horizon', 'Horizonte Atmosférico'),
        type: t('Editorial Type', 'Tipografía Editorial')
      };
      dynamicPillCtrl.show(`${t('Backdrop', 'Fondo')} · ${names[activeBackdropEnv]}`);
    }
  }

  envButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setBackdropEnv(btn.getAttribute('data-backdrop-env'), { announce: true });
    });
  });

  if (backdropToggleBtn) {
    backdropToggleBtn.addEventListener('click', () => {
      backdropUserPaused = !backdropUserPaused;
      renderBackdropState();
    });
  }

  // Pause backdrop drift when Lab 1 is scrolled out of viewport
  let lab1Observer = null;
  if (lab1Section && typeof IntersectionObserver === 'function') {
    lab1Observer = new IntersectionObserver(
      (entries) => {
        backdropInViewport = Boolean(entries[0]?.isIntersecting);
        renderBackdropState();
      },
      { threshold: 0.05 }
    );
    lab1Observer.observe(lab1Section);
  }
  renderBackdropState();

  const dynamicPillCtrl = createDynamicPill({
    element: liquidPillEl,
    preset: activeSpringKey,
    defaultDuration: 3400
  });

  function renderConsoleState() {
    const track = CONSOLE_TRACKS[consoleTrackIdx] || CONSOLE_TRACKS[0];
    if (consoleTitleEl) consoleTitleEl.textContent = t(track.titleEn, track.titleEs);
    if (consoleSubEl) consoleSubEl.textContent = t(track.subEn, track.subEs);
    if (consoleFormatEl) consoleFormatEl.textContent = track.format;

    const elapsedSec = Math.round((consoleProgressPct / 100) * track.durationSec);
    if (consoleTimeElapsedEl) consoleTimeElapsedEl.textContent = formatTimecode(elapsedSec);
    if (consoleTimeTotalEl) consoleTimeTotalEl.textContent = formatTimecode(track.durationSec);
    if (consoleSeekSlider) consoleSeekSlider.value = String(Math.round(consoleProgressPct));
    if (consoleProgressFill) {
      consoleProgressFill.style.setProperty('--console-progress', (consoleProgressPct / 100).toFixed(4));
    }

    if (consoleWaveformEl) {
      consoleWaveformEl.classList.toggle('is-playing', consolePlaying && !isReducedMotionPreferred());
    }
    if (consolePlayBtn) {
      consolePlayBtn.setAttribute('aria-pressed', String(consolePlaying));
      consolePlayBtn.setAttribute(
        'aria-label',
        consolePlaying
          ? t('Pause acoustic preview', 'Pausar vista previa acústica')
          : t('Play acoustic preview', 'Reproducir vista previa acústica')
      );
      const playSvg = consolePlayBtn.querySelector('.console-icon-play');
      const pauseSvg = consolePlayBtn.querySelector('.console-icon-pause');
      if (playSvg) playSvg.hidden = consolePlaying;
      if (pauseSvg) pauseSvg.hidden = !consolePlaying;
    }

    const modeLabels = {
      stereo: t('Stereo', 'Estéreo'),
      binaural: t('Binaural', 'Binaural'),
      studio: t('Studio', 'Estudio')
    };
    if (consoleStatusEl) {
      consoleStatusEl.textContent = consolePlaying
        ? `${t('Playing', 'Reproduciendo')} · ${modeLabels[consoleSpatialMode]}`
        : `${t('Paused', 'En pausa')} · ${modeLabels[consoleSpatialMode]}`;
    }

    spatialModeButtons.forEach((btn) => {
      const active = btn.getAttribute('data-spatial-mode') === consoleSpatialMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function stopConsoleTicker() {
    if (consoleTickTimer) {
      window.clearInterval(consoleTickTimer);
      consoleTickTimer = 0;
    }
  }

  function setConsolePlaying(nextPlaying, { announce = false } = {}) {
    consolePlaying = Boolean(nextPlaying);
    stopConsoleTicker();
    if (consolePlaying) {
      consoleTickTimer = window.setInterval(() => {
        consoleProgressPct = consoleProgressPct >= 99 ? 0 : consoleProgressPct + 0.8;
        renderConsoleState();
      }, 600);
    }
    renderConsoleState();
    if (announce) {
      const track = CONSOLE_TRACKS[consoleTrackIdx];
      dynamicPillCtrl.show(
        consolePlaying
          ? `${t('Playing', 'Reproduciendo')} · ${t(track.titleEn, track.titleEs)}`
          : `${t('Paused', 'En pausa')} · ${t(track.titleEn, track.titleEs)}`,
        {
          tone: consolePlaying ? 'success' : 'neutral',
          actionLabel: consolePlaying ? t('Pause', 'Pausar') : t('Resume', 'Reanudar'),
          onAction: () => setConsolePlaying(!consolePlaying, { announce: true })
        }
      );
    }
  }

  if (consolePlayBtn) {
    consolePlayBtn.addEventListener('click', () => {
      setConsolePlaying(!consolePlaying, { announce: true });
    });
  }

  function switchConsoleTrack(delta) {
    const prevIdx = consoleTrackIdx;
    consoleTrackIdx = (consoleTrackIdx + delta + CONSOLE_TRACKS.length) % CONSOLE_TRACKS.length;
    consoleProgressPct = 14;
    renderConsoleState();
    const track = CONSOLE_TRACKS[consoleTrackIdx];
    dynamicPillCtrl.show(
      `${t('Track', 'Pista')} · ${t(track.titleEn, track.titleEs)}`,
      {
        tone: 'neutral',
        actionLabel: t('Undo', 'Deshacer'),
        onAction: () => {
          consoleTrackIdx = prevIdx;
          renderConsoleState();
          dynamicPillCtrl.show(t('Track restored', 'Pista restaurada'), { tone: 'success' });
        }
      }
    );
  }

  if (consolePrevBtn) consolePrevBtn.addEventListener('click', () => switchConsoleTrack(-1));
  if (consoleNextBtn) consoleNextBtn.addEventListener('click', () => switchConsoleTrack(1));

  if (consoleSeekSlider) {
    consoleSeekSlider.addEventListener('input', (e) => {
      consoleProgressPct = Number(e.target.value) || 0;
      renderConsoleState();
    });
  }

  spatialModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const prevMode = consoleSpatialMode;
      consoleSpatialMode = btn.getAttribute('data-spatial-mode') || 'stereo';
      renderConsoleState();
      dynamicPillCtrl.show(
        `${t('Spatial profile', 'Perfil espacial')} · ${btn.textContent.trim()}`,
        {
          actionLabel: t('Undo', 'Deshacer'),
          onAction: () => {
            consoleSpatialMode = prevMode;
            renderConsoleState();
            dynamicPillCtrl.show(t('Spatial profile restored', 'Perfil espacial restaurado'));
          }
        }
      );
    });
  });

  const consoleSpecularCtrl = consoleCardEl ? attachSpecularTilt(consoleCardEl, { maxShift: 18 }) : null;
  renderConsoleState();

  // Tab 2 · Draggable Optical Loupe
  opticalLoupeCtrl = createOpticalLoupe({
    stage: loupeArenaEl,
    puck: loupePuckEl,
    preset: activeSpringKey,
    onMove: ({ x, y, velocity, stretch }) => {
      if (loupeCoordsEl) loupeCoordsEl.textContent = `${x}, ${y}`;
      if (loupeTelemetryEl) {
        loupeTelemetryEl.textContent = `VEL ${velocity} · STRETCH ${stretch.toFixed(2)}x`;
      }
    }
  });

  refractScaleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scaleVal = btn.getAttribute('data-refract-scale') || '8';
      refractScaleButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (lensDispMap) lensDispMap.setAttribute('scale', scaleVal);
      dynamicPillCtrl.show(`${t('Rim refraction', 'Refracción de borde')} · ${scaleVal}px`);
    });
  });

  if (centerLoupeBtn) {
    centerLoupeBtn.addEventListener('click', () => {
      opticalLoupeCtrl?.center({ animate: true });
      dynamicPillCtrl.show(t('Optical loupe centered', 'Lupa óptica centrada'));
    });
  }

  // Tab 4 · Live SVG Spring Impulse Curve
  function renderSpringCurve() {
    const isReduced = activeSpringKey === 'reduced' || isReducedMotionPreferred();
    const k = isReduced ? 0 : customStiffness;
    const c = isReduced ? 0 : customDamping;
    const { points, settleMs, overshootPct, dampingRatio } = computeSpringCurvePoints({
      stiffness: k,
      damping: c,
      mass: 1,
      durationSec: 0.85,
      samples: 72
    });

    const leftX = 16;
    const rightX = 344;
    const baseY = 96;
    const targetY = 28;
    const spanX = rightX - leftX;
    const spanY = baseY - targetY;

    const coords = points.map((pt) => {
      const px = leftX + (pt.t / 0.85) * spanX;
      const py = Math.max(8, Math.min(106, baseY - pt.y * spanY));
      return `${px.toFixed(1)} ${py.toFixed(1)}`;
    });

    if (springCurvePathEl && coords.length > 1) {
      const dPath = `M ${coords[0]} L ${coords.slice(1).join(' L ')}`;
      springCurvePathEl.setAttribute('d', dPath);
      if (springCurveAreaEl) {
        springCurveAreaEl.setAttribute('d', `${dPath} L ${rightX} ${baseY} L ${leftX} ${baseY} Z`);
      }
    }

    if (springCurveDotEl) {
      const settleX = Math.min(rightX, leftX + (Math.min(settleMs, 850) / 850) * spanX);
      springCurveDotEl.setAttribute('cx', settleX.toFixed(1));
      springCurveDotEl.setAttribute('cy', String(targetY));
    }

    if (springSettleChip) {
      springSettleChip.textContent = `${t('SETTLE', 'ASIENTO')} ${settleMs}ms`;
    }
    if (springOvershootChip) {
      springOvershootChip.textContent = `${t('OVERSHOOT', 'SOBREIMPULSO')} ${overshootPct.toFixed(1)}%`;
    }
    if (springZetaChip) {
      springZetaChip.textContent = `ζ ${dampingRatio.toFixed(2)}`;
    }
  }

  function switchSpecimenPanel(panelKey, { announce = false } = {}) {
    activeLensKey = LENS_TABS[panelKey] ? panelKey : 'console';
    const meta = LENS_TABS[activeLensKey];

    Object.entries(specimenPanels).forEach(([key, panelEl]) => {
      if (!panelEl) return;
      const isActive = key === activeLensKey;
      panelEl.hidden = !isActive;
      panelEl.inert = !isActive;
    });

    if (liquidActiveChip) {
      liquidActiveChip.textContent = `${t('MODE', 'MODO')} · ${t(meta.labelEn, meta.labelEs).toUpperCase()}`;
    }

    if (activeLensKey === 'loupe') {
      requestAnimationFrame(() => opticalLoupeCtrl?.syncBounds({ recenter: true }));
    } else if (activeLensKey === 'physics') {
      renderSpringCurve();
    }

    if (announce) {
      dynamicPillCtrl.show(`${t('Active view', 'Vista activa')} · ${t(meta.labelEn, meta.labelEs)}`);
    } else if (liquidPillEl) {
      const pillTextEl = liquidPillEl.querySelector('[data-pill-text]');
      if (pillTextEl && !liquidPillEl.classList.contains('is-visible')) {
        pillTextEl.textContent = `${t('Active view', 'Vista activa')} · ${t(meta.labelEn, meta.labelEs)}`;
      }
    }

    requestAnimationFrame(() => {
      updateBlurBudgetTelemetry();
      refreshLoupeIfActive();
    });
  }

  slidingLensCtrl = createSlidingLens({
    container: liquidDockEl,
    itemSelector: '.liquid-dock-tab',
    lensElement: liquidThumbEl,
    activeAttr: 'aria-selected',
    preset: activeSpringKey,
    enableDrag: true,
    onChange: ({ value }) => {
      switchSpecimenPanel(value, { announce: true });
    },
    onPhysicsFrame: ({ stretchX, active }) => {
      if (gpuRafStatus) {
        gpuRafStatus.textContent = active ? 'ACTIVE · 60 FPS' : 'IDLE · 0%';
      }
      if (gpuStretchVal) {
        gpuStretchVal.textContent = `${stretchX.toFixed(2)}x`;
      }
    }
  });

  const morphingMenuCtrl = createMorphingMenu({
    trigger: liquidMorphTrigger,
    menu: liquidMorphMenu,
    itemSelector: '.liquid-morph-item',
    preset: activeSpringKey,
    onOpen: () => {
      appendMorphLog(
        'FLIP clip-path open (0 reflows) → focus moved to menuitem[0].',
        'Apertura FLIP clip-path (0 reflows) → foco movido a menuitem[0].'
      );
      requestAnimationFrame(() => {
        updateBlurBudgetTelemetry();
        refreshLoupeIfActive();
      });
    },
    onClose: () => {
      appendMorphLog(
        'Menu closed → focus restored strictly to #liquid-morph-trigger.',
        'Menú cerrado → foco restaurado exactamente en #liquid-morph-trigger.'
      );
      requestAnimationFrame(() => {
        updateBlurBudgetTelemetry();
        refreshLoupeIfActive();
      });
    },
    onSelect: async ({ value }) => {
      if (value === 'cycle-backdrop') {
        const nextIdx = (BACKDROP_ENVS.indexOf(activeBackdropEnv) + 1) % BACKDROP_ENVS.length;
        setBackdropEnv(BACKDROP_ENVS[nextIdx], { announce: true });
      } else if (value === 'export-tokens') {
        const snippet = [
          ':root {',
          '  --spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1);',
          '  --spring-fluid: cubic-bezier(0.16, 1, 0.3, 1);',
          '  --lens-blur: blur(20px) saturate(175%);',
          '  --lens-surface: rgba(248, 251, 255, 0.64);',
          '}'
        ].join('\n');
        await copyTextWithFallback(snippet);
        const msg = t('Action applied · CSS tokens copied', 'Acción aplicada · Tokens CSS copiados');
        dynamicPillCtrl.show(msg, { tone: 'success' });
        emitSuiteToast(msg, 'success');
      } else if (value === 'loupe-mode') {
        const toggleBtn = document.querySelector('[data-loupe-toggle]');
        if (toggleBtn) toggleBtn.click();
        const isOn = loupeOverlay && loupeOverlay.isActive();
        dynamicPillCtrl.show(
          isOn
            ? t('Action applied · Loupe Mode active', 'Acción aplicada · Modo Lupa activo')
            : t('Action applied · Loupe Mode closed', 'Acción aplicada · Modo Lupa cerrado')
        );
      } else if (value === 'color-scheme') {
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
          requestAnimationFrame(() => {
            updateWcagReadouts();
            renderGlassLabFn?.();
          });
        }
        const schemeName =
          nextTheme === 'dark'
            ? t('Darkroom', 'Cámara Oscura')
            : t('Glacial Optics', 'Óptica Glacial');
        dynamicPillCtrl.show(
          t(`Action applied · ${schemeName} scheme`, `Acción aplicada · Esquema ${schemeName}`)
        );
      } else if (value === 'copy-recipe') {
        const recipe =
          "import { createSlidingLens, createOpticalLoupe, createMorphingMenu, createDynamicPill } from './scripts/liquid-lens.js';";
        await copyTextWithFallback(recipe);
        const msg = t('Action applied · Liquid Lens recipe copied', 'Acción aplicada · Receta Liquid Lens copiada');
        dynamicPillCtrl.show(msg, { tone: 'success' });
        emitSuiteToast(msg, 'success');
      } else {
        dynamicPillCtrl.show(`${t('Action applied', 'Acción aplicada')} · ${value}`);
      }
    }
  });

  // Tab 3 · Morph & Pill buttons
  if (launchMorphBtn) {
    launchMorphBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      morphingMenuCtrl.open();
    });
  }

  if (triggerActionPillBtn) {
    triggerActionPillBtn.addEventListener('click', () => {
      appendMorphLog(
        'Dynamic Pill expanded (transform + clip-path, CLS = 0) with 44px Undo action.',
        'Píldora Dinámica expandida (transform + clip-path, CLS = 0) con acción Deshacer de 44px.'
      );
      dynamicPillCtrl.show(
        t('Optical preset archived', 'Perfil óptico archivado'),
        {
          tone: 'warning',
          duration: 4800,
          actionLabel: t('Undo', 'Deshacer'),
          onAction: () => {
            appendMorphLog(
              'Pill Undo action invoked → state restored without layout shift.',
              'Acción Deshacer ejecutada → estado restaurado sin salto de diseño.'
            );
            dynamicPillCtrl.show(t('Preset restored · CLS = 0', 'Perfil restaurado · CLS = 0'), { tone: 'success' });
          }
        }
      );
    });
  }

  if (cyclePillToneBtn) {
    cyclePillToneBtn.addEventListener('click', () => {
      const states = [
        { tone: 'neutral', en: 'Compositor state · Neutral idle', es: 'Estado compositor · Reposo neutro' },
        { tone: 'success', en: 'Audit check · 0 reflows verified', es: 'Auditoría · 0 reflows verificados' },
        { tone: 'warning', en: 'Blur monitor · Stay <= 10 surfaces', es: 'Monitor blur · Mantener <= 10 superficies' }
      ];
      pillToneIdx = (pillToneIdx + 1) % states.length;
      const st = states[pillToneIdx];
      dynamicPillCtrl.show(t(st.en, st.es), { tone: st.tone });
      appendMorphLog(`Pill tone switched to "${st.tone}".`, `Tono de píldora cambiado a «${st.tone}».`);
    });
  }

  function syncSpringTelemetryUI() {
    const presetObj = SPRING_PRESETS[activeSpringKey] || SPRING_PRESETS.snappy;
    const isReduced = activeSpringKey === 'reduced';
    const kDisplay = isReduced ? 0 : customStiffness;
    const cDisplay = isReduced ? 0 : customDamping;

    if (paramStiffnessEl) paramStiffnessEl.textContent = String(kDisplay);
    if (paramDampingEl) paramDampingEl.textContent = String(cDisplay);
    if (paramIorEl) paramIorEl.textContent = presetObj.ior.toFixed(2);
    if (paramStretchEl) paramStretchEl.textContent = `${presetObj.maxStretch.toFixed(2)}x`;
    if (stiffnessSlider) {
      stiffnessSlider.disabled = isReduced;
      if (!isReduced) stiffnessSlider.value = String(customStiffness);
    }
    if (dampingSlider) {
      dampingSlider.disabled = isReduced;
      if (!isReduced) dampingSlider.value = String(customDamping);
    }
    if (stiffnessValEl) stiffnessValEl.textContent = String(kDisplay);
    if (dampingValEl) dampingValEl.textContent = String(cDisplay);
    renderSpringCurve();
  }

  function applySpringPreset(presetKey, { announce = false } = {}) {
    const presetObj = SPRING_PRESETS[presetKey] || SPRING_PRESETS.snappy;
    activeSpringKey = presetObj.id;
    if (activeSpringKey !== 'reduced') {
      customStiffness = presetObj.stiffness;
      customDamping = presetObj.damping;
    }

    slidingLensCtrl.setPreset(activeSpringKey);
    opticalLoupeCtrl?.setPreset(activeSpringKey);
    morphingMenuCtrl.setPreset(activeSpringKey);
    dynamicPillCtrl.setPreset(activeSpringKey);

    springPresetButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-spring-preset') === activeSpringKey;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    syncSpringTelemetryUI();

    if (announce) {
      if (activeSpringKey === 'reduced' && !backdropUserPaused) {
        backdropUserPaused = true;
        renderBackdropState();
      }
      dynamicPillCtrl.show(
        `${t('Active physics', 'Física activa')} · ${getSpringLabel(activeSpringKey)}`
      );
    }
  }

  springPresetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-spring-preset') || 'snappy';
      applySpringPreset(key, { announce: true });
    });
  });

  if (stiffnessSlider) {
    stiffnessSlider.addEventListener('input', (e) => {
      customStiffness = Number(e.target.value) || 420;
      slidingLensCtrl.setSpringParams({ stiffness: customStiffness, damping: customDamping });
      opticalLoupeCtrl?.setSpringParams({ stiffness: customStiffness, damping: customDamping });
      syncSpringTelemetryUI();
    });
  }

  if (dampingSlider) {
    dampingSlider.addEventListener('input', (e) => {
      customDamping = Number(e.target.value) || 32;
      slidingLensCtrl.setSpringParams({ stiffness: customStiffness, damping: customDamping });
      opticalLoupeCtrl?.setSpringParams({ stiffness: customStiffness, damping: customDamping });
      syncSpringTelemetryUI();
    });
  }

  if (copySpringBtn) {
    copySpringBtn.addEventListener('click', async () => {
      const presetObj = SPRING_PRESETS[activeSpringKey] || SPRING_PRESETS.snappy;
      const payload = JSON.stringify(
        {
          ...presetObj,
          stiffness: activeSpringKey === 'reduced' ? 0 : customStiffness,
          damping: activeSpringKey === 'reduced' ? 0 : customDamping
        },
        null,
        2
      );
      const copied = await copyTextWithFallback(payload);
      const label = getSpringLabel(activeSpringKey);
      const msg = copied
        ? `${t('Parameters copied', 'Parámetros copiados')} · ${label}`
        : `${t('Active profile', 'Perfil activo')} · stiffness ${customStiffness}, damping ${customDamping}`;
      dynamicPillCtrl.show(msg, { tone: copied ? 'success' : 'neutral' });
      if (copied) emitSuiteToast(msg, 'success');
    });
  }

  const lab1CodeCopyCtrl = copyLab1CodeBtn
    ? attachCopyMorph(copyLab1CodeBtn, {
        getText: () => lab1CodeSnippet?.textContent?.trim() || '',
        getCopiedLabel: () => t('Copied snippet', 'Código copiado'),
        getDefaultLabel: () => t('Copy snippet', 'Copiar código')
      })
    : null;

  applySpringPreset(activeSpringKey, { announce: false });
  switchSpecimenPanel(activeLensKey, { announce: false });

  window.addEventListener(
    'pagehide',
    () => {
      stopConsoleTicker();
      lab1Observer?.disconnect?.();
      labRevealCtrl?.destroy?.();
      consoleSpecularCtrl?.destroy?.();
      slidingLensCtrl?.destroy?.();
      opticalLoupeCtrl?.destroy?.();
      morphingMenuCtrl?.destroy?.();
      dynamicPillCtrl?.destroy?.();
      lab1CodeCopyCtrl?.destroy?.();
    },
    { once: true }
  );

  // ==========================================================================
  // 2. Lab 2 · Optical Glass Material Workbench (4 Layers + Live WCAG 2.2 AA)
  // ==========================================================================
  const glassStageBackdrop = document.getElementById('glass-stage-backdrop');
  const glassSpecimen = document.getElementById('glass-specimen');
  const glassLayerCount = document.getElementById('glass-layer-count');
  const glassCssReadout = document.getElementById('glass-css-readout');
  const layerButtons = document.querySelectorAll('[data-glass-layer]');
  const glassVariantButtons = document.querySelectorAll('[data-glass-variant]');
  const wbBackdropButtons = document.querySelectorAll('[data-wb-backdrop].lab-seg-btn');
  const wbExportButtons = document.querySelectorAll('[data-wb-export-fmt]');
  const wbCopyBtn = document.getElementById('btn-copy-wb-code');

  const wbBlurSlider = document.getElementById('wb-blur-slider');
  const wbAlphaSlider = document.getElementById('wb-alpha-slider');
  const wbSpecularSlider = document.getElementById('wb-specular-slider');
  const wbSheenSlider = document.getElementById('wb-sheen-slider');
  const wbBlurVal = document.getElementById('wb-blur-val');
  const wbAlphaVal = document.getElementById('wb-alpha-val');
  const wbSpecularVal = document.getElementById('wb-specular-val');
  const wbSheenVal = document.getElementById('wb-sheen-val');

  const wbWcagPrimaryRatio = document.getElementById('wb-wcag-primary-ratio');
  const wbWcagPrimaryBadge = document.getElementById('wb-wcag-primary-badge');
  const wbWcagSecondaryRatio = document.getElementById('wb-wcag-secondary-ratio');
  const wbWcagSecondaryBadge = document.getElementById('wb-wcag-secondary-badge');
  const wbConcentricVal = document.getElementById('wb-concentric-val');

  const glassState = {
    blur: true,
    specular: true,
    refraction: true,
    elevation: true,
    variant: 'neutral',
    blurPx: 20,
    alphaPct: 72,
    specularPct: 96,
    sheenPct: 62,
    backdrop: 'mist',
    exportFmt: 'css'
  };

  function buildWorkbenchExportCode(isFlat, isIce, shadows) {
    const alphaDec = (glassState.alphaPct / 100).toFixed(2);
    if (isFlat) {
      return (
        t(
          '/* Anti-pattern: opacity only, zero optical physics */\n',
          '/* Antipatrón: solo transparencia sin física óptica */\n'
        ) +
        'background: rgba(255, 255, 255, 0.45);\n' +
        'backdrop-filter: none;\n' +
        'border: none;\n' +
        'box-shadow: none;'
      );
    }

    if (glassState.exportFmt === 'tailwind') {
      return [
        '@theme {',
        `  --glass-blur-custom: blur(${glassState.blurPx}px) saturate(165%);`,
        `  --glass-opacity-custom: ${alphaDec};`,
        `  --glass-specular-intensity: ${(glassState.specularPct / 100).toFixed(2)};`,
        `  --glass-sheen-intensity: ${(glassState.sheenPct / 100).toFixed(2)};`,
        '}'
      ].join('\n');
    }

    if (glassState.exportFmt === 'json') {
      return JSON.stringify(
        {
          loupe: {
            surface: {
              variant: glassState.variant,
              blur: { $value: `${glassState.blurPx}px`, $type: 'dimension' },
              opacity: { $value: Number(alphaDec), $type: 'number' },
              specular: { $value: `${glassState.specularPct}%`, $type: 'number' },
              sheen: { $value: `${glassState.sheenPct}%`, $type: 'number' }
            }
          }
        },
        null,
        2
      );
    }

    const lines = [
      isIce
        ? `background-color: color-mix(in srgb, var(--viz-bar-ice-end) ${glassState.alphaPct}%, transparent);`
        : `background-color: color-mix(in srgb, var(--bg-surface-solid) ${glassState.alphaPct}%, transparent);`,
      glassState.blur
        ? `backdrop-filter: blur(${glassState.blurPx}px) saturate(165%);`
        : t('/* Layer 1 off: no blur */', '/* Capa 1 desactivada: sin desenfoque */'),
      glassState.specular
        ? `border: 1px solid var(--border-hairline-strong); /* rim ${glassState.specularPct}% */`
        : t('/* Layer 2 off: no specular rim */', '/* Capa 2 desactivada: sin borde especular */'),
      glassState.refraction
        ? `background-image: linear-gradient(145deg, color-mix(in srgb, var(--bg-surface-elevated) ${glassState.sheenPct}%, transparent) 0%, transparent 64%);`
        : t('/* Layer 3 off: no refraction */', '/* Capa 3 desactivada: sin refracción */'),
      shadows.length ? `box-shadow: ${shadows.join(', ')};` : 'box-shadow: none;'
    ];
    return lines.join('\n');
  }

  function updateWorkbenchWcagMetrics(isFlat, isIce) {
    const styles = getComputedStyle(document.documentElement);
    const primaryInk = parseCssColor(styles.getPropertyValue('--text-primary')) || { r: 16, g: 21, b: 34, a: 1 };
    const secondaryInk = parseCssColor(styles.getPropertyValue('--text-secondary')) || { r: 70, g: 81, b: 100, a: 1 };
    const solidSurface = parseCssColor(
      styles.getPropertyValue(isIce ? '--viz-bar-ice-end' : '--bg-surface-solid')
    ) || { r: 247, g: 249, b: 252, a: 1 };

    let backdropToken = '--bg-main';
    if (glassState.backdrop === 'grid') backdropToken = '--bg-surface-solid';
    else if (glassState.backdrop === 'cobalt') backdropToken = '--horizon-sky-start';
    const baseBackdrop = parseCssColor(styles.getPropertyValue(backdropToken)) || { r: 236, g: 241, b: 246, a: 1 };

    const effAlpha = isFlat ? 0.45 : glassState.alphaPct / 100;
    const glassLayer = { r: solidSurface.r, g: solidSurface.g, b: solidSurface.b, a: effAlpha };
    const compositedSurface = compositeOver(glassLayer, baseBackdrop);

    const primaryRatio = contrastRatio(primaryInk, compositedSurface);
    const secondaryRatio = contrastRatio(secondaryInk, compositedSurface);

    const applyBadge = (ratioEl, badgeEl, ratio) => {
      if (ratioEl) ratioEl.textContent = `${ratio.toFixed(2)}:1`;
      if (badgeEl) {
        if (ratio >= 7) {
          badgeEl.textContent = 'AAA';
          badgeEl.className = 'badge-success';
        } else if (ratio >= 4.5) {
          badgeEl.textContent = 'AA';
          badgeEl.className = 'badge-success';
        } else {
          badgeEl.textContent = t('RISK', 'RIESGO');
          badgeEl.className = 'badge-reject';
        }
      }
    };

    applyBadge(wbWcagPrimaryRatio, wbWcagPrimaryBadge, primaryRatio);
    applyBadge(wbWcagSecondaryRatio, wbWcagSecondaryBadge, secondaryRatio);

    if (wbConcentricVal) {
      const isDesktop = window.innerWidth >= 768;
      const rOuter = isDesktop ? 28 : 22;
      const pad = isDesktop ? 16 : 12;
      wbConcentricVal.textContent = `${rOuter} − ${pad} = ${Math.max(4, rOuter - pad)}px`;
    }
  }

  function renderGlassLab() {
    if (!glassSpecimen) return;
    const isFlat = glassState.variant === 'flat';
    const isIce = glassState.variant === 'ice';

    glassSpecimen.classList.toggle('is-flat-antipattern', isFlat);
    glassSpecimen.classList.toggle('is-ice', isIce);
    glassSpecimen.classList.toggle('has-blur', !isFlat && glassState.blur);
    glassSpecimen.classList.toggle('has-specular', !isFlat && glassState.specular);
    glassSpecimen.classList.toggle('has-refraction', !isFlat && !isIce && glassState.refraction);

    glassSpecimen.style.setProperty('--wb-blur', `${glassState.blurPx}px`);
    glassSpecimen.style.setProperty('--wb-alpha', `${glassState.alphaPct}%`);
    glassSpecimen.style.setProperty('--wb-sheen', `${glassState.sheenPct}%`);

    if (glassStageBackdrop) {
      glassStageBackdrop.setAttribute('data-wb-backdrop', glassState.backdrop);
    }

    const specStrength = Math.max(0, Math.min(1, glassState.specularPct / 100));
    const shadows = [];
    if (!isFlat && glassState.specular && specStrength > 0) {
      shadows.push(
        `inset 0 1px 0 color-mix(in srgb, var(--bg-surface-solid) ${Math.round(specStrength * 100)}%, transparent)`
      );
      shadows.push('var(--specular-rim)');
    }
    if (!isFlat && glassState.elevation) shadows.push('var(--shadow-convex)');
    glassSpecimen.style.boxShadow = shadows.length ? shadows.join(', ') : 'none';

    layerButtons.forEach((btn) => {
      const key = btn.getAttribute('data-glass-layer');
      const pressed = !isFlat && Boolean(glassState[key]);
      btn.setAttribute('aria-pressed', String(pressed));
      btn.disabled = isFlat;
      const stateEl = btn.querySelector('.layer-toggle-state');
      if (stateEl) stateEl.textContent = pressed ? t('ON', 'ACTIVA') : t('OFF', 'INACTIVA');
    });

    [wbBlurSlider, wbAlphaSlider, wbSpecularSlider, wbSheenSlider].forEach((slider) => {
      if (slider) slider.disabled = isFlat;
    });
    if (wbBlurVal) wbBlurVal.textContent = `${glassState.blurPx}px`;
    if (wbAlphaVal) wbAlphaVal.textContent = `${glassState.alphaPct}%`;
    if (wbSpecularVal) wbSpecularVal.textContent = `${glassState.specularPct}%`;
    if (wbSheenVal) wbSheenVal.textContent = `${glassState.sheenPct}%`;

    const activeCount = isFlat
      ? 0
      : [glassState.blur, glassState.specular, glassState.refraction, glassState.elevation].filter(Boolean).length;

    if (glassLayerCount) {
      glassLayerCount.textContent = isFlat
        ? t('Flat anti-pattern (0/4 layers)', 'Antipatrón plano (0/4 capas)')
        : t(`${activeCount}/4 physical layers active`, `${activeCount}/4 capas físicas activas`);
    }

    if (glassCssReadout) {
      glassCssReadout.textContent = buildWorkbenchExportCode(isFlat, isIce, shadows);
    }

    updateWorkbenchWcagMetrics(isFlat, isIce);
  }

  renderGlassLabFn = renderGlassLab;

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

  wbBackdropButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      glassState.backdrop = btn.getAttribute('data-wb-backdrop') || 'mist';
      wbBackdropButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGlassLab();
    });
  });

  wbExportButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      glassState.exportFmt = btn.getAttribute('data-wb-export-fmt') || 'css';
      wbExportButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGlassLab();
    });
  });

  if (wbBlurSlider) {
    wbBlurSlider.addEventListener('input', (e) => {
      glassState.blurPx = Number(e.target.value) || 0;
      renderGlassLab();
    });
  }
  if (wbAlphaSlider) {
    wbAlphaSlider.addEventListener('input', (e) => {
      glassState.alphaPct = Number(e.target.value) || 72;
      renderGlassLab();
    });
  }
  if (wbSpecularSlider) {
    wbSpecularSlider.addEventListener('input', (e) => {
      glassState.specularPct = Number(e.target.value) || 0;
      renderGlassLab();
    });
  }
  if (wbSheenSlider) {
    wbSheenSlider.addEventListener('input', (e) => {
      glassState.sheenPct = Number(e.target.value) || 0;
      renderGlassLab();
    });
  }

  const wbCopyCtrl = wbCopyBtn
    ? attachCopyMorph(wbCopyBtn, {
        getText: () => glassCssReadout?.textContent?.trim() || '',
        getCopiedLabel: () => t('Copied', 'Copiado'),
        getDefaultLabel: () => t('Copy code', 'Copiar código')
      })
    : null;

  window.addEventListener('pagehide', () => wbCopyCtrl?.destroy?.(), { once: true });

  renderGlassLab();

  // ==========================================================================
  // 3. Lab 3 · Single Light Source & Live Neon Glow Auditor
  // ==========================================================================
  const lightingTile = document.getElementById('lighting-tile');
  const lightingTitle = document.getElementById('lighting-tile-title');
  const lightingNote = document.getElementById('lighting-tile-note');
  const lightingAuditBadge = document.getElementById('lighting-audit-badge');
  const lightingAuditDetail = document.getElementById('lighting-audit-detail');
  const lightingButtons = document.querySelectorAll('[data-light-mode]');

  let currentLightMode = 'convex';

  const LIGHT_MODES = {
    convex: {
      className: 'lighting-tile mode-convex',
      titleEn: 'Elevated Convex Surface',
      titleEs: 'Superficie Convexa Elevada',
      noteEn: 'Top-left specular highlight (inset 0 1px 0) paired with a downward-right multi-stop cast shadow.',
      noteEs: 'Realce especular arriba-izquierda (inset 0 1px 0) y sombra proyectada multicapa abajo-derecha.',
      testShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 4px 12px rgba(20, 21, 24, 0.06), 0 18px 40px rgba(20, 21, 24, 0.10)'
    },
    concave: {
      className: 'lighting-tile mode-concave',
      titleEn: 'Concave Cavity / Track',
      titleEs: 'Cavidad Cóncava / Riel',
      noteEn: 'Top-left inner shadow (inset 1px 2px 4px) paired with a subtle bottom-right edge catch-light.',
      noteEs: 'Sombra interior arriba-izquierda (inset 1px 2px 4px) y destello sutil de borde abajo-derecha.',
      testShadow: 'inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85)'
    },
    glow: {
      className: 'lighting-tile mode-glow-bad',
      titleEn: 'Impossible Neon Glow (Forbidden)',
      titleEs: 'Halo Neón Imposible (Prohibido)',
      noteEn: 'Saturated halo with zero directional offset (0 0 32px rgba(99, 102, 241, 0.55)): violates physical lighting.',
      noteEs: 'Halo saturado sin desplazamiento direccional (0 0 32px rgba(99, 102, 241, 0.55)): contradice la física de luz.',
      testShadow: '0 0 32px rgba(99, 102, 241, 0.55)'
    }
  };

  function renderLightingMode(modeKey) {
    currentLightMode = LIGHT_MODES[modeKey] ? modeKey : 'convex';
    const cfg = LIGHT_MODES[currentLightMode];
    const title = t(cfg.titleEn, cfg.titleEs);
    const note = t(cfg.noteEn, cfg.noteEs);
    if (lightingTile) lightingTile.className = cfg.className;
    if (lightingTitle) lightingTitle.textContent = title;
    if (lightingNote) lightingNote.textContent = note;

    // Run real Loupe DOM auditor on an isolated probe with this shadow
    const sandbox = document.createElement('div');
    sandbox.style.position = 'absolute';
    sandbox.style.left = '-9999px';
    sandbox.style.pointerEvents = 'none';
    const probe = document.createElement('article');
    probe.className = 'card';
    probe.style.boxShadow = cfg.testShadow;
    probe.textContent = title;
    sandbox.appendChild(probe);
    document.body.appendChild(sandbox);
    const result = runLoupeDomAudit(sandbox);
    sandbox.remove();

    if (lightingAuditBadge && lightingAuditDetail) {
      if (result.passed && result.totalIssues === 0) {
        lightingAuditBadge.className = 'badge-success';
        lightingAuditBadge.textContent = t('PASSED · 0 ISSUES', 'APROBADO · 0 INCIDENCIAS');
        lightingAuditDetail.textContent = t(
          'scripts/loupe-auditor.js validates this directional physical shadow with zero false positives.',
          'scripts/loupe-auditor.js valida esta sombra física direccional sin falsos positivos.'
        );
      } else {
        lightingAuditBadge.className = 'badge-reject';
        lightingAuditBadge.textContent = t(
          `CRITICAL_REJECT · ${result.totalIssues} ISSUE`,
          `CRITICAL_REJECT · ${result.totalIssues} INCIDENCIA`
        );
        lightingAuditDetail.textContent = t(
          'Blocked by Loupe auditor: impossible outward neon glow with zero directional offset violates the Single Light Source Law.',
          result.issues[0].reason
        );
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
  // 4. Lab 4 · Interactive Concentric Radii Calculator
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
        ? t(
            `R_inner = max(4px, ${rOuter}px − ${padding}px) = ${rInnerExact}px`,
            `R_interno = max(4px, ${rOuter}px − ${padding}px) = ${rInnerExact}px`
          )
        : t(
            `Defect (equal radii): R_outer = ${rOuter}px and R_inner = ${rOuter}px (corner pinch)`,
            `Defecto (radios iguales): R_externo = ${rOuter}px y R_interno = ${rOuter}px (pellizco en esquinas)`
          );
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
  // 5. Lab 5 · Optical Centering of Asymmetric Icons (Zero Dead UI)
  // ==========================================================================
  const opticalRow = document.getElementById('optical-icons-row');
  const opticalModeButtons = document.querySelectorAll('[data-optical-mode]');
  const opticalGlyphButtons = document.querySelectorAll('.optical-circle-btn[data-optical-glyph]');
  const opticalActiveReadout = document.getElementById('optical-active-readout');
  const guidesToggleBtn = document.getElementById('btn-toggle-guides');

  const OPTICAL_GLYPHS = {
    play: {
      opticalEn:
        'Play · Optical mode active (translateX(+1.5px)): the triangle concentrates visual mass on the left edge; shifting +1.5px aligns its optical centroid with the circle.',
      opticalEs:
        'Reproducir · Modo óptico activo (translateX(+1.5px)): el triángulo concentra su masa visual en el borde izquierdo; desplazarlo +1.5px alinea su centroide óptico con el círculo.',
      geometricEn:
        'Play · Mathematical mode (translate(0px, 0px)): centered strictly by bounding box; the right tip leaves visual space and the glyph feels pulled left.',
      geometricEs:
        'Reproducir · Modo matemático (translate(0px, 0px)): centrado solo por caja delimitadora; la punta derecha deja vacío visual y el ícono parece desplazado a la izquierda.'
    },
    'arrow-ne': {
      opticalEn:
        'NE Arrow · Optical mode active (translate(+0.5px, -0.5px)): the arrowhead concentrates mass top-right; shifting +0.5px / -0.5px balances the diagonal inside the circle.',
      opticalEs:
        'Flecha NE · Modo óptico activo (translate(+0.5px, -0.5px)): la punta diagonal concentra peso visual arriba-derecha; compensar +0.5px / -0.5px equilibra la diagonal dentro del círculo.',
      geometricEn:
        'NE Arrow · Mathematical mode (translate(0px, 0px)): without diagonal offset, the arrowhead feels pulled toward the bottom-left quadrant.',
      geometricEs:
        'Flecha NE · Modo matemático (translate(0px, 0px)): sin desplazamiento diagonal, la punta parece retraída hacia el cuadrante inferior-izquierdo.'
    },
    'chevron-left': {
      opticalEn:
        'Left Chevron · Optical mode active (translateX(-1px)): the open arms pull visual weight right; shifting -1px centers the vertex perceptually.',
      opticalEs:
        'Chevron Izq. · Modo óptico activo (translateX(-1px)): los extremos abiertos desplazan la masa visual hacia la derecha; moverlo -1px centra el vértice perceptivamente.',
      geometricEn:
        'Left Chevron · Mathematical mode (translate(0px, 0px)): without horizontal correction, the open arms make the chevron feel shifted right.',
      geometricEs:
        'Chevron Izq. · Modo matemático (translate(0px, 0px)): sin corrección horizontal, las dos ramas abiertas hacen que el chevron parezca corrido hacia la derecha.'
    },
    'chevron-right': {
      opticalEn:
        'Right Chevron · Optical mode active (translateX(+1px)): the open arms pull visual weight left; shifting +1px balances the vertex inside the button.',
      opticalEs:
        'Chevron Der. · Modo óptico activo (translateX(+1px)): los extremos abiertos desplazan la masa visual hacia la izquierda; compensar +1px equilibra el vértice en el botón.',
      geometricEn:
        'Right Chevron · Mathematical mode (translate(0px, 0px)): without horizontal correction, the left opening makes the vertex feel recessed left.',
      geometricEs:
        'Chevron Der. · Modo matemático (translate(0px, 0px)): sin corrección horizontal, la apertura izquierda hace que el vértice parezca retraído hacia la izquierda.'
    }
  };

  let opticalMode = 'optical';
  let activeGlyphKey = 'play';
  let guidesVisible = false;

  const opticalOffsetEls = document.querySelectorAll('.optical-icon-offset');
  opticalOffsetEls.forEach((el) => {
    el.dataset.opticalText = el.textContent.trim();
  });

  function renderOpticalReadout() {
    if (!opticalActiveReadout) return;
    const glyphData = OPTICAL_GLYPHS[activeGlyphKey] || OPTICAL_GLYPHS.play;
    opticalActiveReadout.textContent = opticalMode === 'geometric'
      ? t(glyphData.geometricEn, glyphData.geometricEs)
      : t(glyphData.opticalEn, glyphData.opticalEs);
  }

  function renderGuidesButton() {
    if (!guidesToggleBtn) return;
    guidesToggleBtn.setAttribute('aria-pressed', String(guidesVisible));
    guidesToggleBtn.textContent = guidesVisible
      ? t('Hide optical reticle', 'Ocultar retícula óptica')
      : t('Show optical reticle', 'Mostrar retícula óptica');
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
      guidesVisible = !guidesVisible;
      renderGuidesButton();
      opticalRow.classList.toggle('show-guides', guidesVisible);
    });
  }

  renderGuidesButton();
  renderOpticalReadout();

  // ==========================================================================
  // 6. Lab 6 · Live Mathematical WCAG 2.2 AA Contrast Meter
  // ==========================================================================
  function updateWcagReadouts() {
    const grid = document.getElementById('wcag-live-grid');
    if (!grid) return;

    const styles = getComputedStyle(document.documentElement);
    const baseBg = parseCssColor(styles.getPropertyValue('--bg-main')) || { r: 236, g: 241, b: 246, a: 1 };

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
        const level = ratio >= 7 ? 'AAA' : (ratio >= pair.threshold ? 'AA' : t('CHECK', 'REVISAR'));
        levelEl.textContent = level;
        levelEl.className = ratio >= pair.threshold ? 'badge-success wcag-level' : 'badge-reject wcag-level';
      }
    });
  }

  updateWcagReadouts();

  // ==========================================================================
  // 7. Lab 7 · Spatial Studio Glass & Native Micro-Telemetry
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

  let scrimActive = true;
  let currentDockArchetype = 'detached';
  let lastDockFeedbackMode = { kind: 'archetype' };

  function updateTrajectoryArc(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const tVal = clamped / 100;
    const p0x = 20;
    const p0y = 82;
    const p1x = 140;
    const p1y = -14;
    const p2x = 260;
    const p2y = 82;

    const mt = 1 - tVal;
    const cx = mt * mt * p0x + 2 * mt * tVal * p1x + tVal * tVal * p2x;
    const cy = mt * mt * p0y + 2 * mt * tVal * p1y + tVal * tVal * p2y;

    if (arcNode) {
      arcNode.setAttribute('cx', cx.toFixed(1));
      arcNode.setAttribute('cy', cy.toFixed(1));
    }
    if (arcSvg) {
      arcSvg.setAttribute(
        'aria-label',
        t(`Cycle trajectory arc at ${clamped}%`, `Arco de trayectoria de ciclo al ${clamped}%`)
      );
    }
    if (arcOutput) arcOutput.textContent = `${clamped}%`;
    if (cycleMetricVal) cycleMetricVal.textContent = (18 + tVal * 10.5).toFixed(1);
    if (energyMetricVal) energyMetricVal.textContent = (0.85 + tVal * 2.4).toFixed(2);
    if (progressFill) progressFill.style.setProperty('--progress-scale', (clamped / 100).toFixed(4));
    if (progressPctLabel) progressPctLabel.textContent = `${clamped}%`;
  }

  function updateSpectrumBar(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    if (spectrumThumb) spectrumThumb.style.setProperty('--thumb-ratio', (clamped / 100).toFixed(4));
    if (spectrumOutput) spectrumOutput.textContent = `${clamped} idx`;
    if (spectrumMetricVal) spectrumMetricVal.textContent = String(clamped);
    if (spectrumStateLabel) {
      if (clamped < 35) spectrumStateLabel.textContent = t('Optimal', 'Óptimo');
      else if (clamped < 70) spectrumStateLabel.textContent = t('Moderate', 'Moderado');
      else spectrumStateLabel.textContent = t('Elevated', 'Elevado');
    }
  }

  function renderScrimState() {
    if (!scrimToggleBtn || !telemetrySurface) return;
    scrimToggleBtn.setAttribute('aria-pressed', String(scrimActive));
    scrimToggleBtn.classList.toggle('active', scrimActive);
    telemetrySurface.classList.toggle('has-scrim', scrimActive);
    const stateEl = scrimToggleBtn.querySelector('.layer-toggle-state');
    if (stateEl) stateEl.textContent = scrimActive ? t('ON', 'ACTIVA') : t('OFF', 'INACTIVA');
    if (scrimStatusBadge) {
      scrimStatusBadge.textContent = scrimActive
        ? t('AA Scrim ≥ 4.5:1', 'Velo AA ≥ 4.5:1')
        : t('No scrim (AA risk)', 'Sin velo (riesgo AA)');
    }
  }

  const TELEMETRY_PRESETS = [
    {
      arc: 68,
      spectrum: 42,
      labelEn: 'Balanced profile (68% cycle · 42 idx)',
      labelEs: 'Perfil equilibrado (68% ciclo · 42 idx)'
    },
    {
      arc: 86,
      spectrum: 24,
      labelEn: 'Peak efficiency profile (86% cycle · 24 idx)',
      labelEs: 'Perfil eficiencia máxima (86% ciclo · 24 idx)'
    },
    {
      arc: 34,
      spectrum: 76,
      labelEn: 'Peak load profile (34% cycle · 76 idx)',
      labelEs: 'Perfil carga pico (34% ciclo · 76 idx)'
    }
  ];
  let presetIndex = 0;

  function renderDockFeedback() {
    if (!dockFeedback) return;
    if (lastDockFeedbackMode.kind === 'slot' && lastDockFeedbackMode.btn) {
      const slotLabel = lastDockFeedbackMode.btn.getAttribute('aria-label') || '';
      dockFeedback.textContent = t(
        `Active destination: ${slotLabel} (solid filled icon; inactive items use 1.5px stroke).`,
        `Destino activo: ${slotLabel} (ícono relleno sólido; inactivos con trazo de 1.5px).`
      );
    } else if (lastDockFeedbackMode.kind === 'fab') {
      const preset = TELEMETRY_PRESETS[presetIndex];
      dockFeedback.textContent = t(
        `Floating button action triggered: ${preset.labelEn}`,
        `Acción del botón flotante ejecutada: ${preset.labelEs}`
      );
    } else {
      dockFeedback.textContent = currentDockArchetype === 'detached'
        ? t(
            'Archetype A: floating capsule with a detached circular button sharing the exact radius and material.',
            'Arquetipo A: cápsula flotante con botón circular separado del mismo radio y material.'
          )
        : t(
            'Archetype B: floating bar with an elevated central circular action button.',
            'Arquetipo B: barra flotante con botón circular central elevado.'
          );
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
      scrimActive = !scrimActive;
      renderScrimState();
    });
    renderScrimState();
  }

  dockLayoutButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentDockArchetype = btn.getAttribute('data-dock-archetype') || 'detached';
      lastDockFeedbackMode = { kind: 'archetype' };
      dockLayoutButtons.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle('active', isSelected);
        b.setAttribute('aria-pressed', String(isSelected));
      });
      if (dockContainer) {
        dockContainer.classList.toggle('dock-row-detached', currentDockArchetype === 'detached');
        dockContainer.classList.toggle('dock-bar-centered', currentDockArchetype === 'centered');
      }
      renderDockFeedback();
      refreshLoupeIfActive();
    });
  });

  dockItemButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dockItemButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      lastDockFeedbackMode = { kind: 'slot', btn };
      renderDockFeedback();
    });
  });

  if (dockFabBtn) {
    dockFabBtn.addEventListener('click', () => {
      presetIndex = (presetIndex + 1) % TELEMETRY_PRESETS.length;
      const preset = TELEMETRY_PRESETS[presetIndex];
      if (arcSlider) arcSlider.value = String(preset.arc);
      if (spectrumSlider) spectrumSlider.value = String(preset.spectrum);
      updateTrajectoryArc(preset.arc);
      updateSpectrumBar(preset.spectrum);
      lastDockFeedbackMode = { kind: 'fab' };
      renderDockFeedback();
    });
  }

  // ==========================================================================
  // 9. Lab 8: Curated Animation Handbook & Calibrated Motion Primitives
  // ==========================================================================
  const hbPressBtn = document.getElementById('handbook-press-btn');
  const hbPressReadout = document.getElementById('handbook-press-readout');
  const hbFlipTrack = document.getElementById('handbook-flip-track');
  const hbFlipBtn = document.getElementById('handbook-flip-btn');
  const hbStaggerList = document.getElementById('handbook-stagger-list');
  const hbStaggerBtn = document.getElementById('handbook-stagger-btn');
  const hbCounterVal = document.getElementById('handbook-counter-val');
  const hbCounterBtn = document.getElementById('handbook-counter-btn');
  const hbSwipeCard = document.getElementById('handbook-swipe-card');
  const hbSwipeReset = document.getElementById('handbook-swipe-reset');
  const hbShakeTarget = document.getElementById('handbook-shake-target');
  const hbShakeLabel = document.getElementById('handbook-shake-label');
  const hbShakeBtn = document.getElementById('handbook-shake-btn');
  const hbCliCopyBtn = document.getElementById('handbook-cli-copy');

  const hbSearchInput = document.getElementById('handbook-search');
  const hbCategorySelect = document.getElementById('handbook-category');
  const hbTierButtons = document.querySelectorAll('[data-handbook-tier]');
  const hbResultsSummary = document.getElementById('handbook-results-summary');
  const hbResultsList = document.getElementById('handbook-results-list');
  const hbMoreBtn = document.getElementById('handbook-more-btn');

  let hbPressState = false;
  let hbCounterCtrl = null;
  let hbShakeTimer = 0;
  let hbCurrentTier = 'all';
  let hbCurrentCategory = 'all';
  let hbCurrentSearch = '';
  let hbVisibleLimit = 12;

  function renderPressReadout() {
    if (!hbPressReadout) return;
    hbPressReadout.textContent = hbPressState
      ? t(
          'Pressed · scale(0.96) in 80ms (pointer capture active).',
          'Presionado · scale(0.96) en 80ms (captura de puntero activa).'
        )
      : t(
          'Idle · pointercancel & blur guards active.',
          'Reposo · guardias pointercancel y blur activas.'
        );
  }

  const hbPressCtrl = hbPressBtn
    ? attachTactilePress(hbPressBtn, {
        onPressChange: (pressed) => {
          hbPressState = pressed;
          renderPressReadout();
        }
      })
    : null;

  if (hbFlipBtn && hbFlipTrack) {
    hbFlipBtn.addEventListener('click', () => {
      const chips = Array.from(hbFlipTrack.querySelectorAll('.handbook-flip-chip'));
      if (chips.length < 2) return;
      runFlipTransition(chips, () => {
        hbFlipTrack.appendChild(chips[0]);
      });
    });
  }

  const hbStaggerCtrl = hbStaggerList
    ? observeScrollReveal(hbStaggerList.querySelectorAll('.handbook-stagger-bar'), {
        staggerMs: 55,
        maxDelayMs: 280
      })
    : null;

  if (hbStaggerBtn && hbStaggerCtrl) {
    hbStaggerBtn.addEventListener('click', () => {
      hbStaggerCtrl.replay();
    });
  }

  if (hbCounterBtn && hbCounterVal) {
    hbCounterBtn.addEventListener('click', () => {
      hbCounterCtrl?.cancel?.();
      hbCounterCtrl = animateCounter(hbCounterVal, {
        from: 0,
        to: 208,
        duration: 680,
        locale: getLang() === 'es' ? 'es-ES' : 'en-US'
      });
    });
  }

  let hbRowCopyCtrls = [];

  const hbSwipeCtrl = hbSwipeCard
    ? attachSwipeDismiss(hbSwipeCard, {
        threshold: 88,
        onDismiss: ({ viaKeyboard }) => {
          if (viaKeyboard && hbSwipeReset) {
            hbSwipeReset.focus();
          }
        }
      })
    : null;

  if (hbSwipeReset && hbSwipeCtrl) {
    hbSwipeReset.addEventListener('click', () => {
      hbSwipeCtrl.reset();
    });
  }

  if (hbShakeBtn && hbShakeTarget && hbShakeLabel) {
    hbShakeBtn.addEventListener('click', () => {
      clearTimeout(hbShakeTimer);
      hbShakeTarget.classList.add('is-error');
      hbShakeLabel.textContent = isReducedMotionPreferred()
        ? t(
            'Error flagged silently (prefers-reduced-motion active).',
            'Error marcado sin movimiento (prefers-reduced-motion activo).'
          )
        : t(
            'Invalid value · +-6px compositor shake triggered.',
            'Valor inválido · sacudida de compositor +-6px activada.'
          );
      triggerErrorShake(hbShakeTarget, { distance: 6, duration: 260 });
      hbShakeTimer = setTimeout(() => {
        hbShakeTarget.classList.remove('is-error');
        hbShakeLabel.textContent = t(
          'Field validation (silent on reduced-motion)',
          'Validación de campo (sin movimiento en reduced-motion)'
        );
      }, 1800);
    });
  }

  const hbCliCopyCtrl = hbCliCopyBtn
    ? attachCopyMorph(hbCliCopyBtn, {
        getText: () => 'npm run catalog -- --tier approved',
        getCopiedLabel: () => t('Copied CLI', 'CLI copiado'),
        getDefaultLabel: () => t('Copy CLI command', 'Copiar comando CLI')
      })
    : null;

  function renderHandbookCategoryOptions() {
    if (!hbCategorySelect) return;
    const prev = hbCategorySelect.value || 'all';
    const lang = getLang();
    hbCategorySelect.innerHTML = '';

    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = lang === 'es' ? 'Todas las categorías (208)' : 'All categories (208)';
    hbCategorySelect.appendChild(allOpt);

    for (const cat of HANDBOOK_CATEGORIES) {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${lang === 'es' ? cat.es : cat.en} (${cat.count})`;
      hbCategorySelect.appendChild(opt);
    }

    hbCategorySelect.value = prev;
  }

  function renderHandbookTierButtons() {
    const stats = getCatalogStats();
    const labels = {
      all: t(`All (${stats.total})`, `Todas (${stats.total})`),
      approved: t(`Approved (${stats.byTier.approved})`, `Aprobadas (${stats.byTier.approved})`),
      calibrate: t(`Calibrate (${stats.byTier.calibrate})`, `Calibrar (${stats.byTier.calibrate})`),
      blocked: t(`Blocked (${stats.byTier.blocked})`, `Bloqueadas (${stats.byTier.blocked})`),
      native: t(`Built-In (${stats.withPrimitive})`, `Nativas (${stats.withPrimitive})`)
    };

    hbTierButtons.forEach((btn) => {
      const key = btn.getAttribute('data-handbook-tier') || 'all';
      if (labels[key]) btn.textContent = labels[key];
      const active = key === hbCurrentTier;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderHandbookCatalog() {
    if (!hbResultsList) return;
    hbRowCopyCtrls.forEach((ctrl) => ctrl?.destroy?.());
    hbRowCopyCtrls = [];

    const lang = getLang();
    const isEs = lang === 'es';
    const matches = queryAnimations({
      search: hbCurrentSearch,
      category: hbCurrentCategory,
      tier: hbCurrentTier === 'native' ? 'all' : hbCurrentTier,
      hasPrimitive: hbCurrentTier === 'native'
    });

    const visible = matches.slice(0, hbVisibleLimit);

    if (hbResultsSummary) {
      hbResultsSummary.textContent = isEs
        ? `Mostrando ${visible.length} de ${matches.length} técnicas coincidentes (208 en índice offline)`
        : `Showing ${visible.length} of ${matches.length} matching techniques (208 indexed offline)`;
    }

    hbResultsList.innerHTML = '';

    if (visible.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'handbook-empty';
      emptyLi.textContent = isEs
        ? 'No se encontraron técnicas con ese filtro. Prueba otro término o selecciona "Todas".'
        : 'No techniques matched that filter. Try another search term or switch back to "All".';
      hbResultsList.appendChild(emptyLi);
    } else {
      const frag = document.createDocumentFragment();
      for (const item of visible) {
        const li = document.createElement('li');
        li.className = 'handbook-row';

        const main = document.createElement('div');
        main.className = 'handbook-row-main';

        const header = document.createElement('div');
        header.className = 'handbook-row-header';

        const nameEl = document.createElement('span');
        nameEl.className = 'handbook-row-name';
        nameEl.textContent = item.name;
        header.appendChild(nameEl);

        const metaEl = document.createElement('span');
        metaEl.className = 'handbook-row-meta';
        metaEl.textContent = `${isEs ? item.categoryLabelEs : item.categoryLabel} · ${item.slug}`;
        header.appendChild(metaEl);

        // Exception-only status flags (Anti-Slop #6: no badges on normal/approved rows)
        if (item.tier === 'blocked') {
          const flag = document.createElement('span');
          flag.className = 'handbook-tier-flag handbook-tier-flag--blocked';
          flag.textContent = isEs ? 'BLOQUEADA' : 'BLOCKED';
          header.appendChild(flag);
        } else if (item.tier === 'calibrate') {
          const flag = document.createElement('span');
          flag.className = 'handbook-tier-flag handbook-tier-flag--calibrate';
          flag.textContent = isEs ? 'CALIBRAR' : 'CALIBRATE';
          header.appendChild(flag);
        }

        if (item.primitive) {
          const nativeTag = document.createElement('span');
          nativeTag.className = 'handbook-native-tag';
          nativeTag.textContent = item.primitive;
          header.appendChild(nativeTag);
        }

        const summaryEl = document.createElement('p');
        summaryEl.className = 'handbook-row-summary';
        summaryEl.textContent = item.bestFor ? `${item.summary} (${item.bestFor})` : item.summary;

        const ruleEl = document.createElement('p');
        ruleEl.className = 'handbook-row-rule';
        const altItem = item.alt ? getAnimationBySlug(item.alt) : null;
        const altSuffix = altItem
          ? (isEs ? ` Alternativa aprobada: ${altItem.name} (${altItem.slug}).` : ` Approved alternative: ${altItem.name} (${altItem.slug}).`)
          : '';
        ruleEl.textContent = `${getRuleNote(item.rule, lang)}${altSuffix}`;

        main.append(header, summaryEl, ruleEl);

        const actions = document.createElement('div');
        actions.className = 'handbook-row-actions';

        const getRowCopyLabel = () =>
          item.tier === 'blocked'
            ? t('Copy safe alternative', 'Copiar guía alternativa')
            : t('Copy Loupe prompt', 'Copiar prompt Loupe');

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'handbook-copy-btn';
        copyBtn.textContent = getRowCopyLabel();
        hbRowCopyCtrls.push(
          attachCopyMorph(copyBtn, {
            getText: () => buildLoupeAnimationPrompt(item, getLang()),
            getCopiedLabel: () => t('Copied', 'Copiado'),
            getDefaultLabel: getRowCopyLabel,
            duration: 1600
          })
        );

        const demoLink = document.createElement('a');
        demoLink.className = 'handbook-demo-link';
        demoLink.href = item.demoUrl;
        demoLink.target = '_blank';
        demoLink.rel = 'noopener noreferrer';
        demoLink.textContent = isEs ? 'Demo original ↗' : 'Upstream demo ↗';
        demoLink.setAttribute(
          'aria-label',
          isEs ? `Abrir demo original de ${item.name} en nueva pestaña` : `Open upstream demo for ${item.name} in new tab`
        );

        actions.append(copyBtn, demoLink);
        li.append(main, actions);
        frag.appendChild(li);
      }
      hbResultsList.appendChild(frag);
    }

    if (hbMoreBtn) {
      if (matches.length <= 12) {
        hbMoreBtn.hidden = true;
      } else {
        hbMoreBtn.hidden = false;
        const remaining = matches.length - visible.length;
        hbMoreBtn.textContent = remaining > 0
          ? (isEs ? `Mostrar más (${remaining} restantes)` : `Show more (${remaining} remaining)`)
          : (isEs ? 'Mostrar menos (12)' : 'Show fewer (12)');
      }
    }
  }

  if (hbSearchInput) {
    hbSearchInput.addEventListener('input', (e) => {
      hbCurrentSearch = e.target.value || '';
      hbVisibleLimit = 12;
      renderHandbookCatalog();
    });
  }

  if (hbCategorySelect) {
    hbCategorySelect.addEventListener('change', (e) => {
      hbCurrentCategory = e.target.value || 'all';
      hbVisibleLimit = 12;
      renderHandbookCatalog();
    });
  }

  hbTierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      hbCurrentTier = btn.getAttribute('data-handbook-tier') || 'all';
      hbVisibleLimit = 12;
      renderHandbookTierButtons();
      renderHandbookCatalog();
    });
  });

  if (hbMoreBtn) {
    hbMoreBtn.addEventListener('click', () => {
      const totalMatches = queryAnimations({
        search: hbCurrentSearch,
        category: hbCurrentCategory,
        tier: hbCurrentTier === 'native' ? 'all' : hbCurrentTier,
        hasPrimitive: hbCurrentTier === 'native'
      }).length;
      hbVisibleLimit = hbVisibleLimit < totalMatches ? Math.min(totalMatches, hbVisibleLimit + 24) : 12;
      renderHandbookCatalog();
    });
  }

  window.addEventListener('pagehide', () => {
    hbPressCtrl?.destroy?.();
    hbStaggerCtrl?.destroy?.();
    hbCounterCtrl?.cancel?.();
    hbSwipeCtrl?.destroy?.();
    hbCliCopyCtrl?.destroy?.();
    hbRowCopyCtrls.forEach((ctrl) => ctrl?.destroy?.());
    hbRowCopyCtrls = [];
    clearTimeout(hbShakeTimer);
  });

  function syncAllLabStrings() {
    renderBackdropState();
    switchSpecimenPanel(activeLensKey, { announce: false });
    renderConsoleState();
    renderMorphLog();
    syncSpringTelemetryUI();
    renderGlassLab();
    renderLightingMode(currentLightMode);
    renderConcentricLab();
    renderGuidesButton();
    renderOpticalReadout();
    updateWcagReadouts();
    if (arcSlider) updateTrajectoryArc(arcSlider.value);
    if (spectrumSlider) updateSpectrumBar(spectrumSlider.value);
    renderScrimState();
    renderDockFeedback();
    renderPressReadout();
    renderHandbookCategoryOptions();
    renderHandbookTierButtons();
    renderHandbookCatalog();
  }

  syncAllLabStrings();
});
