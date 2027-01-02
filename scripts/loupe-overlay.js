/**
 * Loupe v1.2.0 — "Loupe Mode" Live Optical Inspector (Site-Wide Singleton)
 * Zero-dependency ESM overlay (disabled by default, CLS = 0, 0 extra backdrop-filter).
 * Inspects in real time across all pages:
 *   1. Concentric Radii (R_inner <= max(4, R_outer - pad) + 2)
 *   2. Touch Hitboxes (< 44x44px exceptions flagged with crimson badges)
 *   3. Gestalt Vertical Alignment Hairlines
 *   4. Active Blur Budget (backdrop-filter: blur() count vs <= 10 limit)
 *   5. Click-to-Inspect Element Geometry Spec Copy (Inspect toggle or Alt+Click -> loupe:toast)
 * Activated via [data-loupe-toggle] click or keyboard shortcut `L` (`Esc` closes).
 */

import { t } from './loupe-i18n.js';

const TOUCH_MIN_PX = 44;
const DESKTOP_FINE_MIN_PX = 24;
const DESKTOP_BREAKPOINT_PX = 880;
const CONCENTRIC_TOLERANCE_PX = 2;
const BLUR_BUDGET_LIMIT = 10;
const INTERACTIVE_SELECTOR =
  'button, a[href], input:not([type="hidden"]), select, summary, [role="tab"]';
const OVERLAY_ROOT_ID = 'loupe-overlay-root';
const OVERLAY_PILL_ID = 'loupe-overlay-pill';

let activeSingleton = null;

export function getMinTargetPx() {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches &&
    window.innerWidth >= DESKTOP_BREAKPOINT_PX
  ) {
    return DESKTOP_FINE_MIN_PX;
  }
  return TOUCH_MIN_PX;
}

export function computeConcentricExpectation(outerRadius, padding) {
  return Math.max(4, Math.round(outerRadius - padding));
}

function isEditableElement(target) {
  if (!target || !(target instanceof Element)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')
  );
}

function isIgnored(el) {
  if (!el || !(el instanceof Element)) return true;
  return Boolean(
    el.closest('[data-loupe-ignore="true"], #loupe-overlay-root, #loupe-overlay-pill, #loupe-command-dialog')
  );
}

function parseRadiusPx(style) {
  const raw = style.borderTopLeftRadius || '0';
  const num = Number.parseFloat(raw);
  return Number.isFinite(num) ? num : 0;
}

function isCircularOrPill(radius, rect) {
  if (radius >= 999) return true;
  const minSide = Math.min(rect.width, rect.height);
  if (minSide <= 0) return true;
  return radius >= minSide / 2 - 1;
}

function isVisibleInViewport(el, rect, vw, vh) {
  if (!rect || rect.width < 4 || rect.height < 4) return false;
  if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw) return false;
  if (el.hidden || el.inert || el.getAttribute('aria-hidden') === 'true') return false;
  if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity) === 0) {
    return false;
  }
  return true;
}

