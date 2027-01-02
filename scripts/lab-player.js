/**
 * Loupe v1.2.0 — Lab 1 App 1: Spatial Media Player ("Glacial Acoustics")
 * Zero-dependency ES module implementing:
 *   - 4 Optical Reference Tracks with dynamic backdrop themes & synced optical lyrics
 *   - Tactile compositor-only transport controls (attachTactilePress 80ms / 180ms)
 *   - Glass-on-Touch Scrubber (attachGlassScrubber, scaleX-only, zero width reflows)
 *   - Spatial audio profile switcher (Stereo / Binaural / Studio)
 *   - Inline Lyrics & Up-Next Queue swap (hidden + inert, CLS = 0)
 *   - Collapsible MiniPlayer deck (compositor-only, zero width/height morph)
 *   - Vertical Pill Volume Popover (Escape / outside-click close + exact focus return)
 *   - Top-left biased specular sheen tracking (attachSpecularTilt, maxShift: 14)
 *   - Full EN/ES bilingual reactivity and deterministic destroy() cleanup
 */

import { t as defaultT } from './loupe-i18n.js';
import {
  attachGlassScrubber,
  attachSpecularTilt,
  isReducedMotionPreferred
} from './liquid-lens.js';
import { attachTactilePress } from './loupe-motion.js';

const TICK_INTERVAL_MS = 250;

const OPTICAL_TRACKS = Object.freeze([
  Object.freeze({
    id: 0,
    theme: '0',
    sampleRate: '48kHz',
    durationSec: 228,
    durationStr: '03:48',
    titleEn: 'Glacial Acoustics',
    titleEs: 'Acústica Glacial',
    artistEn: 'Industrial Ice-Glass · Mastering Ref 01',
    artistEs: 'Industrial Ice-Glass · Ref. Masterización 01',
    queueSubEn: 'Industrial Ice-Glass · 48kHz',
    queueSubEs: 'Industrial Ice-Glass · 48kHz',
    miniOrgEn: 'Industrial Ice-Glass',
    miniOrgEs: 'Industrial Ice-Glass',
    lyrics: Object.freeze([
      Object.freeze({
        pct: 0.08,
        en: 'Cold light strikes the top-left bevel',
        es: 'La luz fría incide en el bisel superior-izquierdo'
      }),
      Object.freeze({
        pct: 0.26,
        en: 'Crown glass bends the horizon at 1.52 IOR',
        es: 'El cristal óptico curva el horizonte a IOR 1.52'
      }),
      Object.freeze({
        pct: 0.44,
        en: 'Concentric arcs hold parallel stillness',
        es: 'Los arcos concéntricos mantienen quietud paralela'
      }),
      Object.freeze({
        pct: 0.64,
        en: 'Zero layout reflows across the compositor thread',
        es: 'Cero reflows de diseño en el hilo compositor'
      }),
      Object.freeze({
        pct: 0.82,
        en: 'Settling softly into Darkroom silence',
        es: 'Asentándose suavemente en el silencio de cámara oscura'
      })
    ])
  }),
  Object.freeze({
    id: 1,
    theme: '1',
    sampleRate: '96kHz',
    durationSec: 252,
    durationStr: '04:12',
    titleEn: 'Darkroom Caustics',
    titleEs: 'Cáusticas de Cámara Oscura',
    artistEn: 'Studio Biconvex · Session 02',
    artistEs: 'Estudio Biconvexo · Sesión 02',
    queueSubEn: 'Studio Biconvex · 96kHz',
    queueSubEs: 'Estudio Biconvexo · 96kHz',
    miniOrgEn: 'Studio Biconvex',
    miniOrgEs: 'Estudio Biconvexo',
    lyrics: Object.freeze([
      Object.freeze({
        pct: 0.08,
        en: 'Subtle Fresnel reflections trace the darkroom rim',
        es: 'Reflejos Fresnel sutiles trazan el borde oscuro'
      }),
      Object.freeze({
        pct: 0.26,
        en: 'Biconvex curvature gathers stray specular light',
        es: 'La curvatura biconvexa reúne la luz especular'
      }),
      Object.freeze({
        pct: 0.44,
        en: 'Primary ink holds 15.6:1 contrast above frost',
        es: 'La tinta primaria sostiene contraste 15.6:1 sobre escarcha'
      }),
      Object.freeze({
        pct: 0.64,
        en: 'Damped spring impulse settles without bounce',
        es: 'El impulso amortiguado se asienta sin rebote'
      }),
      Object.freeze({
        pct: 0.82,
        en: 'Low-noise obsidian floor absorbs residual glow',
        es: 'El piso obsidiana absorbe el brillo residual'
      })
    ])
  }),
  Object.freeze({
    id: 2,
    theme: '2',
    sampleRate: '48kHz',
    durationSec: 198,
    durationStr: '03:18',
    titleEn: 'Specular Horizon',
    titleEs: 'Horizonte Especular',
    artistEn: 'Atmospheric Scrim · Suite 03',
    artistEs: 'Velo Atmosférico · Suite 03',
    queueSubEn: 'Atmospheric Scrim · 48kHz',
    queueSubEs: 'Velo Atmosférico · 48kHz',
    miniOrgEn: 'Atmospheric Scrim',
    miniOrgEs: 'Velo Atmosférico',
    lyrics: Object.freeze([
      Object.freeze({
        pct: 0.08,
        en: 'Atmospheric scrim dissolves horizon glare cleanly',
        es: 'El velo atmosférico disuelve el brillo del horizonte'
      }),
      Object.freeze({
        pct: 0.26,
        en: 'Single top-left light anchors every floating layer',
        es: 'Una luz arriba-izquierda ancla cada capa flotante'
      }),
      Object.freeze({
        pct: 0.44,
        en: 'Alpha compositing preserves crisp AA legibility',
        es: 'La composición alpha preserva legibilidad AA nítida'
      }),
      Object.freeze({
        pct: 0.64,
        en: 'Glass pill glides silently over full-bleed geometry',
        es: 'La cápsula de vidrio se desliza sobre geometría plena'
      }),
      Object.freeze({
        pct: 0.82,
        en: 'Spatial separation widens across the stereo field',
        es: 'La separación espacial se amplía en el campo estéreo'
      })
    ])
  }),
  Object.freeze({
    id: 3,
    theme: '3',
    sampleRate: '96kHz',
    durationSec: 176,
    durationStr: '02:56',
    titleEn: 'Zero Reflow Study',
    titleEs: 'Estudio Cero Reflow',
    artistEn: 'Compositor 60fps · Ref 04',
    artistEs: 'Compositor 60fps · Ref. 04',
    queueSubEn: 'Compositor 60fps · 96kHz',
    queueSubEs: 'Compositor 60fps · 96kHz',
    miniOrgEn: 'Compositor 60fps',
    miniOrgEs: 'Compositor 60fps',
    lyrics: Object.freeze([
      Object.freeze({
        pct: 0.08,
        en: 'Scrubber fill scales strictly via transform scaleX',
        es: 'El progreso escala solo mediante transform scaleX'
      }),
      Object.freeze({
        pct: 0.26,
        en: 'Cached geometry prevents per-frame layout reads',
        es: 'La geometría en caché evita lecturas por cuadro'
      }),
      Object.freeze({
        pct: 0.44,
        en: 'Sixty frames per second locked on GPU compositor',
        es: 'Sesenta cuadros por segundo fijos en el compositor GPU'
      }),
      Object.freeze({
        pct: 0.64,
        en: 'RequestAnimationFrame cancels cleanly on settle',
        es: 'RequestAnimationFrame se cancela al asentarse'
      }),
      Object.freeze({
        pct: 0.82,
        en: 'Instant precision snap under reduced motion',
        es: 'Ajuste instantáneo preciso bajo movimiento reducido'
      })
    ])
  })
]);

