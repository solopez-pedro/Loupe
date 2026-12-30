/**
 * Loupe v1.1.0 — "Loupe Mode" Live Optical Inspector
 * Zero-dependency ESM overlay (disabled by default, CLS = 0).
 * Inspects in real time:
 *   1. Concentric Radii (R_inner <= max(4, R_outer - pad) + 2)
 *   2. Touch Hitboxes (< 44x44px exceptions flagged with crimson badges)
 *   3. Gestalt Vertical Alignment Hairlines
 * Activated via [data-loupe-toggle] click or keyboard shortcut `L` (`Esc` closes).
 */

import { t } from './loupe-i18n.js';

const TOUCH_MIN_PX = 44;
const CONCENTRIC_TOLERANCE_PX = 2;
const INTERACTIVE_SELECTOR =
  'button, a[href], input:not([type="hidden"]), select, summary, [role="tab"]';
const OVERLAY_ROOT_ID = 'loupe-overlay-root';
const OVERLAY_PILL_ID = 'loupe-overlay-pill';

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
  return Boolean(el.closest('[data-loupe-ignore="true"], #loupe-overlay-root, #loupe-overlay-pill'));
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
  if (el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity) === 0) {
    return false;
  }
  return true;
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

export function initLoupeOverlay(options = {}) {
  const { onToggle } = options;

  let active = false;
  let rootEl = null;
  let axesLayer = null;
  let hitboxLayer = null;
  let concentricLayer = null;
  let pillEl = null;
  let pillStatsEl = null;
  let resizeObserver = null;
  let rafId = 0;
  let pointerRafId = 0;
  let hoveredTarget = null;
  let destroyed = false;

  const toggleButtons = Array.from(document.querySelectorAll('[data-loupe-toggle]'));

  function syncToggleButtons() {
    toggleButtons.forEach((btn) => {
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
          // Direct parent-child rounded pair (1:1 parity with scanVisibleConcentricPairs & audit-concentric)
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

  function renderGestaltAxes(vw, vh) {
    if (!axesLayer) return;
    const frag = document.createDocumentFragment();
    const rawXs = [];

    const laneSelectors = [
      '.header-container',
      'main .section-wrapper',
      'main .container',
      'main .hero-grid > *',
      'main .bento-grid > *',
      'main .showcase-grid > *',
      'main .lab-grid > *'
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
    if (!hitboxLayer) return { total: 0, failures: 0 };
    const frag = document.createDocumentFragment();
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
      const fail = w < TOUCH_MIN_PX || h < TOUCH_MIN_PX;
      total++;
      if (fail) failures++;
      items.push({ rect, w, h, fail });
    }

    // Prioritize exception tags first (Rule #6: badges for exceptions)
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
        tag.textContent = item.fail ? `${item.w}×${item.h} <44` : `${item.w}×${item.h}`;
        tag.style.left = `${tagLeft}px`;
        tag.style.top = `${tagTop}px`;
        frag.appendChild(tag);
        placedTags.push(candidateBox);
      }
    }

    hitboxLayer.replaceChildren(frag);
    return { total, failures };
  }

  function renderConcentric(vw, vh) {
    if (!concentricLayer) return { total: 0, passed: 0, failures: 0 };
    const frag = document.createDocumentFragment();
    const pairs = scanVisibleConcentricPairs(vw, vh);

    const hoveredPair = hoveredTarget ? findConcentricPairForElement(hoveredTarget) : null;
    const total = pairs.length;
    const failures = pairs.filter((p) => !p.ok).length;
    const passed = total - failures;

    const toDisplay = [];
    const seen = new Set();

    // Always show hovered/focused pair first
    if (hoveredPair) {
      toDisplay.push(hoveredPair);
      seen.add(hoveredPair.innerEl);
    }

    // Always show any failing concentric pairs
    for (const pair of pairs) {
      if (!pair.ok && !seen.has(pair.innerEl)) {
        toDisplay.push(pair);
        seen.add(pair.innerEl);
      }
    }

    // Show up to 2 visible passing pairs when nothing is hovered so inspection is immediate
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

  function updatePill(concentricStats, touchStats) {
    if (!pillStatsEl) return;
    const concSpan = document.createElement('span');
    concSpan.className = concentricStats.failures > 0 ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
    concSpan.textContent = formatConcentricText(concentricStats);

    const sep = document.createElement('span');
    sep.textContent = '·';
    sep.setAttribute('aria-hidden', 'true');

    const touchLabel = t('Touch', 'Táctil');
    const touchSpan = document.createElement('span');
    touchSpan.className = touchStats.failures > 0 ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
    touchSpan.textContent =
      touchStats.failures > 0
        ? `${touchLabel} <44px: ${touchStats.failures}`
        : `${touchLabel} <44px: 0 ✓`;

    pillStatsEl.replaceChildren(concSpan, sep, touchSpan);
  }

  function refresh() {
    if (!active || !rootEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    renderGestaltAxes(vw, vh);
    const touchStats = renderTouchHitboxes(vw, vh);
    const concentricStats = renderConcentric(vw, vh);
    updatePill(concentricStats, touchStats);
    if (pillEl) {
      pillEl.setAttribute('aria-label', t('Loupe Mode Inspector', 'Inspector Modo Lupa'));
      const titleEl = pillEl.querySelector('.loupe-overlay-pill-title');
      if (titleEl) titleEl.textContent = t('Loupe Mode', 'Modo Lupa');
      const closeEl = pillEl.querySelector('.loupe-overlay-pill-close');
      if (closeEl) {
        closeEl.textContent = t('Close', 'Cerrar');
        closeEl.setAttribute('aria-label', t('Close Loupe Mode', 'Cerrar Modo Lupa'));
      }
    }
  }

  function scheduleRefresh() {
    if (!active || rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      refresh();
    });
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
        // Keep touch stats lightweight on hover; update concentric HUD immediately
        if (pillStatsEl && pillStatsEl.firstChild) {
          pillStatsEl.firstChild.className =
            stats.failures > 0 ? 'loupe-overlay-stat-fail' : 'loupe-overlay-stat-ok';
          pillStatsEl.firstChild.textContent = formatConcentricText(stats);
        }
      }
    });
  }

  function handleFocusIn(event) {
    if (!active) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && !isIgnored(target)) {
      hoveredTarget = target;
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

    hitboxLayer = document.createElement('div');
    hitboxLayer.className = 'loupe-overlay-layer';

    concentricLayer = document.createElement('div');
    concentricLayer.className = 'loupe-overlay-layer';

    rootEl.append(axesLayer, hitboxLayer, concentricLayer);
    document.body.appendChild(rootEl);

    pillEl = document.createElement('div');
    pillEl.id = OVERLAY_PILL_ID;
    pillEl.className = 'loupe-overlay-pill';
    pillEl.setAttribute('data-loupe-ignore', 'true');
    pillEl.setAttribute('role', 'region');
    pillEl.setAttribute('aria-label', t('Loupe Mode Inspector', 'Inspector Modo Lupa'));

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

    pillEl.append(brand, pillStatsEl, kbd, closeBtn);
    document.body.appendChild(pillEl);
  }

  function unmountOverlayDom() {
    if (rootEl) {
      rootEl.remove();
      rootEl = null;
      axesLayer = null;
      hitboxLayer = null;
      concentricLayer = null;
    }
    if (pillEl) {
      pillEl.remove();
      pillEl = null;
      pillStatsEl = null;
    }
  }

  function enable() {
    if (destroyed || active) return;
    active = true;
    hoveredTarget = null;
    mountOverlayDom();
    syncToggleButtons();

    window.addEventListener('scroll', scheduleRefresh, { passive: true });
    window.addEventListener('resize', scheduleRefresh, { passive: true });
    window.addEventListener('loupe:langchange', scheduleRefresh);
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('focusin', handleFocusIn);

    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(document.body);
    }

    refresh();
    if (typeof onToggle === 'function') onToggle(true);
  }

  function disable() {
    if (!active) return;
    active = false;
    hoveredTarget = null;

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
    document.removeEventListener('focusin', handleFocusIn);

    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }

    unmountOverlayDom();
    syncToggleButtons();
    if (typeof onToggle === 'function') onToggle(false);
  }

  function toggle() {
    if (active) {
      disable();
    } else {
      enable();
    }
    return active;
  }

  function handleToggleClick() {
    toggle();
  }

  function handleKeyDown(event) {
    if (destroyed) return;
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

  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', handleToggleClick);
  });
  document.addEventListener('keydown', handleKeyDown);
  syncToggleButtons();

  function destroy() {
    if (destroyed) return;
    disable();
    destroyed = true;
    toggleButtons.forEach((btn) => {
      btn.removeEventListener('click', handleToggleClick);
    });
    document.removeEventListener('keydown', handleKeyDown);
  }

  return {
    toggle,
    enable,
    disable,
    isActive: () => active,
    refresh,
    destroy
  };
}