function hasActiveBackdropBlur(style) {
  if (!style) return false;
  const bf = style.backdropFilter || style.webkitBackdropFilter || '';
  return Boolean(bf && bf !== 'none' && /\bblur\s*\(/i.test(bf));
}

function rectsOverlap(a, b, pad = 2) {
  return !(
    a.right + pad < b.left ||
    a.left - pad > b.right ||
    a.bottom + pad < b.top ||
    a.top - pad > b.bottom
  );
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function describeElementShort(el) {
  if (!el || !(el instanceof Element)) return '';
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : '';
  const cls =
    typeof el.className === 'string' && el.className.trim()
      ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
      : '';
  return `${tag}${id || cls}`;
}

async function copySpecText(text) {
  if (!text) return false;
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

function emitSuiteToast(message, options = {}) {
  window.dispatchEvent(
    new CustomEvent('loupe:toast', {
      detail: { message, ...options }
    })
  );
}

export function initLoupeOverlay(options = {}) {
  // Singleton guard: calling initLoupeOverlay() from both loupe-chrome.js and page scripts
  // shares one clean instance without duplicating keydown handlers or overlays.
  if (activeSingleton && !activeSingleton._isDestroyed()) {
    if (typeof options.onToggle === 'function') {
      activeSingleton._addToggleListener(options.onToggle);
    }
    activeSingleton._syncButtons();
    return activeSingleton;
  }

  const toggleListeners = new Set();
  if (typeof options.onToggle === 'function') {
    toggleListeners.add(options.onToggle);
  }

  let active = false;
  let inspectClickMode = false;
  let rootEl = null;
  let axesLayer = null;
  let hitboxLayer = null;
  let concentricLayer = null;
  let blurLayer = null;
  let pillEl = null;
  let pillStatsEl = null;
  let pillFiltersEl = null;
  let pillInspectBtn = null;
  let pillSpecBtn = null;
  let resizeObserver = null;
  let rafId = 0;
  let pointerRafId = 0;
  let hoveredTarget = null;
  let lastInspectedSpec = '';
  let destroyed = false;

  const layers = {
    concentric: true,
    hitboxes: true,
    gestalt: true,
    blur: true
  };

  function getToggleButtons() {
    return Array.from(document.querySelectorAll('[data-loupe-toggle]'));
  }

  function syncToggleButtons() {
    getToggleButtons().forEach((btn) => {
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function findConcentricPairForElement(el) {
    if (!el || isIgnored(el)) return null;
    let current = el;
    let steps = 0;

    while (current && current !== document.body && steps < 4) {
      if (isIgnored(current)) return null;
      const rect = current.getBoundingClientRect();
      if (rect.width >= 24 && rect.height >= 24) {
        const style = window.getComputedStyle(current);
        const rInner = parseRadiusPx(style);
        if (rInner >= 8 && !isCircularOrPill(rInner, rect)) {
          const parent = current.parentElement;
          if (parent && parent !== document.body && !isIgnored(parent)) {
            const pRect = parent.getBoundingClientRect();
            const pStyle = window.getComputedStyle(parent);
            const rOuter = parseRadiusPx(pStyle);
            const padTop = Number.parseFloat(pStyle.paddingTop) || 0;
            const padLeft = Number.parseFloat(pStyle.paddingLeft) || 0;
            const pad = Math.round(Math.min(padTop, padLeft));

            if (rOuter >= 8 && !isCircularOrPill(rOuter, pRect) && pad > 0) {
              const outerR = Math.round(rOuter);
              const innerR = Math.round(rInner);
              const expected = computeConcentricExpectation(outerR, pad);
              const ok = innerR <= expected + CONCENTRIC_TOLERANCE_PX;
              return {
                outerEl: parent,
                innerEl: current,
                outerRect: pRect,
                innerRect: rect,
                outerR,
                innerR,
                pad,
                expected,
                ok
              };
            }
          }
        }
      }
      current = current.parentElement;
      steps++;
    }
    return null;
  }

  function buildElementGeometrySpec(el) {
    if (!el || isIgnored(el)) return '';
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    const r = Math.round(parseRadiusPx(style));
    const padT = Math.round(Number.parseFloat(style.paddingTop) || 0);
    const padL = Math.round(Number.parseFloat(style.paddingLeft) || 0);
    const hasBlur = hasActiveBackdropBlur(style);
    const minTarget = getMinTargetPx();
    const isInteractive = el.matches(INTERACTIVE_SELECTOR);
    const targetKind = minTarget === DESKTOP_FINE_MIN_PX ? 'target' : 'touch';
    const touchStatus = isInteractive
      ? (w >= minTarget && h >= minTarget
          ? `${targetKind} >=${minTarget}px PASS`
          : `${targetKind} <${minTarget}px FAIL`)
      : null;
    const conc = findConcentricPairForElement(el);
    const concStr = conc
      ? `concentric R_out ${conc.outerR} - pad ${conc.pad} = ${conc.expected}px (R_in ${conc.innerR}px ${conc.ok ? 'PASS' : 'FAIL'})`
      : null;

    const parts = [
      describeElementShort(el),
      `${w}×${h}px`,
      `radius ${r}px`,
      `pad ${padT}/${padL}px`,
      hasBlur ? 'backdrop-blur' : null,
      touchStatus,
      concStr
    ].filter(Boolean);

    return parts.join(' · ');
  }

  function scanVisibleConcentricPairs(vw, vh) {
    const scope = document.querySelector('main') || document.body;
    const candidates = scope.querySelectorAll('section, article, div, figure, aside, ul, li, pre');
    const seenInner = new Set();
    const pairs = [];

    for (const el of candidates) {
      if (isIgnored(el) || seenInner.has(el)) continue;
      const rect = el.getBoundingClientRect();
      if (!isVisibleInViewport(el, rect, vw, vh)) continue;
      if (rect.width < 28 || rect.height < 28) continue;

      const style = window.getComputedStyle(el);
      const rInner = parseRadiusPx(style);
      if (rInner < 8 || isCircularOrPill(rInner, rect)) continue;

      const parent = el.parentElement;
      if (!parent || parent === document.body || isIgnored(parent)) continue;
      const pRect = parent.getBoundingClientRect();
      const pStyle = window.getComputedStyle(parent);
      const rOuter = parseRadiusPx(pStyle);
      const padTop = Number.parseFloat(pStyle.paddingTop) || 0;
      const padLeft = Number.parseFloat(pStyle.paddingLeft) || 0;
      const pad = Math.round(Math.min(padTop, padLeft));

      if (rOuter >= 8 && !isCircularOrPill(rOuter, pRect) && pad > 0) {
        const outerR = Math.round(rOuter);
        const innerR = Math.round(rInner);
        const expected = computeConcentricExpectation(outerR, pad);
        const ok = innerR <= expected + CONCENTRIC_TOLERANCE_PX;
        seenInner.add(el);
        pairs.push({
          outerEl: parent,
          innerEl: el,
          outerRect: pRect,
          innerRect: rect,
          outerR,
          innerR,
          pad,
          expected,
          ok
        });
      }
    }

    return pairs;
  }

  function scanBlurBudget(vw, vh) {
    const allNodes = document.querySelectorAll('header, nav, section, article, div, aside, dialog, span, button');
    let totalVisible = 0;
    const inViewport = [];

    for (const el of allNodes) {
      if (isIgnored(el)) continue;
      if (el.hidden || el.inert || el.getAttribute('aria-hidden') === 'true') continue;
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) continue;

      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity) === 0) {
        continue;
      }
      if (!hasActiveBackdropBlur(style)) continue;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      totalVisible++;
      if (rect.bottom >= 0 && rect.top <= vh && rect.right >= 0 && rect.left <= vw) {
        inViewport.push({ el, rect });
      }
    }

    return { totalVisible, inViewport };
  }

  function renderBlurLayer(vw, vh) {
    const stats = scanBlurBudget(vw, vh);
    if (!blurLayer) return stats;
    if (!layers.blur) {
      blurLayer.replaceChildren();
      return stats;
    }

    const frag = document.createDocumentFragment();
    stats.inViewport.forEach(({ rect }, idx) => {
      const box = document.createElement('div');
      box.className =
        stats.totalVisible > BLUR_BUDGET_LIMIT
          ? 'loupe-overlay-blur-box loupe-overlay-blur-box--fail'
          : 'loupe-overlay-blur-box';
      box.style.left = `${Math.round(rect.left)}px`;
      box.style.top = `${Math.round(rect.top)}px`;
      box.style.width = `${Math.round(rect.width)}px`;
      box.style.height = `${Math.round(rect.height)}px`;

      const tag = document.createElement('span');
      tag.className =
        stats.totalVisible > BLUR_BUDGET_LIMIT
          ? 'loupe-overlay-blur-tag loupe-overlay-blur-tag--fail'
          : 'loupe-overlay-blur-tag';
      tag.textContent = `BLUR #${idx + 1}`;
      box.appendChild(tag);
      frag.appendChild(box);
    });

    blurLayer.replaceChildren(frag);
    return stats;
  }

  function renderGestaltAxes(vw, vh) {
    if (!axesLayer) return;
    if (!layers.gestalt) {
      axesLayer.replaceChildren();
      return;
    }

    const frag = document.createDocumentFragment();
    const rawXs = [];

    const laneSelectors = [
      '.header-container',
      'main .section-wrapper',
      'main .container',
      'main .hero-grid > *',
      'main .bento-grid > *',
      'main .showcase-grid > *',
      'main .lab-grid > *',
      'main .news-timeline'
    ];

    const nodes = document.querySelectorAll(laneSelectors.join(', '));
    for (const node of nodes) {
      if (isIgnored(node)) continue;
      const rect = node.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 40) continue;
      if (rect.bottom < 0 || rect.top > vh) continue;

      const style = window.getComputedStyle(node);
      const padL = Number.parseFloat(style.paddingLeft) || 0;
      const padR = Number.parseFloat(style.paddingRight) || 0;

      const isContainer =
        node.classList.contains('header-container') ||
        node.classList.contains('section-wrapper') ||
        node.classList.contains('container');

      const leftX = Math.round(isContainer ? rect.left + padL : rect.left);
      const rightX = Math.round(isContainer ? rect.right - padR : rect.right);

      if (leftX > 6 && leftX < vw - 6) rawXs.push(leftX);
      if (rightX > 6 && rightX < vw - 6) rawXs.push(rightX);
    }

    rawXs.sort((a, b) => a - b);
    const deduped = [];
    for (const x of rawXs) {
      if (deduped.length === 0 || Math.abs(x - deduped[deduped.length - 1]) > 6) {
        deduped.push(x);
      }
    }

    const capped = deduped.slice(0, 10);
    let lastLabelRight = -100;

    for (const x of capped) {
      const axis = document.createElement('div');
      axis.className = 'loupe-overlay-axis';
      axis.style.left = `${x}px`;

      if (x - lastLabelRight > 44 && x < vw - 48) {
        const label = document.createElement('span');
        label.className = 'loupe-overlay-axis-label';
        label.textContent = `${x}px`;
        axis.appendChild(label);
        lastLabelRight = x + 36;
      }

      frag.appendChild(axis);
    }

    axesLayer.replaceChildren(frag);
  }

  function renderTouchHitboxes(vw, vh) {
    const minTarget = getMinTargetPx();
    const controls = document.querySelectorAll(INTERACTIVE_SELECTOR);
    const placedTags = [];
    let total = 0;
    let failures = 0;

    const items = [];
    for (const el of controls) {
      if (isIgnored(el)) continue;
      if (el.classList.contains('skip-link')) continue;
      if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') continue;

      const rect = el.getBoundingClientRect();
      if (!isVisibleInViewport(el, rect, vw, vh)) continue;

      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      const fail = w < minTarget || h < minTarget;
      total++;
      if (fail) failures++;
      items.push({ rect, w, h, fail });
    }

    if (!hitboxLayer || !layers.hitboxes) {
      hitboxLayer?.replaceChildren();
      return { total, failures, minTarget };
    }

    const frag = document.createDocumentFragment();
    items.sort((a, b) => Number(b.fail) - Number(a.fail));

    for (const item of items) {
      const box = document.createElement('div');
      box.className = item.fail
        ? 'loupe-overlay-hitbox loupe-overlay-hitbox--fail'
        : 'loupe-overlay-hitbox';
      box.style.left = `${Math.round(item.rect.left)}px`;
      box.style.top = `${Math.round(item.rect.top)}px`;
      box.style.width = `${item.w}px`;
      box.style.height = `${item.h}px`;
      frag.appendChild(box);

      const tagWidth = item.fail ? 84 : 52;
      const tagHeight = 18;
      const tagLeft = clamp(Math.round(item.rect.left), 4, Math.max(4, vw - tagWidth - 4));
      const tagTop = clamp(Math.round(item.rect.top) - 18, 4, Math.max(4, vh - tagHeight - 4));
      const candidateBox = {
        left: tagLeft,
        top: tagTop,
        right: tagLeft + tagWidth,
        bottom: tagTop + tagHeight
      };

      const collides = placedTags.some((existing) => rectsOverlap(existing, candidateBox));
      if (item.fail || (!collides && placedTags.length < 28)) {
        const tag = document.createElement('span');
        tag.className = item.fail
          ? 'loupe-overlay-tag loupe-overlay-tag--fail'
          : 'loupe-overlay-tag loupe-overlay-tag--ok';
        tag.textContent = item.fail ? `${item.w}×${item.h} <${minTarget}` : `${item.w}×${item.h}`;
        tag.style.left = `${tagLeft}px`;
        tag.style.top = `${tagTop}px`;
        frag.appendChild(tag);
        placedTags.push(candidateBox);
      }
    }

    hitboxLayer.replaceChildren(frag);
    return { total, failures, minTarget };
  }

  function renderConcentric(vw, vh) {
    const pairs = scanVisibleConcentricPairs(vw, vh);
    const total = pairs.length;
    const failures = pairs.filter((p) => !p.ok).length;
    const passed = total - failures;

    if (!concentricLayer || !layers.concentric) {
      concentricLayer?.replaceChildren();
      return { total, passed, failures };
    }

    const frag = document.createDocumentFragment();
    const hoveredPair = hoveredTarget ? findConcentricPairForElement(hoveredTarget) : null;
    const toDisplay = [];
    const seen = new Set();

    if (hoveredPair) {
      toDisplay.push(hoveredPair);
      seen.add(hoveredPair.innerEl);
    }

    for (const pair of pairs) {
      if (!pair.ok && !seen.has(pair.innerEl)) {
        toDisplay.push(pair);
        seen.add(pair.innerEl);
      }
    }

    if (!hoveredPair && toDisplay.length < 2) {
      for (const pair of pairs) {
        if (pair.ok && !seen.has(pair.innerEl)) {
          toDisplay.push(pair);
          seen.add(pair.innerEl);
          if (toDisplay.length >= 2) break;
        }
      }
    }

    const placedHuds = [];
    for (const pair of toDisplay) {
      const outerBox = document.createElement('div');
      outerBox.className = 'loupe-overlay-concentric-outer';
      outerBox.style.left = `${Math.round(pair.outerRect.left)}px`;
      outerBox.style.top = `${Math.round(pair.outerRect.top)}px`;
      outerBox.style.width = `${Math.round(pair.outerRect.width)}px`;
      outerBox.style.height = `${Math.round(pair.outerRect.height)}px`;
      outerBox.style.borderRadius = `${pair.outerR}px`;
      frag.appendChild(outerBox);

      const innerBox = document.createElement('div');
      innerBox.className = pair.ok
        ? 'loupe-overlay-concentric-inner'
        : 'loupe-overlay-concentric-inner loupe-overlay-concentric-inner--fail';
      innerBox.style.left = `${Math.round(pair.innerRect.left)}px`;
      innerBox.style.top = `${Math.round(pair.innerRect.top)}px`;
      innerBox.style.width = `${Math.round(pair.innerRect.width)}px`;
      innerBox.style.height = `${Math.round(pair.innerRect.height)}px`;
      innerBox.style.borderRadius = `${pair.innerR}px`;
      frag.appendChild(innerBox);

      const hud = document.createElement('div');
      hud.className = pair.ok
        ? 'loupe-overlay-hud loupe-overlay-hud--ok'
        : 'loupe-overlay-hud loupe-overlay-hud--fail';
      const rOuterLabel = t('R_outer', 'R_ext');
      const rInnerLabel = t('R_inner', 'R_int');
      hud.textContent = pair.ok
        ? `${rOuterLabel} ${pair.outerR} - pad ${pair.pad} = ${pair.expected}px (${rInnerLabel} ${pair.innerR}px) ✓`
        : `${rOuterLabel} ${pair.outerR} - pad ${pair.pad} = ${pair.expected}px ≠ ${rInnerLabel} ${pair.innerR}px ✗`;

      const hudW = 260;
      const hudH = 24;
      let hudLeft = clamp(Math.round(pair.outerRect.left) + 8, 8, Math.max(8, vw - hudW - 8));
      let hudTop = clamp(Math.round(pair.outerRect.top) + 8, 8, Math.max(8, vh - hudH - 8));
      let candidate = { left: hudLeft, top: hudTop, right: hudLeft + hudW, bottom: hudTop + hudH };

      while (placedHuds.some((existing) => rectsOverlap(existing, candidate)) && hudTop + 28 < vh - 60) {
        hudTop += 28;
        candidate = { left: hudLeft, top: hudTop, right: hudLeft + hudW, bottom: hudTop + hudH };
      }

      hud.style.left = `${hudLeft}px`;
      hud.style.top = `${hudTop}px`;
      frag.appendChild(hud);
      placedHuds.push(candidate);
    }

    concentricLayer.replaceChildren(frag);
    return { total, passed, failures };
  }

  function formatConcentricText(stats) {
    const label = t('Concentric', 'Concéntricos');
    const devWord = t('off', 'desvíos');
    return stats.failures > 0
      ? `${label}: ${stats.passed}/${stats.total} (${stats.failures} ${devWord})`
      : `${label}: ${stats.passed}/${stats.total} ✓`;
  }

  function updatePill(concentricStats, touchStats, blurStats) {
    if (!pillStatsEl) return;

    const concSpan = document.createElement('span');
    concSpan.className = concentricStats.failures > 0 ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
    concSpan.textContent = formatConcentricText(concentricStats);

    const sep1 = document.createElement('span');
    sep1.textContent = '·';
    sep1.setAttribute('aria-hidden', 'true');

    const minTarget = touchStats.minTarget || getMinTargetPx();
    const touchLabel =
      minTarget === DESKTOP_FINE_MIN_PX
        ? t('Targets', 'Objetivos')
        : t('Touch', 'Táctil');
    const touchSpan = document.createElement('span');
    touchSpan.className = touchStats.failures > 0 ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
    touchSpan.textContent =
      touchStats.failures > 0
        ? `${touchLabel} <${minTarget}px: ${touchStats.failures}`
        : `${touchLabel} <${minTarget}px: 0 ✓`;

    const sep2 = document.createElement('span');
    sep2.textContent = '·';
    sep2.setAttribute('aria-hidden', 'true');

    const blurFail = blurStats.totalVisible > BLUR_BUDGET_LIMIT;
    const blurSpan = document.createElement('span');
    blurSpan.className = blurFail ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
    blurSpan.textContent = `Blur: ${blurStats.totalVisible}/${BLUR_BUDGET_LIMIT}${blurFail ? ' !' : ' ✓'}`;

    pillStatsEl.replaceChildren(concSpan, sep1, touchSpan, sep2, blurSpan);
  }

  function syncPillLabels() {
    if (!pillEl) return;
    pillEl.setAttribute('aria-label', t('Loupe Mode Inspector', 'Inspector Modo Lupa'));
    const titleEl = pillEl.querySelector('.loupe-overlay-pill-title');
    if (titleEl) titleEl.textContent = t('Loupe Mode', 'Modo Lupa');

    if (pillFiltersEl) {
      const labelMap = {
        concentric: t('Concentric', 'Concéntricos'),
        hitboxes: t('Hitboxes', 'Táctil'),
        gestalt: 'Gestalt',
        blur: 'Blur'
      };
      pillFiltersEl.querySelectorAll('[data-loupe-layer]').forEach((btn) => {
        const key = btn.getAttribute('data-loupe-layer');
        if (key && labelMap[key]) {
          btn.textContent = labelMap[key];
          btn.setAttribute('aria-pressed', String(Boolean(layers[key])));
          btn.classList.toggle('is-active', Boolean(layers[key]));
        }
      });
    }

    if (pillInspectBtn) {
      pillInspectBtn.textContent = inspectClickMode
        ? t('Inspect: ON', 'Inspección: ON')
        : t('Inspect Click', 'Clic Inspección');
      pillInspectBtn.setAttribute('aria-pressed', String(inspectClickMode));
      pillInspectBtn.classList.toggle('is-active', inspectClickMode);
      pillInspectBtn.setAttribute(
        'title',
        t(
          'Click any element to copy its geometry spec (or Alt+Click anytime)',
          'Haz clic en cualquier elemento para copiar su geometría (o Alt+Clic en cualquier momento)'
        )
      );
    }

    if (pillSpecBtn) {
      pillSpecBtn.setAttribute(
        'title',
        t('Copy hovered element geometry spec', 'Copiar geometría del elemento bajo el cursor')
      );
      if (!lastInspectedSpec) {
        pillSpecBtn.textContent = t('Hover / Alt+Click to copy spec', 'Pasa el cursor / Alt+Clic para copiar');
      }
    }

    const closeEl = pillEl.querySelector('.loupe-overlay-pill-close');
    if (closeEl) {
      closeEl.textContent = t('Close', 'Cerrar');
      closeEl.setAttribute('aria-label', t('Close Loupe Mode', 'Cerrar Modo Lupa'));
    }
  }

  function refresh() {
    if (!active || !rootEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    renderGestaltAxes(vw, vh);
    const touchStats = renderTouchHitboxes(vw, vh);
    const concentricStats = renderConcentric(vw, vh);
    const blurStats = renderBlurLayer(vw, vh);
    updatePill(concentricStats, touchStats, blurStats);
    syncPillLabels();
  }

  function scheduleRefresh() {
    if (!active || rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      refresh();
    });
  }

  async function inspectAndCopyElement(el) {
    const spec = buildElementGeometrySpec(el);
    if (!spec) return;
    lastInspectedSpec = spec;
    if (pillSpecBtn) {
      pillSpecBtn.textContent = spec.length > 56 ? `${spec.slice(0, 53)}...` : spec;
    }
    const ok = await copySpecText(spec);
    emitSuiteToast(
      ok
        ? t(`Spec copied · ${spec}`, `Geometría copiada · ${spec}`)
        : spec,
      { tone: ok ? 'success' : 'neutral', duration: 3200 }
    );
  }

  function handlePointerMove(event) {
    if (!active || pointerRafId) return;
    const target = event.target instanceof Element ? event.target : null;
    pointerRafId = window.requestAnimationFrame(() => {
      pointerRafId = 0;
      if (!active) return;
      const nextTarget = target && !isIgnored(target) ? target : null;
      if (nextTarget !== hoveredTarget) {
        hoveredTarget = nextTarget;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const stats = renderConcentric(vw, vh);
        if (pillStatsEl && pillStatsEl.firstChild) {
          pillStatsEl.firstChild.className =
            stats.failures > 0 ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
          pillStatsEl.firstChild.textContent = formatConcentricText(stats);
        }
        if (hoveredTarget && pillSpecBtn) {
          const spec = buildElementGeometrySpec(hoveredTarget);
          lastInspectedSpec = spec;
          pillSpecBtn.textContent = spec.length > 56 ? `${spec.slice(0, 53)}...` : spec;
        }
      }
    });
  }

  function handleDocumentClickCapture(event) {
    if (!active) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || isIgnored(target)) return;
    if (!inspectClickMode && !event.altKey) return;

    event.preventDefault();
    event.stopPropagation();
    inspectAndCopyElement(target);
  }

  function handleFocusIn(event) {
    if (!active) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && !isIgnored(target)) {
      hoveredTarget = target;
      const spec = buildElementGeometrySpec(target);
      if (spec) {
        lastInspectedSpec = spec;
        if (pillSpecBtn) {
          pillSpecBtn.textContent = spec.length > 56 ? `${spec.slice(0, 53)}...` : spec;
        }
      }
      scheduleRefresh();
    }
  }

  function mountOverlayDom() {
    rootEl = document.createElement('div');
    rootEl.id = OVERLAY_ROOT_ID;
    rootEl.className = 'loupe-overlay-root';
    rootEl.setAttribute('data-loupe-ignore', 'true');
    rootEl.setAttribute('aria-hidden', 'true');

    axesLayer = document.createElement('div');
    axesLayer.className = 'loupe-overlay-layer';

    blurLayer = document.createElement('div');
    blurLayer.className = 'loupe-overlay-layer';

    hitboxLayer = document.createElement('div');
    hitboxLayer.className = 'loupe-overlay-layer';

    concentricLayer = document.createElement('div');
    concentricLayer.className = 'loupe-overlay-layer';

    rootEl.append(axesLayer, blurLayer, hitboxLayer, concentricLayer);
    document.body.appendChild(rootEl);

    pillEl = document.createElement('div');
    pillEl.id = OVERLAY_PILL_ID;
    pillEl.className = 'loupe-overlay-pill';
    pillEl.setAttribute('data-loupe-ignore', 'true');
    pillEl.setAttribute('role', 'region');
    pillEl.setAttribute('aria-label', t('Loupe Mode Inspector', 'Inspector Modo Lupa'));

    const topRow = document.createElement('div');
    topRow.className = 'loupe-overlay-pill-row';

    const brand = document.createElement('span');
    brand.className = 'loupe-overlay-pill-brand';
    const dot = document.createElement('span');
    dot.className = 'loupe-overlay-pill-dot';
    dot.setAttribute('aria-hidden', 'true');
    const titleSpan = document.createElement('span');
    titleSpan.className = 'loupe-overlay-pill-title';
    titleSpan.textContent = t('Loupe Mode', 'Modo Lupa');
    brand.append(dot, titleSpan);

    pillStatsEl = document.createElement('span');
    pillStatsEl.className = 'loupe-overlay-pill-stats';
    pillStatsEl.setAttribute('aria-live', 'polite');

    const kbd = document.createElement('span');
    kbd.className = 'loupe-overlay-pill-kbd';
    kbd.textContent = 'L / Esc';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'loupe-overlay-pill-close';
    closeBtn.setAttribute('aria-label', t('Close Loupe Mode', 'Cerrar Modo Lupa'));
    closeBtn.textContent = t('Close', 'Cerrar');
    closeBtn.addEventListener('click', () => disable());

    topRow.append(brand, pillStatsEl, kbd, closeBtn);

    const controlsRow = document.createElement('div');
    controlsRow.className = 'loupe-overlay-pill-row loupe-overlay-pill-row--controls';

    pillFiltersEl = document.createElement('div');
    pillFiltersEl.className = 'loupe-overlay-filters';
    pillFiltersEl.setAttribute('role', 'group');
    pillFiltersEl.setAttribute('aria-label', t('Inspector layers', 'Capas del inspector'));

    ['concentric', 'hitboxes', 'gestalt', 'blur'].forEach((layerKey) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'loupe-overlay-filter-btn is-active';
      btn.setAttribute('data-loupe-layer', layerKey);
      btn.setAttribute('aria-pressed', 'true');
      btn.addEventListener('click', () => {
        layers[layerKey] = !layers[layerKey];
        btn.setAttribute('aria-pressed', String(layers[layerKey]));
        btn.classList.toggle('is-active', layers[layerKey]);
        refresh();
      });
      pillFiltersEl.appendChild(btn);
    });

    pillInspectBtn = document.createElement('button');
    pillInspectBtn.type = 'button';
    pillInspectBtn.className = 'loupe-overlay-inspect-btn';
    pillInspectBtn.setAttribute('aria-pressed', 'false');
    pillInspectBtn.addEventListener('click', () => {
      inspectClickMode = !inspectClickMode;
      document.body.classList.toggle('loupe-inspect-picking', inspectClickMode);
      syncPillLabels();
      emitSuiteToast(
        inspectClickMode
          ? t('Click any element to copy its geometry spec', 'Haz clic en cualquier elemento para copiar su geometría')
          : t('Inspect click mode off', 'Modo clic de inspección desactivado')
      );
    });

    pillSpecBtn = document.createElement('button');
    pillSpecBtn.type = 'button';
    pillSpecBtn.className = 'loupe-overlay-spec-btn';
    pillSpecBtn.addEventListener('click', async () => {
      if (!lastInspectedSpec) return;
      const ok = await copySpecText(lastInspectedSpec);
      if (ok) {
        emitSuiteToast(
          t(`Spec copied · ${lastInspectedSpec}`, `Geometría copiada · ${lastInspectedSpec}`),
          { tone: 'success' }
        );
      }
    });

    controlsRow.append(pillFiltersEl, pillInspectBtn, pillSpecBtn);
    pillEl.append(topRow, controlsRow);
    document.body.appendChild(pillEl);
  }

  function unmountOverlayDom() {
    document.body.classList.remove('loupe-inspect-picking');
    if (rootEl) {
      rootEl.remove();
      rootEl = null;
      axesLayer = null;
      blurLayer = null;
      hitboxLayer = null;
      concentricLayer = null;
    }
    if (pillEl) {
      pillEl.remove();
      pillEl = null;
      pillStatsEl = null;
      pillFiltersEl = null;
      pillInspectBtn = null;
      pillSpecBtn = null;
    }
  }

  function enable() {
    if (destroyed || active) return;
    active = true;
    inspectClickMode = false;
    hoveredTarget = null;
    lastInspectedSpec = '';
    mountOverlayDom();
    syncToggleButtons();

    window.addEventListener('scroll', scheduleRefresh, { passive: true });
    window.addEventListener('resize', scheduleRefresh, { passive: true });
    window.addEventListener('loupe:langchange', scheduleRefresh);
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('click', handleDocumentClickCapture, true);
    document.addEventListener('focusin', handleFocusIn);

    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(document.body);
    }

    refresh();
    toggleListeners.forEach((fn) => fn(true));
  }

  function disable() {
    if (!active) return;
    active = false;
    inspectClickMode = false;
    hoveredTarget = null;
    lastInspectedSpec = '';

    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (pointerRafId) {
      window.cancelAnimationFrame(pointerRafId);
      pointerRafId = 0;
    }

    window.removeEventListener('scroll', scheduleRefresh);
    window.removeEventListener('resize', scheduleRefresh);
    window.removeEventListener('loupe:langchange', scheduleRefresh);
    document.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('click', handleDocumentClickCapture, true);
    document.removeEventListener('focusin', handleFocusIn);

    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }

    unmountOverlayDom();
    syncToggleButtons();
    toggleListeners.forEach((fn) => fn(false));
  }

  function toggle() {
    if (active) {
      disable();
    } else {
      enable();
    }
    return active;
  }

  function handleDelegatedToggleClick(event) {
    if (destroyed) return;
    const btn = event.target instanceof Element ? event.target.closest('[data-loupe-toggle]') : null;
    if (!btn) return;
    event.preventDefault();
    toggle();
  }

  function handleKeyDown(event) {
    if (destroyed) return;
    const cmdOpen = Boolean(document.getElementById('loupe-command-dialog')?.open);
    if (cmdOpen) return;

    if (event.key === 'Escape' && active) {
      if (document.body.classList.contains('drawer-open')) return;
      event.preventDefault();
      disable();
      return;
    }

    if (
      (event.key === 'l' || event.key === 'L') &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !isEditableElement(event.target)
    ) {
      event.preventDefault();
      toggle();
    }
  }

  document.addEventListener('click', handleDelegatedToggleClick);
  document.addEventListener('keydown', handleKeyDown);
  syncToggleButtons();

  function destroy() {
    if (destroyed) return;
    disable();
    destroyed = true;
    toggleListeners.clear();
    document.removeEventListener('click', handleDelegatedToggleClick);
    document.removeEventListener('keydown', handleKeyDown);
    if (activeSingleton === instance) {
      activeSingleton = null;
    }
  }

  const instance = {
    toggle,
    enable,
    disable,
    isActive: () => active,
    refresh,
    destroy,
    _isDestroyed: () => destroyed,
    _addToggleListener: (fn) => toggleListeners.add(fn),
    _syncButtons: syncToggleButtons
  };

  activeSingleton = instance;
  return instance;
}
