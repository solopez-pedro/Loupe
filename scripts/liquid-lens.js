/**
 * Loupe v1.1.0 — Liquid Lens Motion Engine (Zero Dependencies, 60 fps Compositor-Only ESM)
 *
 * Implements the three optical motion archetypes documented in references/liquid-lens-motion.md:
 *   1. Sliding Liquid Lens (spring-damper physics, velocity-bounded squash & stretch, drag + keyboard)
 *   2. Morphing Glass Menu (FLIP transform + clip-path + opacity, exact focus restoration)
 *   3. Dynamic Pill / Action Toast (CLS = 0, aria-live="polite", compositor-only expansion)
 *
 * Strict invariants:
 *   - Animates ONLY GPU compositor properties (`transform`, `clip-path`, `opacity`)
 *   - Zero `width`/`height` transitions or layout thrashing inside animation loops
 *   - Auto-cancels `requestAnimationFrame` immediately upon settling
 *   - Instant snap without deformation under `preset === 'reduced'` or `prefers-reduced-motion: reduce`
 */

export const SPRING_PRESETS = Object.freeze({
  snappy: Object.freeze({
    id: 'snappy',
    label: 'Preciso (Snappy)',
    stiffness: 420,
    damping: 32,
    mass: 1,
    maxStretch: 1.05,
    minSquash: 0.96,
    ior: 1.52
  }),
  fluid: Object.freeze({
    id: 'fluid',
    label: 'Fluido (Liquid)',
    stiffness: 260,
    damping: 24,
    mass: 1,
    maxStretch: 1.08,
    minSquash: 0.94,
    ior: 1.48
  }),
  reduced: Object.freeze({
    id: 'reduced',
    label: 'Sin Movimiento (Reduced)',
    stiffness: 0,
    damping: 0,
    mass: 1,
    maxStretch: 1,
    minSquash: 1,
    ior: 1.0
  })
});

const SETTLE_POS_EPS = 0.15;
const SETTLE_VEL_EPS = 0.25;
const MAX_DT_SECONDS = 0.032;
const DRAG_THRESHOLD_PX = 4;

/**
 * Resolves a preset key or preset object to one of the canonical SPRING_PRESETS.
 */
function resolvePreset(presetKey) {
  if (presetKey && typeof presetKey === 'object' && presetKey.id && SPRING_PRESETS[presetKey.id]) {
    return SPRING_PRESETS[presetKey.id];
  }
  if (typeof presetKey === 'string' && SPRING_PRESETS[presetKey]) {
    return SPRING_PRESETS[presetKey];
  }
  return SPRING_PRESETS.snappy;
}

/**
 * Returns true when the user agent prefers reduced motion.
 */