const SPATIAL_MODES = Object.freeze({
  stereo: Object.freeze({
    shortEn: 'Stereo',
    shortEs: 'Estéreo',
    fieldEn: 'Stereo Field',
    fieldEs: 'Campo Estéreo'
  }),
  binaural: Object.freeze({
    shortEn: 'Binaural',
    shortEs: 'Binaural',
    fieldEn: 'Binaural 3D',
    fieldEs: 'Binaural 3D'
  }),
  studio: Object.freeze({
    shortEn: 'Studio',
    shortEs: 'Estudio',
    fieldEn: 'Studio Reference',
    fieldEs: 'Referencia de Estudio'
  })
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatTimecode(totalSec) {
  const safe = Math.max(0, Math.round(Number(totalSec) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function safeRaf(fn) {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
  return setTimeout(fn, 16);
}

function safeCancelRaf(id) {
  if (!id) return;
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
  else clearTimeout(id);
}

function subscribeReducedMotion(callback) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', callback);
    return () => mql.removeEventListener('change', callback);
  }
  if (typeof mql.addListener === 'function') {
    mql.addListener(callback);
    return () => mql.removeListener(callback);
  }
  return () => {};
}

function createNoopHandle() {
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
 * Initializes Lab 1 App 1 — Spatial Media Player inside `#app-panel-player`.
 *
 * @param {HTMLElement|null} rootEl - The `#app-panel-player` container element.
 * @param {object} [ctx] - Shared suite context from `scripts/showcase.js`.
 */
export function initLabPlayer(rootEl, ctx = {}) {
  if (!rootEl || typeof rootEl.querySelector !== 'function') {
    return createNoopHandle();
  }

  const tr = typeof ctx.t === 'function' ? ctx.t : defaultT;
  const showStagePill = typeof ctx.showStagePill === 'function' ? ctx.showStagePill : () => {};
  const onBlurBudgetChange =
    typeof ctx.onBlurBudgetChange === 'function' ? ctx.onBlurBudgetChange : () => {};

  const query = (selector) => rootEl.querySelector(selector);
  const queryAll = (selector) => Array.from(rootEl.querySelectorAll(selector));

  // DOM References (strictly matching frozen showcase.html contract)
  const trackChipEl = query('#player-track-chip');
  const spatialButtons = queryAll('[data-player-spatial]');
  const viewToggleBtn = query('#player-view-toggle');
  const miniToggleBtn = query('#player-mini-toggle');

  const coverViewEl = query('#player-cover-view');
  const coverSvgEl = query('.lg-player-cover-svg');
  const trackTitleEl = query('#player-track-title');
  const trackArtistEl = query('#player-track-artist');
  const statusReadoutEl = query('#player-status-readout');
  const waveformEl = query('#player-waveform');

  const queueViewEl = query('#player-queue-view');
  const lyricsListEl = query('#player-lyrics-list');
  const lyricButtons = queryAll('[data-lyric-idx]');
  const queueListEl = query('#player-queue-list');
  const queueButtons = queryAll('[data-player-track]');

  const deckEl = query('#player-deck');
  const miniTitleEl = query('#player-mini-title');
  const miniSubEl = query('#player-mini-sub');

  const scrubTrackEl = query('#player-scrub-track');
  const scrubFillEl = query('#player-scrub-fill');
  const scrubKnobEl = query('#player-scrub-knob');
  const scrubInputEl = query('#player-scrub-input');
  const timeElapsedEl = query('#player-time-elapsed');
  const timeRemainingEl = query('#player-time-remaining');

  const favBtnEl = query('#player-fav-btn');
  const prevBtnEl = query('#player-prev-btn');
  const playBtnEl = query('#player-play-btn');
  const playIconEl = playBtnEl ? playBtnEl.querySelector('.player-icon-play') : null;
  const pauseIconEl = playBtnEl ? playBtnEl.querySelector('.player-icon-pause') : null;
  const nextBtnEl = query('#player-next-btn');

  const volBtnEl = query('#player-vol-btn');
  const volPopoverEl = query('#player-vol-popover');
  const volInputEl = query('#player-vol-input');
  const volOutputEl = query('#player-vol-output');

  // Internal State
  const initialScrubRaw = scrubInputEl && Number.isFinite(Number(scrubInputEl.value))
    ? Number(scrubInputEl.value)
    : 36;
  const initialScrubMax = scrubInputEl && Number.isFinite(Number(scrubInputEl.max)) && Number(scrubInputEl.max) > 0
    ? Number(scrubInputEl.max)
    : 100;
  const initialVol = volInputEl && Number.isFinite(Number(volInputEl.value))
    ? clamp(Math.round(Number(volInputEl.value)), 0, 100)
    : 76;

  let activeTrackIdx = clamp(Number(rootEl.dataset.trackTheme) || 0, 0, OPTICAL_TRACKS.length - 1);
  let progress = clamp(initialScrubRaw / initialScrubMax, 0, 1);
  let isPlaying = false;
  let isScrubbing = false;
  let spatialMode = 'stereo';
  let activeView = rootEl.dataset.view === 'queue' ? 'queue' : 'cover';
  let isMini = rootEl.dataset.mini === 'true';
  let volume = initialVol;
  let volPopoverOpen = false;
  const favoritedTracks = new Set();

  let springPreset =
    typeof ctx.getSpringPreset === 'function'
      ? (ctx.getSpringPreset() || 'snappy')
      : (isReducedMotionPreferred() ? 'reduced' : 'snappy');
  let springParams =
    typeof ctx.getSpringParams === 'function' && ctx.getSpringParams()
      ? { ...ctx.getSpringParams() }
      : { stiffness: 420, damping: 32, mass: 1 };
  let refractScale =
    typeof ctx.getRefractScale === 'function' && Number.isFinite(Number(ctx.getRefractScale()))
      ? Number(ctx.getRefractScale())
      : 8;

  let tickTimerId = 0;
  let scrubSyncRafId = 0;
  let favPopAnim = null;
  let destroyed = false;

  // Cleanup registry
  const disposers = [];

  function addListener(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, handler, options);
    disposers.push(() => target.removeEventListener(type, handler, options));
  }

  function isInstantMode() {
    return springPreset === 'reduced' || isReducedMotionPreferred();
  }

  function getTrack(idx = activeTrackIdx) {
    return OPTICAL_TRACKS[clamp(idx, 0, OPTICAL_TRACKS.length - 1)] || OPTICAL_TRACKS[0];
  }

  function getSpatialMeta(mode = spatialMode) {
    return SPATIAL_MODES[mode] || SPATIAL_MODES.stereo;
  }

  function cancelFavPopAnim() {
    if (favPopAnim) {
      try {
        favPopAnim.cancel();
      } catch {
        // Ignore already finished animations
      }
      favPopAnim = null;
    }
  }

  function stopPlaybackTimer() {
    if (tickTimerId) {
      clearInterval(tickTimerId);
      tickTimerId = 0;
    }
  }

  function scheduleScrubberSync() {
    if (destroyed || !scrubberCtrl) return;
    safeCancelRaf(scrubSyncRafId);
    scrubSyncRafId = safeRaf(() => {
      scrubSyncRafId = 0;
      if (!destroyed && scrubberCtrl) {
        scrubberCtrl.setValue(progress, { emit: false });
      }
    });
  }

  // --------------------------------------------------------------------------
  // Render Helpers
  // --------------------------------------------------------------------------

  function getActiveLyricIndex(track, normProgress) {
    const lines = track.lyrics;
    let activeIdx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (normProgress >= lines[i].pct - 0.005) {
        activeIdx = i;
      }
    }
    return activeIdx;
  }

  function renderTimecodesAndLyrics() {
    const track = getTrack();
    const elapsedSec = Math.round(progress * track.durationSec);
    const remainingSec = Math.max(0, track.durationSec - elapsedSec);
    const elapsedStr = formatTimecode(elapsedSec);
    const remainingStr = `-${formatTimecode(remainingSec)}`;

    if (timeElapsedEl) timeElapsedEl.textContent = elapsedStr;
    if (timeRemainingEl) timeRemainingEl.textContent = remainingStr;
    if (scrubInputEl) {
      scrubInputEl.setAttribute(
        'aria-valuetext',
        `${elapsedStr} ${tr('of', 'de')} ${track.durationStr}`
      );
    }

    const activeLyricIdx = getActiveLyricIndex(track, progress);
    for (let i = 0; i < lyricButtons.length; i++) {
      const btn = lyricButtons[i];
      const isCurrent = i === activeLyricIdx;
      btn.classList.toggle('is-current', isCurrent);
      if (isCurrent) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    }
  }

  function renderLyricsCopy() {
    const track = getTrack();
    const lines = track.lyrics;
    for (let i = 0; i < lyricButtons.length; i++) {
      const btn = lyricButtons[i];
      const line = lines[i];
      if (!line) continue;
      const lineSec = Math.round(line.pct * track.durationSec);
      btn.dataset.lyricPct = String(line.pct);
      btn.textContent = `${formatTimecode(lineSec)} · ${tr(line.en, line.es)}`;
    }
  }

  function renderQueueRows() {
    for (let i = 0; i < queueButtons.length; i++) {
      const btn = queueButtons[i];
      const idx = Number(btn.dataset.playerTrack);
      const track = OPTICAL_TRACKS[idx];
      if (!track) continue;

      const isActive = idx === activeTrackIdx;
      btn.classList.toggle('is-active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }

      const nameEl = btn.querySelector('.lg-queue-name');
      const subEl = btn.querySelector('.lg-queue-sub');
      const durEl = btn.querySelector('.lg-queue-dur');
      if (nameEl) nameEl.textContent = tr(track.titleEn, track.titleEs);
      if (subEl) subEl.textContent = tr(track.queueSubEn, track.queueSubEs);
      if (durEl) durEl.textContent = track.durationStr;
    }
  }

  function renderStatusAndSpatial() {
    const track = getTrack();
    const modeMeta = getSpatialMeta();

    for (let i = 0; i < spatialButtons.length; i++) {
      const btn = spatialButtons[i];
      const active = btn.dataset.playerSpatial === spatialMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }

    if (statusReadoutEl) {
      const stateText = isPlaying
        ? tr('Playing', 'Reproduciendo')
        : tr('Paused', 'En pausa');
      statusReadoutEl.textContent = `${stateText} · ${tr(modeMeta.fieldEn, modeMeta.fieldEs)}`;
    }

    if (miniSubEl) {
      miniSubEl.textContent = `${tr(track.miniOrgEn, track.miniOrgEs)} · ${tr(modeMeta.shortEn, modeMeta.shortEs)}`;
    }
  }

  function renderPlaybackControls() {
    rootEl.dataset.playing = isPlaying ? 'true' : 'false';

    if (waveformEl) {
      waveformEl.classList.toggle('is-playing', isPlaying && !isInstantMode());
    }

    if (playBtnEl) {
      playBtnEl.setAttribute('aria-pressed', String(isPlaying));
      playBtnEl.setAttribute(
        'aria-label',
        isPlaying
          ? tr('Pause track', 'Pausar pista')
          : tr('Play track', 'Reproducir pista')
      );
    }

    if (playIconEl) playIconEl.hidden = isPlaying;
    if (pauseIconEl) pauseIconEl.hidden = !isPlaying;
  }

  function renderFavoriteState() {
    const isFav = favoritedTracks.has(activeTrackIdx);
    if (favBtnEl) {
      favBtnEl.setAttribute('aria-pressed', String(isFav));
      favBtnEl.classList.toggle('is-favorited', isFav);
      favBtnEl.setAttribute(
        'aria-label',
        isFav
          ? tr('Remove track from favorites', 'Quitar pista de favoritos')
          : tr('Favorite current track', 'Marcar pista actual como favorita')
      );
    }
  }

  function renderTrackHeader() {
    const track = getTrack();
    const title = tr(track.titleEn, track.titleEs);
    const artist = tr(track.artistEn, track.artistEs);

    rootEl.dataset.trackTheme = track.theme;

    if (trackChipEl) {
      const numStr = String(activeTrackIdx + 1).padStart(2, '0');
      const totalStr = String(OPTICAL_TRACKS.length).padStart(2, '0');
      trackChipEl.textContent = `${numStr} / ${totalStr} · ${track.sampleRate}`;
    }

    if (trackTitleEl) trackTitleEl.textContent = title;
    if (trackArtistEl) trackArtistEl.textContent = artist;
    if (miniTitleEl) miniTitleEl.textContent = title;

    if (coverSvgEl) {
      coverSvgEl.setAttribute(
        'aria-label',
        `${title} ${tr('optical cover emblem', 'emblema óptico de portada')}`
      );
    }
  }

  function renderViewMode() {
    const isQueue = activeView === 'queue';
    rootEl.dataset.view = activeView;

    if (viewToggleBtn) {
      viewToggleBtn.setAttribute('aria-pressed', String(isQueue));
      viewToggleBtn.classList.toggle('active', isQueue);
    }

    if (coverViewEl) {
      coverViewEl.hidden = isQueue;
      coverViewEl.inert = isQueue;
    }

    if (queueViewEl) {
      queueViewEl.hidden = !isQueue;
      queueViewEl.inert = !isQueue;
    }
  }

  function renderMiniMode() {
    const miniStr = isMini ? 'true' : 'false';
    rootEl.dataset.mini = miniStr;
    if (deckEl) deckEl.dataset.mini = miniStr;
    if (miniToggleBtn) {
      miniToggleBtn.setAttribute('aria-pressed', miniStr);
      miniToggleBtn.classList.toggle('active', isMini);
      miniToggleBtn.setAttribute(
        'aria-label',
        isMini
          ? tr('Expand full player deck', 'Expandir cubierta completa')
          : tr('Collapse to compact MiniPlayer', 'Contraer a MiniPlayer compacto')
      );
    }
  }

  function renderVolume() {
    const pctText = `${volume}%`;
    if (volOutputEl) volOutputEl.textContent = pctText;
    if (volInputEl) {
      if (String(volInputEl.value) !== String(volume)) {
        volInputEl.value = String(volume);
      }
      volInputEl.setAttribute('aria-valuetext', pctText);
    }
    if (volBtnEl) {
      volBtnEl.setAttribute(
        'aria-label',
        `${tr('Adjust playback volume', 'Ajustar volumen de reproducción')} (${pctText})`
      );
    }
  }

  function renderAll() {
    renderTrackHeader();
    renderLyricsCopy();
    renderQueueRows();
    renderPlaybackControls();
    renderStatusAndSpatial();
    renderFavoriteState();
    renderTimecodesAndLyrics();
    renderViewMode();
    renderMiniMode();
    renderVolume();
  }

  // --------------------------------------------------------------------------
  // Actions & State Transitions
  // --------------------------------------------------------------------------

  function startPlaybackTimer() {
    stopPlaybackTimer();
    tickTimerId = setInterval(() => {
      if (destroyed || !isPlaying) return;
      if (isScrubbing || scrubTrackEl?.dataset?.active === 'true') return;

      const track = getTrack();
      const stepFraction = (TICK_INTERVAL_MS / 1000) / Math.max(1, track.durationSec);
      const nextProgress = progress + stepFraction;

      if (nextProgress >= 1) {
        const nextIdx = (activeTrackIdx + 1) % OPTICAL_TRACKS.length;
        selectTrack(nextIdx, { startPlaying: true, progressPct: 0, announce: false });
        return;
      }

      progress = nextProgress;
      scrubberCtrl?.setValue(progress, { emit: false });
      renderTimecodesAndLyrics();
    }, TICK_INTERVAL_MS);
  }

  function setPlaying(nextPlaying, { announce = false } = {}) {
    const normalized = Boolean(nextPlaying);
    isPlaying = normalized;

    if (isPlaying) {
      startPlaybackTimer();
    } else {
      stopPlaybackTimer();
    }

    renderPlaybackControls();
    renderStatusAndSpatial();

    if (announce) {
      const track = getTrack();
      const title = tr(track.titleEn, track.titleEs);
      showStagePill(
        isPlaying
          ? `${tr('Playing', 'Reproduciendo')} · ${title}`
          : `${tr('Paused', 'En pausa')} · ${title}`,
        {
          tone: isPlaying ? 'success' : 'neutral',
          actionLabel: isPlaying ? tr('Pause', 'Pausar') : tr('Resume', 'Reanudar'),
          onAction: () => {
            if (!destroyed) setPlaying(!isPlaying, { announce: true });
          }
        }
      );
    }
  }

  function selectTrack(nextIdx, { startPlaying = null, progressPct = 0, announce = false } = {}) {
    const prevIdx = activeTrackIdx;
    const prevProgress = progress;
    const prevPlaying = isPlaying;

    activeTrackIdx = ((Number(nextIdx) || 0) % OPTICAL_TRACKS.length + OPTICAL_TRACKS.length) % OPTICAL_TRACKS.length;
    progress = clamp(Number.isFinite(Number(progressPct)) ? Number(progressPct) : 0, 0, 1);

    if (typeof startPlaying === 'boolean') {
      isPlaying = startPlaying;
      if (isPlaying) startPlaybackTimer();
      else stopPlaybackTimer();
    } else if (isPlaying) {
      startPlaybackTimer();
    }

    scrubberCtrl?.setValue(progress, { emit: false });
    renderTrackHeader();
    renderLyricsCopy();
    renderQueueRows();
    renderPlaybackControls();
    renderStatusAndSpatial();
    renderFavoriteState();
    renderTimecodesAndLyrics();

    if (announce) {
      const track = getTrack();
      const title = tr(track.titleEn, track.titleEs);
      showStagePill(
        `${tr('Track', 'Pista')} ${String(activeTrackIdx + 1).padStart(2, '0')} · ${title}`,
        {
          tone: 'neutral',
          actionLabel: tr('Undo', 'Deshacer'),
          onAction: () => {
            if (destroyed) return;
            selectTrack(prevIdx, {
              startPlaying: prevPlaying,
              progressPct: prevProgress,
              announce: false
            });
            showStagePill(tr('Track restored', 'Pista restaurada'), { tone: 'success' });
          }
        }
      );
    }
  }

  function triggerFavoritePop(isFav) {
    if (!favBtnEl || isInstantMode() || typeof favBtnEl.animate !== 'function') return;
    cancelFavPopAnim();
    const peakScale = isFav ? 1.24 : 0.92;
    const reboundScale = isFav ? 0.95 : 1.03;
    const duration = springPreset === 'fluid' ? 320 : 240;
    try {
      favPopAnim = favBtnEl.animate(
        [
          { transform: 'scale3d(1, 1, 1)' },
          { transform: `scale3d(${peakScale}, ${peakScale}, 1)` },
          { transform: `scale3d(${reboundScale}, ${reboundScale}, 1)` },
          { transform: 'scale3d(1, 1, 1)' }
        ],
        {
          duration,
          easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
          fill: 'none'
        }
      );
      favPopAnim.onfinish = () => {
        favPopAnim = null;
      };
    } catch {
      favPopAnim = null;
    }
  }

  function setTrackFavorited(trackIdx, nextFav, { animate = true, announce = true } = {}) {
    const safeIdx = clamp(trackIdx, 0, OPTICAL_TRACKS.length - 1);
    const wasFav = favoritedTracks.has(safeIdx);
    const isFav = Boolean(nextFav);

    if (isFav) {
      favoritedTracks.add(safeIdx);
    } else {
      favoritedTracks.delete(safeIdx);
    }

    if (safeIdx === activeTrackIdx) {
      renderFavoriteState();
      if (animate) triggerFavoritePop(isFav);
    }

    if (announce) {
      const track = getTrack(safeIdx);
      const title = tr(track.titleEn, track.titleEs);
      showStagePill(
        isFav
          ? `${tr('Added to favorites', 'Añadida a favoritos')} · ${title}`
          : `${tr('Removed from favorites', 'Quitada de favoritos')} · ${title}`,
        {
          tone: isFav ? 'success' : 'neutral',
          actionLabel: tr('Undo', 'Deshacer'),
          onAction: () => {
            if (destroyed) return;
            setTrackFavorited(safeIdx, wasFav, { animate: false, announce: false });
            showStagePill(
              tr('Favorite state restored', 'Estado de favorito restaurado'),
              { tone: 'neutral' }
            );
          }
        }
      );
    }
  }

  function setSpatialMode(nextMode, { announce = false } = {}) {
    const normalized = Object.prototype.hasOwnProperty.call(SPATIAL_MODES, nextMode)
      ? nextMode
      : 'stereo';
    const prevMode = spatialMode;
    spatialMode = normalized;
    renderStatusAndSpatial();

    if (announce && prevMode !== spatialMode) {
      const modeMeta = getSpatialMeta(spatialMode);
      showStagePill(
        `${tr('Spatial profile', 'Perfil espacial')} · ${tr(modeMeta.fieldEn, modeMeta.fieldEs)}`,
        {
          tone: 'neutral',
          actionLabel: tr('Undo', 'Deshacer'),
          onAction: () => {
            if (destroyed) return;
            setSpatialMode(prevMode, { announce: false });
            showStagePill(
              tr('Spatial profile restored', 'Perfil espacial restaurado'),
              { tone: 'success' }
            );
          }
        }
      );
    }
  }

  function setViewMode(nextView, { announce = false } = {}) {
    activeView = nextView === 'queue' ? 'queue' : 'cover';
    renderViewMode();
    if (announce) {
      showStagePill(
        activeView === 'queue'
          ? tr('Lyrics & Up-Next Queue', 'Letras y Cola de Reproducción')
          : tr('Now Playing Cover View', 'Vista de Portada en Reproducción'),
        { tone: 'neutral' }
      );
    }
  }

  function setMiniMode(nextMini, { announce = false } = {}) {
    isMini = Boolean(nextMini);
    if (isMini && volPopoverOpen) {
      closeVolumePopover({ restoreFocus: false });
    }
    renderMiniMode();
    if (!isMini) {
      scheduleScrubberSync();
    }
    if (announce) {
      showStagePill(
        isMini
          ? tr('MiniPlayer · Compact glass deck', 'MiniPlayer · Cubierta compacta')
          : tr('Full Player · Expanded glass deck', 'Reproductor completo · Cubierta expandida'),
        { tone: 'neutral' }
      );
    }
  }

  function openVolumePopover() {
    if (destroyed || !volPopoverEl || !volBtnEl || volPopoverOpen) return;
    volPopoverOpen = true;
    volPopoverEl.hidden = false;
    volPopoverEl.inert = false;
    volBtnEl.setAttribute('aria-expanded', 'true');
    if (volInputEl && typeof volInputEl.focus === 'function') {
      try {
        volInputEl.focus({ preventScroll: true });
      } catch {
        // Ignore focus errors in detached environments
      }
    }
    onBlurBudgetChange();
  }

  function closeVolumePopover({ restoreFocus = false } = {}) {
    if (!volPopoverEl || !volBtnEl) return;
    const wasOpen = volPopoverOpen;
    volPopoverOpen = false;
    volPopoverEl.hidden = true;
    volPopoverEl.inert = true;
    volBtnEl.setAttribute('aria-expanded', 'false');

    if (restoreFocus && typeof volBtnEl.focus === 'function') {
      try {
        volBtnEl.focus({ preventScroll: true });
      } catch {
        // Ignore focus errors in detached environments
      }
    }
    if (wasOpen) {
      onBlurBudgetChange();
    }
  }

  // --------------------------------------------------------------------------
  // Hardware / Motion Primitives Wiring
  // --------------------------------------------------------------------------

  // Glass-on-Touch Scrubber (scaleX fill + glowing knob, zero layout reads per move)
  const scrubberCtrl = attachGlassScrubber({
    track: scrubTrackEl,
    fill: scrubFillEl,
    knob: scrubKnobEl,
    input: scrubInputEl,
    value: progress,
    step: 0.02,
    largeStep: 0.1,
    onSeek: (normVal, meta) => {
      if (destroyed) return;
      isScrubbing = Boolean(meta?.dragging);
      progress = clamp(normVal, 0, 1);
      renderTimecodesAndLyrics();
    },
    onCommit: (normVal) => {
      if (destroyed) return;
      isScrubbing = false;
      progress = clamp(normVal, 0, 1);
      renderTimecodesAndLyrics();
    }
  });
  disposers.push(() => scrubberCtrl.destroy());

  // Safety guard so cancelled drags never stall playback clock
  const clearScrubbingFlag = () => {
    isScrubbing = false;
  };
  addListener(scrubTrackEl, 'pointerup', clearScrubbingFlag);
  addListener(scrubTrackEl, 'pointercancel', clearScrubbingFlag);
  addListener(scrubTrackEl, 'lostpointercapture', clearScrubbingFlag);

  // Specular highlight tracking on the floating glass player deck
  const specularCtrl = attachSpecularTilt(deckEl, { maxShift: 14 });
  disposers.push(() => specularCtrl.destroy());

  // Asymmetric tactile press feedback (80ms press / 180ms release) on transport buttons
  [prevBtnEl, playBtnEl, nextBtnEl, favBtnEl].forEach((btn) => {
    if (!btn) return;
    const pressCtrl = attachTactilePress(btn, {
      pressScale: 0.94,
      pressDuration: 80,
      releaseDuration: 180
    });
    disposers.push(() => pressCtrl.destroy());
  });

  // --------------------------------------------------------------------------
  // DOM Event Listeners
  // --------------------------------------------------------------------------

  addListener(playBtnEl, 'click', () => {
    setPlaying(!isPlaying, { announce: true });
  });

  addListener(prevBtnEl, 'click', () => {
    selectTrack(activeTrackIdx - 1, { progressPct: 0, announce: true });
  });

  addListener(nextBtnEl, 'click', () => {
    selectTrack(activeTrackIdx + 1, { progressPct: 0, announce: true });
  });

  addListener(favBtnEl, 'click', () => {
    const nextFav = !favoritedTracks.has(activeTrackIdx);
    setTrackFavorited(activeTrackIdx, nextFav, { animate: true, announce: true });
  });

  spatialButtons.forEach((btn) => {
    addListener(btn, 'click', () => {
      const mode = btn.dataset.playerSpatial || 'stereo';
      setSpatialMode(mode, { announce: true });
    });
  });

  addListener(viewToggleBtn, 'click', () => {
    setViewMode(activeView === 'queue' ? 'cover' : 'queue', { announce: true });
  });

  addListener(miniToggleBtn, 'click', () => {
    setMiniMode(!isMini, { announce: true });
  });

  // Inline synced lyrics jump-to-timestamp
  addListener(lyricsListEl, 'click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('[data-lyric-idx]') : null;
    if (!btn || !lyricsListEl.contains(btn)) return;
    const pct = Number(btn.dataset.lyricPct);
    if (!Number.isFinite(pct)) return;

    progress = clamp(pct, 0, 1);
    scrubberCtrl.setValue(progress, { emit: false });
    renderTimecodesAndLyrics();

    const track = getTrack();
    const jumpTime = formatTimecode(progress * track.durationSec);
    showStagePill(
      `${tr('Jumped to', 'Salto a')} ${jumpTime}`,
      { tone: 'neutral' }
    );
  });

  // Up-Next queue click selects and starts playback
  addListener(queueListEl, 'click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('[data-player-track]') : null;
    if (!btn || !queueListEl.contains(btn)) return;
    const idx = Number(btn.dataset.playerTrack);
    if (!Number.isFinite(idx)) return;
    selectTrack(idx, { startPlaying: true, progressPct: 0, announce: true });
  });

  // Vertical Pill Volume Popover
  addListener(volBtnEl, 'click', (event) => {
    event.stopPropagation();
    if (volPopoverOpen) {
      closeVolumePopover({ restoreFocus: true });
    } else {
      openVolumePopover();
    }
  });

  addListener(volInputEl, 'input', () => {
    volume = clamp(Math.round(Number(volInputEl.value)), 0, 100);
    renderVolume();
  });

  addListener(volInputEl, 'change', () => {
    volume = clamp(Math.round(Number(volInputEl.value)), 0, 100);
    renderVolume();
    showStagePill(
      `${tr('Volume', 'Volumen')} · ${volume}%`,
      { tone: 'neutral' }
    );
  });

  addListener(volPopoverEl, 'keydown', (event) => {
    if (!volPopoverOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeVolumePopover({ restoreFocus: true });
    } else if (event.key === 'Tab') {
      closeVolumePopover({ restoreFocus: false });
    }
  });

  if (typeof document !== 'undefined') {
    addListener(document, 'pointerdown', (event) => {
      if (!volPopoverOpen || !volPopoverEl || !volBtnEl) return;
      const target = event.target;
      if (
        target instanceof Node &&
        (volPopoverEl.contains(target) || volBtnEl.contains(target))
      ) {
        return;
      }
      const clickedInteractive =
        target instanceof Element &&
        Boolean(target.closest('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'));
      closeVolumePopover({ restoreFocus: !clickedInteractive });
    });

    addListener(document, 'keydown', (event) => {
      if (volPopoverOpen && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeVolumePopover({ restoreFocus: true });
      }
    });

    addListener(document, 'visibilitychange', () => {
      if (document.hidden && isPlaying) {
        setPlaying(false, { announce: false });
      }
    });
  }

  const unsubReduced = subscribeReducedMotion(() => {
    if (!destroyed) renderPlaybackControls();
  });
  disposers.push(unsubReduced);

  // --------------------------------------------------------------------------
  // Initial Setup
  // --------------------------------------------------------------------------

  rootEl.dataset.springPreset = springPreset;
  rootEl.dataset.refractScale = String(refractScale);
  if (deckEl) deckEl.dataset.springPreset = springPreset;
  if (volPopoverEl) {
    volPopoverEl.hidden = true;
    volPopoverEl.inert = true;
  }
  if (volBtnEl) {
    volBtnEl.setAttribute('aria-expanded', 'false');
  }

  renderAll();
  scheduleScrubberSync();

  // --------------------------------------------------------------------------
  // Public Lifecycle Handle (matches scripts/showcase.js contract)
  // --------------------------------------------------------------------------

  return {
    setSpringPreset(presetKey) {
      if (destroyed) return;
      springPreset = typeof presetKey === 'string' && presetKey ? presetKey : 'snappy';
      rootEl.dataset.springPreset = springPreset;
      if (deckEl) deckEl.dataset.springPreset = springPreset;
      renderPlaybackControls();
    },

    setSpringParams(params = {}) {
      if (destroyed || !params || typeof params !== 'object') return;
      if (Number.isFinite(params.stiffness)) {
        springParams.stiffness = clamp(params.stiffness, 120, 600);
      }
      if (Number.isFinite(params.damping)) {
        springParams.damping = clamp(params.damping, 14, 55);
      }
      if (Number.isFinite(params.mass)) {
        springParams.mass = clamp(params.mass, 0.5, 2.5);
      }
    },

    setRefractScale(scale) {
      if (destroyed) return;
      const numeric = Number(scale);
      if (Number.isFinite(numeric)) {
        refractScale = clamp(numeric, 0, 24);
        rootEl.dataset.refractScale = String(refractScale);
      }
    },

    onActivate() {
      if (destroyed) return;
      scheduleScrubberSync();
      onBlurBudgetChange();
    },

    onDeactivate() {
      if (destroyed) return;
      if (isPlaying) {
        setPlaying(false, { announce: false });
      }
      if (volPopoverOpen) {
        closeVolumePopover({ restoreFocus: false });
      }
    },

    onLangChange() {
      if (destroyed) return;
      renderAll();
    },

    onThemeChange() {
      if (destroyed) return;
      onBlurBudgetChange();
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      isPlaying = false;
      isScrubbing = false;
      volPopoverOpen = false;
      stopPlaybackTimer();
      safeCancelRaf(scrubSyncRafId);
      scrubSyncRafId = 0;
      cancelFavPopAnim();

      while (disposers.length > 0) {
        const dispose = disposers.pop();
        try {
          dispose();
        } catch {
          // Ignore teardown errors
        }
      }
    }
  };
}