export function isReducedMotionPreferred() {
  return Boolean(
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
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

/**
 * Archetype 1 — Sliding Liquid Lens
 * Real spring-damper physics on GPU compositor transforms (`translate3d` + `scaleX`/`scaleY`),
 * with unified click, Pointer Events drag, and keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`).
 */
export function createSlidingLens({
  container,
  itemSelector = '[role="tab"], button',
  lensElement,
  activeAttr = 'aria-selected',
  preset = 'snappy',
  enableDrag = true,
  maxStretchX,
  minSquashY,
  onChange
} = {}) {
  let currentPreset = resolvePreset(preset);
  const boundedMaxStretchOverride = Number.isFinite(maxStretchX) ? clamp(maxStretchX, 1, 1.08) : null;
  const boundedMinSquashOverride = Number.isFinite(minSquashY) ? clamp(minSquashY, 0.94, 1) : null;

  if (!container || !lensElement) {
    return {
      selectIndex() {},
      setPreset(nextKey) {
        currentPreset = resolvePreset(nextKey);
      },
      syncLayout() {},
      getPreset() {
        return currentPreset;
      },
      destroy() {}
    };
  }

  let items = [];
  let metrics = [];
  let baseWidth = 1;
  let baseHeight = 1;
  let activeIndex = 0;

  // Spring state (in px relative to container padding-box)
  let currentX = 0;
  let currentY = 0;
  let currentW = 0;
  let currentH = 0;
  let targetX = 0;
  let targetY = 0;
  let targetW = 0;
  let targetH = 0;
  let vx = 0;
  let vy = 0;
  let vw = 0;
  let vh = 0;

  let rafId = 0;
  let lastFrameTime = 0;
  let destroyed = false;
  let suppressClickUntil = 0;

  // Pointer drag state
  let pointerActive = false;
  let pointerId = null;
  let isDragging = false;
  let dragStartClientX = 0;
  let dragOffsetInLens = 0;
  let dragLastX = 0;
  let dragLastTime = 0;
  let dragVelocity = 0;

  function isInstantMode() {
    return currentPreset.id === 'reduced' || isReducedMotionPreferred();
  }

  function getEffectiveBounds() {
    if (isInstantMode()) {
      return { maxStretch: 1, minSquash: 1 };
    }
    return {
      maxStretch: boundedMaxStretchOverride !== null
        ? boundedMaxStretchOverride
        : clamp(currentPreset.maxStretch || 1, 1, 1.08),
      minSquash: boundedMinSquashOverride !== null
        ? boundedMinSquashOverride
        : clamp(currentPreset.minSquash || 1, 0.94, 1)
    };
  }

  function queryItems() {
    items = Array.from(container.querySelectorAll(itemSelector));
    return items;
  }

  function detectInitialActiveIndex() {
    const found = items.findIndex(
      (item) =>
        item.getAttribute(activeAttr) === 'true' ||
        item.classList.contains('is-active') ||
        item.classList.contains('active')
    );
    return found >= 0 ? found : 0;
  }

  function cancelAnimation() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameTime = 0;
    lensElement.classList.remove('is-moving');
  }

  function applyLensTransform(x, y, w, h, stretchX = 1, squashY = 1) {
    const { maxStretch, minSquash } = getEffectiveBounds();
    const safeStretchX = clamp(stretchX, 1, maxStretch);
    const safeSquashY = clamp(squashY, minSquash, 1);

    const widthScale = (w / baseWidth) * safeStretchX;
    const heightScale = (h / baseHeight) * safeSquashY;
    // Keep horizontal stretch centered around the lens visual midpoint
    const stretchCompX = (w * (safeStretchX - 1)) * 0.5;
    const tx = x - stretchCompX;

    lensElement.style.transform =
      `translate3d(${tx.toFixed(2)}px, ${y.toFixed(2)}px, 0) ` +
      `scaleX(${widthScale.toFixed(4)}) scaleY(${heightScale.toFixed(4)})`;
  }

  function snapToTarget() {
    cancelAnimation();
    currentX = targetX;
    currentY = targetY;
    currentW = targetW;
    currentH = targetH;
    vx = 0;
    vy = 0;
    vw = 0;
    vh = 0;
    applyLensTransform(currentX, currentY, currentW, currentH, 1, 1);
  }

  function stepSpring(now) {
    if (destroyed) {
      rafId = 0;
      return;
    }

    if (isInstantMode()) {
      snapToTarget();
      return;
    }

    const dt = lastFrameTime > 0
      ? clamp((now - lastFrameTime) / 1000, 0.001, MAX_DT_SECONDS)
      : 1 / 60;
    lastFrameTime = now;

    const { stiffness, damping, mass } = currentPreset;
    const { maxStretch, minSquash } = getEffectiveBounds();
    const invMass = 1 / (mass || 1);

    const ax = (stiffness * (targetX - currentX) - damping * vx) * invMass;
    const ay = (stiffness * (targetY - currentY) - damping * vy) * invMass;
    const aw = (stiffness * (targetW - currentW) - damping * vw) * invMass;
    const ah = (stiffness * (targetH - currentH) - damping * vh) * invMass;

    vx += ax * dt;
    vy += ay * dt;
    vw += aw * dt;
    vh += ah * dt;

    currentX += vx * dt;
    currentY += vy * dt;
    currentW += vw * dt;
    currentH += vh * dt;

    const speed = Math.hypot(vx, vy);
    const normSpeed = clamp(speed / 900, 0, 1);
    const stretchX = 1 + (maxStretch - 1) * normSpeed;
    const squashY = 1 - (1 - minSquash) * normSpeed;

    applyLensTransform(currentX, currentY, currentW, currentH, stretchX, squashY);

    const settled =
      Math.abs(targetX - currentX) < SETTLE_POS_EPS &&
      Math.abs(vx) < SETTLE_VEL_EPS &&
      Math.abs(targetY - currentY) < SETTLE_POS_EPS &&
      Math.abs(vy) < SETTLE_VEL_EPS &&
      Math.abs(targetW - currentW) < SETTLE_POS_EPS &&
      Math.abs(vw) < SETTLE_VEL_EPS &&
      Math.abs(targetH - currentH) < SETTLE_POS_EPS &&
      Math.abs(vh) < SETTLE_VEL_EPS;

    if (settled) {
      snapToTarget();
      return;
    }

    rafId = requestAnimationFrame(stepSpring);
  }

  function startSpring() {
    if (isInstantMode()) {
      snapToTarget();
      return;
    }
    lensElement.classList.add('is-moving');
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(stepSpring);
    }
  }

  function updateItemAttributes(selectedIdx) {
    items.forEach((item, idx) => {
      const selected = idx === selectedIdx;
      item.setAttribute(activeAttr, String(selected));
      item.classList.toggle('is-active', selected);
      if (activeAttr === 'aria-selected') {
        item.setAttribute('tabindex', selected ? '0' : '-1');
      }
    });
  }

  function syncLayout() {
    if (destroyed) return;
    queryItems();
    if (items.length === 0) return;

    // Batch all DOM layout reads first (zero interleaved writes)
    const containerRect = container.getBoundingClientRect();
    const borderLeft = container.clientLeft || 0;
    const borderTop = container.clientTop || 0;
    const itemRects = items.map((item) => item.getBoundingClientRect());

    if (containerRect.width <= 0 || itemRects.every((r) => r.width <= 0)) {
      return;
    }

    metrics = itemRects.map((rect) => ({
      x: rect.left - containerRect.left - borderLeft,
      y: rect.top - containerRect.top - borderTop,
      w: Math.max(1, rect.width),
      h: Math.max(1, rect.height)
    }));

    activeIndex = clamp(activeIndex, 0, items.length - 1);
    const refMetric = metrics[0];
    baseWidth = refMetric.w;
    baseHeight = refMetric.h;

    // Static base sizing written only on init/resize (never animated in CSS)
    lensElement.style.width = `${baseWidth.toFixed(2)}px`;
    lensElement.style.height = `${baseHeight.toFixed(2)}px`;
    lensElement.style.transformOrigin = '0 50%';
    lensElement.dataset.ready = 'true';

    const activeMetric = metrics[activeIndex];
    targetX = activeMetric.x;
    targetY = activeMetric.y;
    targetW = activeMetric.w;
    targetH = activeMetric.h;

    if (!rafId && !isDragging) {
      snapToTarget();
    }
  }

  function selectIndex(idx, { animate = true, silent = false, focus = false } = {}) {
    if (destroyed || items.length === 0) return;
    const nextIdx = clamp(Number(idx) || 0, 0, items.length - 1);
    const prevIdx = activeIndex;
    activeIndex = nextIdx;

    updateItemAttributes(activeIndex);

    if (metrics.length !== items.length) {
      syncLayout();
    }

    const m = metrics[activeIndex];
    if (m) {
      targetX = m.x;
      targetY = m.y;
      targetW = m.w;
      targetH = m.h;

      if (!animate || isInstantMode()) {
        snapToTarget();
      } else {
        startSpring();
      }
    }

    if (focus && items[activeIndex]) {
      items[activeIndex].focus();
    }

    if (!silent && typeof onChange === 'function') {
      const el = items[activeIndex];
      onChange({
        index: activeIndex,
        previousIndex: prevIdx,
        element: el,
        value: el ? (el.dataset.lensTab || el.dataset.value || el.textContent.trim()) : ''
      });
    }
  }

  function setPreset(presetKey) {
    currentPreset = resolvePreset(presetKey);
    container.dataset.springPreset = currentPreset.id;
    lensElement.dataset.springPreset = currentPreset.id;
    if (isInstantMode()) {
      snapToTarget();
    }
  }

  function findClosestIndexByCenterX(centerX) {
    let bestIdx = activeIndex;
    let bestDist = Infinity;
    for (let i = 0; i < metrics.length; i++) {
      const m = metrics[i];
      const itemCenter = m.x + m.w * 0.5;
      const dist = Math.abs(centerX - itemCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function onClick(event) {
    if (performance.now() < suppressClickUntil) {
      event.preventDefault();
      return;
    }
    const targetItem = event.target instanceof Element ? event.target.closest(itemSelector) : null;
    if (!targetItem || !container.contains(targetItem)) return;
    const idx = items.indexOf(targetItem);
    if (idx !== -1) {
      selectIndex(idx, { animate: true });
    }
  }

  function onKeyDown(event) {
    if (items.length === 0) return;
    let nextIdx = null;
    if (event.key === 'ArrowRight') {
      nextIdx = (activeIndex + 1) % items.length;
    } else if (event.key === 'ArrowLeft') {
      nextIdx = (activeIndex - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = items.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      selectIndex(nextIdx, { animate: true, focus: true });
    }
  }

  function onPointerDown(event) {
    if (!enableDrag) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (metrics.length === 0) syncLayout();
    if (metrics.length === 0) return;

    const containerRect = container.getBoundingClientRect();
    const relX = event.clientX - containerRect.left - (container.clientLeft || 0);

    pointerActive = true;
    isDragging = false;
    pointerId = event.pointerId;
    dragStartClientX = event.clientX;
    dragLastX = relX;
    dragLastTime = performance.now();
    dragVelocity = 0;

    // Anchor offset inside lens if grabbing directly on the active lens, otherwise center under pointer
    if (relX >= currentX && relX <= currentX + currentW) {
      dragOffsetInLens = relX - currentX;
    } else {
      dragOffsetInLens = currentW * 0.5;
    }
  }

  function onPointerMove(event) {
    if (!pointerActive || event.pointerId !== pointerId) return;
    const deltaClient = Math.abs(event.clientX - dragStartClientX);

    if (!isDragging) {
      if (deltaClient < DRAG_THRESHOLD_PX) return;
      isDragging = true;
      cancelAnimation();
      container.classList.add('is-dragging');
      lensElement.classList.add('is-dragging');
      if (typeof container.setPointerCapture === 'function') {
        try {
          container.setPointerCapture(pointerId);
        } catch {
          // Ignore capture errors on synthetic events
        }
      }
    }

    const containerRect = container.getBoundingClientRect();
    const relX = event.clientX - containerRect.left - (container.clientLeft || 0);
    const now = performance.now();
    const dt = Math.max(0.004, (now - dragLastTime) / 1000);
    dragVelocity = (relX - dragLastX) / dt;
    dragLastX = relX;
    dragLastTime = now;

    const first = metrics[0];
    const last = metrics[metrics.length - 1];
    const minX = first.x;
    const maxX = last.x + last.w - currentW;

    currentX = clamp(relX - dragOffsetInLens, minX, Math.max(minX, maxX));
    const hoveredIdx = findClosestIndexByCenterX(currentX + currentW * 0.5);
    const hoveredMetric = metrics[hoveredIdx];
    if (hoveredMetric) {
      currentW = currentW + (hoveredMetric.w - currentW) * 0.25;
      currentY = hoveredMetric.y;
      currentH = hoveredMetric.h;
    }

    if (isInstantMode()) {
      applyLensTransform(currentX, currentY, currentW, currentH, 1, 1);
    } else {
      const { maxStretch, minSquash } = getEffectiveBounds();
      const normSpeed = clamp(Math.abs(dragVelocity) / 950, 0, 1);
      const stretchX = 1 + (maxStretch - 1) * normSpeed;
      const squashY = 1 - (1 - minSquash) * normSpeed;
      applyLensTransform(currentX, currentY, currentW, currentH, stretchX, squashY);
    }
  }

  function finishPointerDrag(event) {
    if (!pointerActive || (event && event.pointerId !== undefined && event.pointerId !== pointerId)) {
      return;
    }

    const wasDragging = isDragging;
    pointerActive = false;
    isDragging = false;
    container.classList.remove('is-dragging');
    lensElement.classList.remove('is-dragging');

    if (pointerId !== null && typeof container.releasePointerCapture === 'function') {
      try {
        if (container.hasPointerCapture && container.hasPointerCapture(pointerId)) {
          container.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
    pointerId = null;

    if (wasDragging && metrics.length > 0) {
      suppressClickUntil = performance.now() + 80;
      const targetIdx = findClosestIndexByCenterX(currentX + currentW * 0.5);
      vx = clamp(dragVelocity * 0.35, -1400, 1400);
      selectIndex(targetIdx, { animate: true });
    }
  }

  // Initialization
  queryItems();
  activeIndex = detectInitialActiveIndex();
  updateItemAttributes(activeIndex);
  container.dataset.springPreset = currentPreset.id;
  lensElement.dataset.springPreset = currentPreset.id;
  syncLayout();

  container.addEventListener('click', onClick);
  container.addEventListener('keydown', onKeyDown);
  if (enableDrag) {
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', finishPointerDrag);
    container.addEventListener('pointercancel', finishPointerDrag);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      syncLayout();
    });
    resizeObserver.observe(container);
    items.forEach((item) => resizeObserver.observe(item));
  }

  const onWindowResize = () => syncLayout();
  window.addEventListener('resize', onWindowResize, { passive: true });
  const unsubReduced = subscribeReducedMotion(() => {
    if (isInstantMode()) snapToTarget();
  });

  return {
    selectIndex,
    setPreset,
    syncLayout,
    getPreset() {
      return currentPreset;
    },
    destroy() {
      destroyed = true;
      cancelAnimation();
      container.removeEventListener('click', onClick);
      container.removeEventListener('keydown', onKeyDown);
      if (enableDrag) {
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerup', finishPointerDrag);
        container.removeEventListener('pointercancel', finishPointerDrag);
      }
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', onWindowResize);
      unsubReduced();
    }
  };
}

/**
 * Archetype 2 — Morphing Glass Menu
 * Opens/closes continuously from `trigger` via FLIP `transform` + `clip-path` + `opacity` ONLY.
 * Manages `aria-expanded`, `hidden`/`inert`, full keyboard menu navigation, outside close,
 * and exact focus restoration to `trigger`.
 */
export function createMorphingMenu({
  trigger,
  menu,
  itemSelector = '[role="menuitem"]',
  preset = 'snappy',
  onOpen,
  onClose,
  onSelect
} = {}) {
  let currentPreset = resolvePreset(preset);

  if (!trigger || !menu) {
    return {
      open() {},
      close() {},
      toggle() {},
      isOpen() {
        return false;
      },
      setPreset(nextKey) {
        currentPreset = resolvePreset(nextKey);
      },
      destroy() {}
    };
  }

  let openState = false;
  let activeAnimation = null;
  let animEpoch = 0;
  let destroyed = false;

  function isInstantMode() {
    return currentPreset.id === 'reduced' || isReducedMotionPreferred();
  }

  function getMenuItems() {
    return Array.from(menu.querySelectorAll(itemSelector)).filter(
      (item) => !item.disabled && !item.hidden
    );
  }

  function cancelActiveAnimation() {
    if (activeAnimation) {
      try {
        activeAnimation.cancel();
      } catch {
        // Ignore cancel errors
      }
      activeAnimation = null;
    }
  }

  function computeFlipFromTrigger() {
    const triggerRect = trigger.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const menuW = Math.max(1, menuRect.width);
    const menuH = Math.max(1, menuRect.height);

    const dx = (triggerRect.left + triggerRect.width * 0.5) - (menuRect.left + menuW * 0.5);
    const dy = (triggerRect.top + triggerRect.height * 0.5) - (menuRect.top + menuH * 0.5);
    const sx = clamp(triggerRect.width / menuW, 0.22, 0.96);
    const sy = clamp(triggerRect.height / menuH, 0.22, 0.96);

    return { dx, dy, sx, sy };
  }

  function getAnimationTiming(isOpening) {
    if (currentPreset.id === 'fluid') {
      return {
        duration: isOpening ? 340 : 220,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
      };
    }
    return {
      duration: isOpening ? 260 : 180,
      easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)'
    };
  }

  function open() {
    if (destroyed || openState) return;
    openState = true;
    animEpoch += 1;
    const epoch = animEpoch;
    cancelActiveAnimation();

    menu.hidden = false;
    menu.inert = false;
    menu.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    menu.dataset.springPreset = currentPreset.id;

    if (!isInstantMode() && typeof menu.animate === 'function') {
      const { dx, dy, sx, sy } = computeFlipFromTrigger();
      const { duration, easing } = getAnimationTiming(true);
      activeAnimation = menu.animate(
        [
          {
            transformOrigin: 'center center',
            transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
            clipPath: 'inset(10% 10% 10% 10% round 28px)',
            opacity: 0
          },
          {
            transformOrigin: 'center center',
            transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
            clipPath: 'inset(0% 0% 0% 0% round 20px)',
            opacity: 1
          }
        ],
        { duration, easing, fill: 'none' }
      );
      activeAnimation.onfinish = () => {
        if (animEpoch === epoch) activeAnimation = null;
      };
    }

    const items = getMenuItems();
    if (items[0]) {
      items[0].focus({ preventScroll: true });
    }

    if (typeof onOpen === 'function') {
      onOpen({ trigger, menu });
    }
  }

  function close({ restoreFocus = true } = {}) {
    if (destroyed || !openState) return;
    openState = false;
    animEpoch += 1;
    const epoch = animEpoch;
    cancelActiveAnimation();

    trigger.setAttribute('aria-expanded', 'false');

    const finalizeClosed = () => {
      if (destroyed || animEpoch !== epoch || openState) return;
      menu.classList.remove('is-open');
      menu.hidden = true;
      menu.inert = true;
      activeAnimation = null;
    };

    if (!isInstantMode() && typeof menu.animate === 'function') {
      const { dx, dy, sx, sy } = computeFlipFromTrigger();
      const { duration, easing } = getAnimationTiming(false);
      activeAnimation = menu.animate(
        [
          {
            transformOrigin: 'center center',
            transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
            clipPath: 'inset(0% 0% 0% 0% round 20px)',
            opacity: 1
          },
          {
            transformOrigin: 'center center',
            transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
            clipPath: 'inset(10% 10% 10% 10% round 28px)',
            opacity: 0
          }
        ],
        { duration, easing, fill: 'forwards' }
      );
      activeAnimation.onfinish = () => {
        try {
          activeAnimation?.cancel();
        } catch {
          // Ignore cancel errors
        }
        finalizeClosed();
      };
    } else {
      finalizeClosed();
    }

    if (restoreFocus && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }

    if (typeof onClose === 'function') {
      onClose({ trigger, menu });
    }
  }

  function toggle() {
    if (openState) {
      close({ restoreFocus: true });
    } else {
      open();
    }
  }

  function setPreset(presetKey) {
    currentPreset = resolvePreset(presetKey);
    menu.dataset.springPreset = currentPreset.id;
  }

  function onTriggerClick(event) {
    event.stopPropagation();
    toggle();
  }

  function onTriggerKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!openState) {
        open();
        if (event.key === 'ArrowUp') {
          const items = getMenuItems();
          if (items.length > 0) items[items.length - 1].focus({ preventScroll: true });
        }
      }
    }
  }

  function onMenuClick(event) {
    const item = event.target instanceof Element ? event.target.closest(itemSelector) : null;
    if (!item || !menu.contains(item)) return;
    const items = getMenuItems();
    const index = items.indexOf(item);
    const value = item.dataset.action || item.dataset.value || item.textContent.trim();

    if (typeof onSelect === 'function') {
      onSelect({ item, index, value });
    }
    close({ restoreFocus: true });
  }

  function onMenuKeyDown(event) {
    if (!openState) return;
    const items = getMenuItems();
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement);

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close({ restoreFocus: true });
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = currentIdx >= 0 ? (currentIdx + 1) % items.length : 0;
      items[next].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = currentIdx >= 0 ? (currentIdx - 1 + items.length) % items.length : items.length - 1;
      items[prev].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus();
    } else if (event.key === 'Tab') {
      close({ restoreFocus: false });
    }
  }

  function onDocumentPointerDown(event) {
    if (!openState) return;
    const target = event.target;
    if (target instanceof Node && (menu.contains(target) || trigger.contains(target))) {
      return;
    }
    close({ restoreFocus: false });
  }

  function onDocumentKeyDown(event) {
    if (openState && event.key === 'Escape') {
      event.preventDefault();
      close({ restoreFocus: true });
    }
  }

  // Initial closed state
  trigger.setAttribute('aria-expanded', 'false');
  menu.classList.remove('is-open');
  menu.hidden = true;
  menu.inert = true;
  menu.dataset.springPreset = currentPreset.id;

  trigger.addEventListener('click', onTriggerClick);
  trigger.addEventListener('keydown', onTriggerKeyDown);
  menu.addEventListener('click', onMenuClick);
  menu.addEventListener('keydown', onMenuKeyDown);
  document.addEventListener('pointerdown', onDocumentPointerDown);
  document.addEventListener('keydown', onDocumentKeyDown);

  return {
    open,
    close,
    toggle,
    isOpen() {
      return openState;
    },
    setPreset,
    destroy() {
      destroyed = true;
      cancelActiveAnimation();
      trigger.removeEventListener('click', onTriggerClick);
      trigger.removeEventListener('keydown', onTriggerKeyDown);
      menu.removeEventListener('click', onMenuClick);
      menu.removeEventListener('keydown', onMenuKeyDown);
      document.removeEventListener('pointerdown', onDocumentPointerDown);
      document.removeEventListener('keydown', onDocumentKeyDown);
    }
  };
}

/**
 * Archetype 3 — Dynamic Pill / Action Toast
 * Expands/collapses an anchored status pill (`aria-live="polite"`, `CLS = 0`)
 * using GPU compositor properties (`transform`, `clip-path`, `opacity`) ONLY.
 *
 * Accepts either `createDynamicPill({ element, preset, defaultDuration })`
 * or `createDynamicPill(element, { preset, defaultDuration, duration })`.
 */
export function createDynamicPill(configOrElement = {}, maybeOptions = {}) {
  const isEl = typeof Element !== 'undefined' && configOrElement instanceof Element;
  const element = isEl ? configOrElement : configOrElement.element;
  const options = isEl ? maybeOptions : configOrElement;

  let currentPreset = resolvePreset(options.preset || 'snappy');
  const defaultDuration = Number.isFinite(options.defaultDuration)
    ? options.defaultDuration
    : (Number.isFinite(options.duration) ? options.duration : 2800);

  if (!element) {
    return {
      show() {},
      hide() {},
      setPreset(nextKey) {
        currentPreset = resolvePreset(nextKey);
      },
      destroy() {}
    };
  }

  let hideTimer = 0;
  let pulseAnim = null;
  let destroyed = false;

  if (!element.getAttribute('role')) element.setAttribute('role', 'status');
  if (!element.getAttribute('aria-live')) element.setAttribute('aria-live', 'polite');
  element.setAttribute('aria-atomic', 'true');
  element.dataset.springPreset = currentPreset.id;

  function isInstantMode() {
    return currentPreset.id === 'reduced' || isReducedMotionPreferred();
  }

  function clearTimer() {
    if (hideTimer) {
      window.clearTimeout(hideTimer);
      hideTimer = 0;
    }
  }

  function show(message, { tone = 'neutral', duration = defaultDuration } = {}) {
    if (destroyed) return;
    clearTimer();

    const textSlot = element.querySelector('[data-pill-text]');
    if (textSlot) {
      textSlot.textContent = String(message ?? '');
    } else {
      element.textContent = String(message ?? '');
    }

    element.dataset.tone = tone;
    element.dataset.springPreset = currentPreset.id;

    const alreadyVisible = element.classList.contains('is-visible');
    element.classList.add('is-visible');

    if (alreadyVisible && !isInstantMode() && typeof element.animate === 'function') {
      if (pulseAnim) {
        try {
          pulseAnim.cancel();
        } catch {
          // Ignore cancel errors
        }
      }
      const scalePeak = currentPreset.id === 'fluid' ? 1.03 : 1.02;
      pulseAnim = element.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)' },
          { transform: `translate3d(0, -1px, 0) scale(${scalePeak})` },
          { transform: 'translate3d(0, 0, 0) scale(1)' }
        ],
        {
          duration: currentPreset.id === 'fluid' ? 240 : 180,
          easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)'
        }
      );
    }

    if (duration > 0) {
      hideTimer = window.setTimeout(() => {
        hide();
      }, duration);
    }
  }

  function hide() {
    if (destroyed) return;
    clearTimer();
    element.classList.remove('is-visible');
  }

  function setPreset(presetKey) {
    currentPreset = resolvePreset(presetKey);
    element.dataset.springPreset = currentPreset.id;
  }

  return {
    show,
    hide,
    setPreset,
    destroy() {
      destroyed = true;
      clearTimer();
      if (pulseAnim) {
        try {
          pulseAnim.cancel();
        } catch {
          // Ignore cancel errors
        }
        pulseAnim = null;
      }
      element.classList.remove('is-visible');
    }
  };
}

/**
 * Convenience aliases matching references/liquid-lens-motion.md declarative examples.
 */
export function initLiquidLensDock(container, options = {}) {
  if (!container) return createSlidingLens();
  const lensElement = options.lensElement || container.querySelector('[data-lens-thumb]');
  return createSlidingLens({
    container,
    lensElement,
    itemSelector: options.itemSelector || '[role="tab"], [data-lens-item], button',
    activeAttr: options.activeAttr || 'aria-selected',
    preset: options.preset || 'snappy',
    enableDrag: options.enableDrag !== false,
    maxStretchX: options.maxStretchX,
    minSquashY: options.minSquashY,
    onChange: options.onChange
  });
}

export function initMorphingGlassMenu(options = {}) {
  return createMorphingMenu(options);
}

export function initAllLiquidLens(root = document) {
  const cleanups = [];
  if (!root || typeof root.querySelectorAll !== 'function') return () => {};

  root.querySelectorAll('[data-liquid-lens]').forEach((container) => {
    const ctrl = initLiquidLensDock(container);
    cleanups.push(() => ctrl.destroy());
  });

  root.querySelectorAll('[data-morph-trigger]').forEach((trigger) => {
    const targetId = trigger.getAttribute('aria-controls');
    const menu = targetId
      ? root.getElementById?.(targetId) || document.getElementById(targetId)
      : trigger.parentElement?.querySelector('[data-morph-menu]');
    if (menu) {
      const ctrl = createMorphingMenu({ trigger, menu });
      cleanups.push(() => ctrl.destroy());
    }
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
