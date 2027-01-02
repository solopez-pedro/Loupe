/**
 * Loupe v1.1.0 — Liquid Lens Motion Engine (Zero Dependencies, 60 fps Compositor-Only ESM)
 *
 * Implements the three optical motion archetypes documented in references/liquid-lens-motion.md:
 *   1. Sliding Liquid Lens (spring-damper physics, velocity-bounded squash & stretch, drag + keyboard)
 *   2. Morphing Glass Menu (FLIP transform + clip-path + opacity, exact focus restoration)
 *   3. Dynamic Pill / Action Toast (CLS = 0, aria-live="polite", compositor-only expansion)
 *
 * Plus museum-grade Liquid Glass optical & interactive primitives:
 *   4. Superellipse / Rounded-Rect SDF Displacement Map + Responsive SVG Filter Sync
 *      (`buildRoundedRectLensMapDataUrl`, `syncSvgLensFilter`, `bindResponsiveLensFilter`)
 *   5. HIG Scroll-Minimize Controller (`attachScrollMinimize`)
 *   6. "Quiet at Rest, Glass on Touch" Scrubber (`attachGlassScrubber`)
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
    label: 'Snappy',
    stiffness: 420,
    damping: 32,
    mass: 1,
    maxStretch: 1.05,
    minSquash: 0.96,
    ior: 1.52
  }),
  fluid: Object.freeze({
    id: 'fluid',
    label: 'Fluid (Liquid)',
    stiffness: 260,
    damping: 24,
    mass: 1,
    maxStretch: 1.08,
    minSquash: 0.94,
    ior: 1.48
  }),
  reduced: Object.freeze({
    id: 'reduced',
    label: 'No Motion (Reduced)',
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

function safeRaf(fn) {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
  return setTimeout(() => fn(typeof performance !== 'undefined' ? performance.now() : Date.now()), 16);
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
  onChange,
  onPhysicsFrame
} = {}) {
  let currentPreset = resolvePreset(preset);
  let springParams = {
    stiffness: currentPreset.stiffness,
    damping: currentPreset.damping,
    mass: currentPreset.mass || 1
  };
  const boundedMaxStretchOverride = Number.isFinite(maxStretchX) ? clamp(maxStretchX, 1, 1.08) : null;
  const boundedMinSquashOverride = Number.isFinite(minSquashY) ? clamp(minSquashY, 0.94, 1) : null;

  if (!container || !lensElement) {
    return {
      selectIndex() {},
      setPreset(nextKey) {
        currentPreset = resolvePreset(nextKey);
        springParams = {
          stiffness: currentPreset.stiffness,
          damping: currentPreset.damping,
          mass: currentPreset.mass || 1
        };
      },
      setSpringParams(params = {}) {
        if (Number.isFinite(params.stiffness)) springParams.stiffness = clamp(params.stiffness, 120, 600);
        if (Number.isFinite(params.damping)) springParams.damping = clamp(params.damping, 14, 55);
        if (Number.isFinite(params.mass)) springParams.mass = clamp(params.mass, 0.5, 2.5);
      },
      getSpringParams() {
        return { ...springParams };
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
    if (typeof onPhysicsFrame === 'function') {
      onPhysicsFrame({ x: currentX, vx: 0, stretchX: 1, squashY: 1, active: false });
    }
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

    const { stiffness, damping, mass } = springParams;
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

    if (typeof onPhysicsFrame === 'function') {
      onPhysicsFrame({ x: currentX, vx, stretchX, squashY, active: true });
    }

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
    springParams = {
      stiffness: currentPreset.stiffness,
      damping: currentPreset.damping,
      mass: currentPreset.mass || 1
    };
    container.dataset.springPreset = currentPreset.id;
    lensElement.dataset.springPreset = currentPreset.id;
    if (isInstantMode()) {
      snapToTarget();
    }
  }

  function setSpringParams(params = {}) {
    if (Number.isFinite(params.stiffness)) {
      springParams.stiffness = clamp(params.stiffness, 120, 600);
    }
    if (Number.isFinite(params.damping)) {
      springParams.damping = clamp(params.damping, 14, 55);
    }
    if (Number.isFinite(params.mass)) {
      springParams.mass = clamp(params.mass, 0.5, 2.5);
    }
  }

  function getSpringParams() {
    return { ...springParams };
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
    setSpringParams,
    getSpringParams,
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
  let activeActionHandler = null;

  const actionSlot = element.querySelector('[data-pill-action]');
  function onActionClick(event) {
    event.stopPropagation();
    const fn = activeActionHandler;
    if (typeof fn === 'function') {
      fn();
    }
  }
  if (actionSlot) {
    actionSlot.addEventListener('click', onActionClick);
  }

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

  function show(message, { tone = 'neutral', duration = defaultDuration, actionLabel = '', onAction = null } = {}) {
    if (destroyed) return;
    clearTimer();

    const textSlot = element.querySelector('[data-pill-text]');
    if (textSlot) {
      textSlot.textContent = String(message ?? '');
    } else {
      element.textContent = String(message ?? '');
    }

    if (actionSlot) {
      if (actionLabel && typeof onAction === 'function') {
        activeActionHandler = onAction;
        actionSlot.textContent = String(actionLabel);
        actionSlot.hidden = false;
        actionSlot.disabled = false;
      } else {
        activeActionHandler = null;
        actionSlot.hidden = true;
        actionSlot.disabled = true;
      }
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
      activeActionHandler = null;
      if (actionSlot) {
        actionSlot.removeEventListener('click', onActionClick);
      }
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
 * Procedural radial biconvex lens displacement map (zero dependencies).
 * Center ~62% stays neutral (rgb 128,128 -> zero text distortion); outer 38% bevel
 * bends smoothly radially to simulate machined optical crown glass (IOR ~1.52).
 */
export function buildRadialLensMapDataUrl(size = 128) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const dim = clamp(Math.round(Number(size) || 128), 32, 256);
  const canvas = document.createElement('canvas');
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(dim, dim);
  const data = img.data;
  const half = (dim - 1) * 0.5;
  const innerZone = 0.62;

  for (let y = 0; y < dim; y++) {
    const ny = (y - half) / half;
    for (let x = 0; x < dim; x++) {
      const nx = (x - half) / half;
      const r = Math.hypot(nx, ny);
      let dx = 0;
      let dy = 0;

      if (r > innerZone && r <= 1) {
        const edgeT = clamp((r - innerZone) / (1 - innerZone), 0, 1);
        // Smooth cubic bevel slope concentrated along the rounded rim
        const mag = Math.sin(edgeT * Math.PI) * Math.pow(edgeT, 1.35);
        dx = (nx / r) * mag;
        dy = (ny / r) * mag;
      }

      const idx = (y * dim + x) * 4;
      data[idx] = clamp(Math.round(128 + dx * 124), 0, 255);
      data[idx + 1] = clamp(Math.round(128 + dy * 124), 0, 255);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

const ROUNDED_LENS_CACHE = new Map();
const ROUNDED_LENS_CACHE_LIMIT = 64;
const SVG_FILTER_SYNC_STATE = new WeakMap();

/**
 * Resolves aspect-ratio-accurate SDF dimensions, corner radius, bevel ratio,
 * optical scale hint, and canonical cache key for rounded-rect / pill / circle lenses.
 */
function resolveRoundedLensParams(options = {}) {
  const shape = options.shape === 'pill' || options.shape === 'circle' ? options.shape : 'rect';
  const hasWidth = options.width !== undefined && options.width !== null && Number.isFinite(Number(options.width));
  const hasHeight = options.height !== undefined && options.height !== null && Number.isFinite(Number(options.height));

  const rawW = Math.max(16, hasWidth ? Number(options.width) : 256);
  const rawH = Math.max(16, hasHeight ? Number(options.height) : 96);

  let effectiveRawW = rawW;
  let effectiveRawH = rawH;
  if (shape === 'circle') {
    const side = hasWidth && !hasHeight
      ? rawW
      : (hasHeight && !hasWidth ? rawH : Math.min(rawW, rawH));
    effectiveRawW = side;
    effectiveRawH = side;
  }

  const MAX_SIDE = 192;
  const longest = Math.max(effectiveRawW, effectiveRawH);
  const downscale = longest > MAX_SIDE ? MAX_SIDE / longest : 1;
  const w = clamp(Math.round(effectiveRawW * downscale), 16, MAX_SIDE);
  const h = clamp(Math.round(effectiveRawH * downscale), 16, MAX_SIDE);

  const maxRadius = Math.min(w, h) * 0.5;
  let r;
  if (shape === 'pill' || shape === 'circle') {
    r = maxRadius;
  } else {
    const rawR = Number.isFinite(Number(options.radius)) ? Math.max(0, Number(options.radius)) : 24;
    r = clamp(rawR * downscale, 0, maxRadius);
  }

  const bevel = clamp(
    Number.isFinite(Number(options.bevelRatio)) ? Number(options.bevelRatio) : 0.30,
    0.06,
    0.48
  );
  const strength = clamp(
    Number.isFinite(Number(options.strength)) ? Number(options.strength) : 1,
    0,
    2
  );
  const scaleHint = clamp(
    Math.round(Math.min(effectiveRawW, effectiveRawH) * bevel * 0.42 * Math.max(0.25, strength)),
    6,
    28
  );

  const rKey = Math.round(r);
  const bevelKey = bevel.toFixed(2);
  const strengthKey = strength.toFixed(2);
  const cacheKey = `${shape}:${w}:${h}:${rKey}:${bevelKey}:${strengthKey}`;

  return { shape, w, h, r, bevel, strength, scaleHint, cacheKey };
}

/**
 * Aspect-ratio-accurate Superellipse / Rounded-Rectangle SDF Displacement Map generator
 * (inspired by Animation Handbook `06-3d-advanced/liquid-glass` & Apple iOS 26/27 Liquid Glass).
 *
 * - Inner core (`dist > bevelPx`) stays strictly neutral `rgb(128, 128, 128)` so foreground
 *   typography has ZERO distortion.
 * - Outer bevel band (`0 <= dist <= bevelPx`) computes exact analytical SDF normal vectors
 *   with smooth cubic/Fresnel refraction, gentle 15% convex magnification pull, and a thin
 *   specular rim edge fold encoded into Red (X) and Green (Y) channels around 128.
 * - Results are cached in an internal Map keyed by `${shape}:${w}:${h}:${r}:${bevel}:${strength}`.
 */
export function buildRoundedRectLensMapDataUrl(options = {}) {
  const { w, h, r, bevel, strength, scaleHint, cacheKey } = resolveRoundedLensParams(options);

  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return { dataUrl: '', width: w, height: h, scaleHint };
  }

  const cached = ROUNDED_LENS_CACHE.get(cacheKey);
  if (cached) {
    return { ...cached, scaleHint };
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', width: w, height: h, scaleHint };
  }

  const img = ctx.createImageData(w, h);
  const data = img.data;

  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const innerHalfW = Math.max(0, halfW - r);
  const innerHalfH = Math.max(0, halfH - r);
  const bevelPx = Math.max(2, Math.min(halfW, halfH) * bevel);

  for (let y = 0; y < h; y++) {
    const cy = (y + 0.5) - halfH;
    const qy = Math.abs(cy) - innerHalfH;
    const oy = qy > 0 ? qy : 0;

    for (let x = 0; x < w; x++) {
      const cx = (x + 0.5) - halfW;
      const qx = Math.abs(cx) - innerHalfW;
      const ox = qx > 0 ? qx : 0;

      const outsideDist = Math.hypot(ox, oy);
      const insideDist = Math.min(Math.max(qx, qy), 0);
      // Exact signed distance to rounded-rect / pill / circle boundary (< 0 inside)
      const sd = outsideDist + insideDist - r;
      const dist = -sd;

      let dx = 0;
      let dy = 0;

      if (dist >= 0 && dist <= bevelPx && strength > 0) {
        // Exact outward unit normal (nx, ny)
        let nx = 0;
        let ny = 0;
        if (outsideDist > 1e-5) {
          nx = (cx >= 0 ? 1 : -1) * (ox / outsideDist);
          ny = (cy >= 0 ? 1 : -1) * (oy / outsideDist);
        } else if (qx > qy + 2) {
          nx = cx >= 0 ? 1 : -1;
        } else if (qy > qx + 2) {
          ny = cy >= 0 ? 1 : -1;
        } else {
          // Smooth corner-normal blend when bevelPx exceeds corner radius
          const blend = clamp(0.5 + (qx - qy) * 0.25, 0, 1);
          const gx = (cx >= 0 ? 1 : -1) * blend;
          const gy = (cy >= 0 ? 1 : -1) * (1 - blend);
          const glen = Math.hypot(gx, gy) || 1;
          nx = gx / glen;
          ny = gy / glen;
        }

        // Normalized bevel coordinate: 0 at inner flat core boundary -> 1 at outer edge
        const edgeT = clamp(1 - dist / bevelPx, 0, 1);
        const smoothCubic = edgeT * edgeT * (3 - 2 * edgeT);
        // Gentle 15% convex magnification pull + smooth Fresnel bevel curvature
        const magPull = 0.15 * smoothCubic;
        const fresnelSlope = 0.82 * Math.pow(edgeT, 1.85) * (1 - 0.22 * Math.pow(edgeT, 3));
        // Thin specular edge fold right at the outermost 18% of the glass bezel
        const rimT = edgeT > 0.82 ? clamp((edgeT - 0.82) / 0.18, 0, 1) : 0;
        const edgeFold = 0.28 * rimT * rimT * (3 - 2 * rimT);

        // Negative along outward normal pulls background inward (convex refraction)
        const mag = (-(magPull + fresnelSlope) + edgeFold) * strength;
        dx = nx * mag;
        dy = ny * mag;
      }

      const idx = (y * w + x) * 4;
      data[idx] = clamp(Math.round(128 + dx * 124), 0, 255);
      data[idx + 1] = clamp(Math.round(128 + dy * 124), 0, 255);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  let dataUrl = '';
  try {
    dataUrl = canvas.toDataURL('image/png');
  } catch {
    dataUrl = '';
  }

  const entry = { dataUrl, width: w, height: h, scaleHint };
  if (dataUrl) {
    if (ROUNDED_LENS_CACHE.size >= ROUNDED_LENS_CACHE_LIMIT) {
      const oldestKey = ROUNDED_LENS_CACHE.keys().next().value;
      if (oldestKey !== undefined) ROUNDED_LENS_CACHE.delete(oldestKey);
    }
    ROUNDED_LENS_CACHE.set(cacheKey, entry);
  }
  return { ...entry };
}

/**
 * Synchronizes an SVG `<filter>` element's `<feImage>` `href` and `<feDisplacementMap>` `scale`
 * ONLY when dimensions, shape, bevel, strength, or scale actually change.
 */
export function syncSvgLensFilter(
  filterEl,
  {
    width = 256,
    height = 96,
    radius = 24,
    bevelRatio = 0.30,
    strength = 1,
    scale,
    shape = 'rect'
  } = {}
) {
  if (!filterEl || typeof filterEl.querySelector !== 'function') {
    return { updated: false, dataUrl: '', width: 0, height: 0, scale: 0 };
  }

  const params = resolveRoundedLensParams({ width, height, radius, bevelRatio, strength, shape });
  const prev = SVG_FILTER_SYNC_STATE.get(filterEl);
  const feImage = filterEl.querySelector('feImage');
  const feDisp = filterEl.querySelector('feDisplacementMap');

  let mapData;
  let updated = false;
  const currentHref = feImage ? feImage.getAttribute('href') : '';
  const mapChanged = !prev || prev.cacheKey !== params.cacheKey || (feImage && !currentHref);

  if (mapChanged) {
    mapData = buildRoundedRectLensMapDataUrl({
      width,
      height,
      radius,
      bevelRatio,
      strength,
      shape
    });
    if (feImage && mapData.dataUrl && currentHref !== mapData.dataUrl) {
      feImage.setAttribute('href', mapData.dataUrl);
      updated = true;
    }
  } else {
    mapData = {
      dataUrl: prev.dataUrl,
      width: prev.width,
      height: prev.height,
      scaleHint: params.scaleHint
    };
  }

  const resolvedScale = Number.isFinite(Number(scale))
    ? Math.max(0, Number(scale))
    : mapData.scaleHint;
  const normalizedScale = Number(resolvedScale.toFixed(2));

  if (feDisp && (!prev || prev.scale !== normalizedScale)) {
    feDisp.setAttribute('scale', String(normalizedScale));
    updated = true;
  }

  SVG_FILTER_SYNC_STATE.set(filterEl, {
    cacheKey: params.cacheKey,
    dataUrl: mapData.dataUrl,
    width: mapData.width,
    height: mapData.height,
    scale: normalizedScale
  });

  return {
    updated,
    dataUrl: mapData.dataUrl,
    width: mapData.width,
    height: mapData.height,
    scale: normalizedScale
  };
}

/**
 * Binds an element's responsive dimensions (via debounced `ResizeObserver`) to an SVG `<filter>`
 * displacement map, regenerating only when geometry or scale changes.
 * Returns `{ update, setScale, destroy }`.
 */
export function bindResponsiveLensFilter(targetEl, filterEl, options = {}) {
  if (!targetEl || !filterEl) {
    return {
      update() {
        return { updated: false, dataUrl: '', width: 0, height: 0, scale: 0 };
      },
      setScale() {},
      destroy() {}
    };
  }

  let currentOptions = { ...options };
  let explicitScale = Number.isFinite(Number(options.scale)) ? Math.max(0, Number(options.scale)) : undefined;
  const debounceMs = clamp(
    Number.isFinite(Number(options.debounceMs)) ? Number(options.debounceMs) : 90,
    16,
    500
  );
  let debounceTimer = 0;
  let lastDims = null;
  let destroyed = false;

  function resolveTargetRadius(rect, shape) {
    if (Number.isFinite(Number(currentOptions.radius))) {
      return Math.max(0, Number(currentOptions.radius));
    }
    if (shape === 'pill' || shape === 'circle') {
      return Math.min(rect.width, rect.height) * 0.5;
    }
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      const parsed = parseFloat(window.getComputedStyle(targetEl).borderTopLeftRadius);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
    return 24;
  }

  function update(overrides = {}) {
    if (destroyed) return { updated: false, dataUrl: '', width: 0, height: 0, scale: 0 };
    if (overrides && typeof overrides === 'object') {
      currentOptions = { ...currentOptions, ...overrides };
      if (overrides.scale !== undefined) {
        explicitScale = Number.isFinite(Number(overrides.scale))
          ? Math.max(0, Number(overrides.scale))
          : undefined;
      }
    }

    const rect = typeof targetEl.getBoundingClientRect === 'function'
      ? targetEl.getBoundingClientRect()
      : { width: Number(currentOptions.width) || 256, height: Number(currentOptions.height) || 96 };

    if (!rect || rect.width < 2 || rect.height < 2) {
      return { updated: false, dataUrl: '', width: 0, height: 0, scale: explicitScale ?? 0 };
    }

    // Quantize to 2px increments to avoid sub-pixel resize thrashing
    const width = Math.max(16, Math.round(rect.width / 2) * 2);
    const height = Math.max(16, Math.round(rect.height / 2) * 2);
    const shape = currentOptions.shape || 'rect';
    const radius = resolveTargetRadius({ width, height }, shape);
    lastDims = { width, height, radius, shape };

    const result = syncSvgLensFilter(filterEl, {
      width,
      height,
      radius,
      bevelRatio: currentOptions.bevelRatio,
      strength: currentOptions.strength,
      scale: explicitScale,
      shape
    });

    if (result.updated && typeof currentOptions.onUpdate === 'function') {
      currentOptions.onUpdate(result);
    }
    return result;
  }

  function setScale(nextScale) {
    if (destroyed) return;
    explicitScale = Number.isFinite(Number(nextScale)) ? Math.max(0, Number(nextScale)) : undefined;
    if (lastDims) {
      syncSvgLensFilter(filterEl, {
        width: lastDims.width,
        height: lastDims.height,
        radius: lastDims.radius,
        bevelRatio: currentOptions.bevelRatio,
        strength: currentOptions.strength,
        scale: explicitScale,
        shape: lastDims.shape
      });
    } else {
      const res = update();
      if (!res.updated && explicitScale !== undefined) {
        const feDisp = filterEl.querySelector && filterEl.querySelector('feDisplacementMap');
        if (feDisp) feDisp.setAttribute('scale', String(Number(explicitScale.toFixed(2))));
      }
    }
  }

  function scheduleResizeUpdate() {
    if (destroyed) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = 0;
      update();
    }, debounceMs);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(scheduleResizeUpdate);
    resizeObserver.observe(targetEl);
  }

  // Immediate initial sync if target is already laid out
  update();

  return {
    update,
    setScale,
    destroy() {
      destroyed = true;
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = 0;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
    }
  };
}

/**
 * Pure deterministic spring step-response sampler (0 -> 1) for live SVG impulse telemetry.
 */
export function computeSpringCurvePoints({
  stiffness = 420,
  damping = 32,
  mass = 1,
  durationSec = 0.85,
  samples = 72
} = {}) {
  const safeMass = Math.max(0.2, Number(mass) || 1);
  const safeK = Math.max(0, Number(stiffness) || 0);
  const safeC = Math.max(0, Number(damping) || 0);
  const count = clamp(Math.round(Number(samples) || 72), 12, 240);
  const totalSec = clamp(Number(durationSec) || 0.85, 0.2, 2.5);

  if (safeK === 0) {
    const points = Array.from({ length: count + 1 }, (_, i) => ({
      t: Number(((i / count) * totalSec).toFixed(4)),
      y: 1
    }));
    return { points, settleMs: 0, overshootPct: 0, dampingRatio: 1 };
  }

  const dt = 1 / 240;
  const totalSteps = Math.ceil(totalSec / dt);
  const sampleEvery = Math.max(1, Math.floor(totalSteps / count));
  const points = [{ t: 0, y: 0 }];

  let pos = 0;
  let vel = 0;
  let maxPos = 0;
  let settleMs = Math.round(totalSec * 1000);
  let settledFrames = 0;
  let foundSettle = false;

  for (let step = 1; step <= totalSteps; step++) {
    const accel = (safeK * (1 - pos) - safeC * vel) / safeMass;
    vel += accel * dt;
    pos += vel * dt;

    if (pos > maxPos) maxPos = pos;

    if (!foundSettle) {
      if (Math.abs(1 - pos) < 0.008 && Math.abs(vel) < 0.05) {
        settledFrames += 1;
        if (settledFrames >= 6) {
          settleMs = Math.round(step * dt * 1000);
          foundSettle = true;
        }
      } else {
        settledFrames = 0;
      }
    }

    if (step % sampleEvery === 0 || step === totalSteps) {
      points.push({
        t: Number((step * dt).toFixed(4)),
        y: Number(pos.toFixed(4))
      });
    }
  }

  const overshootPct = Number(Math.max(0, (maxPos - 1) * 100).toFixed(1));
  const dampingRatio = Number((safeC / (2 * Math.sqrt(safeK * safeMass))).toFixed(2));
  return { points, settleMs, overshootPct, dampingRatio };
}

/**
 * Lightweight rAF-throttled pointer specular sheen tracker (zero layout reads per move).
 * Updates `--specular-x` and `--specular-y` CSS custom properties while honoring top-left bias.
 */
export function attachSpecularTilt(element, { maxShift = 18 } = {}) {
  if (!element || typeof window === 'undefined') {
    return { destroy() {} };
  }

  const finePointer = typeof window.matchMedia === 'function'
    ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
    : true;

  let cachedRect = null;
  let rafId = 0;
  let pendingX = 24;
  let pendingY = 18;
  let destroyed = false;

  function flushVars() {
    rafId = 0;
    if (destroyed) return;
    element.style.setProperty('--specular-x', `${pendingX.toFixed(1)}%`);
    element.style.setProperty('--specular-y', `${pendingY.toFixed(1)}%`);
  }

  function scheduleVars(xPct, yPct) {
    pendingX = xPct;
    pendingY = yPct;
    if (!rafId) {
      rafId = requestAnimationFrame(flushVars);
    }
  }

  function onPointerEnter() {
    if (destroyed || isReducedMotionPreferred()) return;
    cachedRect = element.getBoundingClientRect();
  }

  function onPointerMove(event) {
    if (destroyed || isReducedMotionPreferred()) return;
    if (!cachedRect || cachedRect.width <= 0 || cachedRect.height <= 0) {
      cachedRect = element.getBoundingClientRect();
    }
    const nx = clamp((event.clientX - cachedRect.left) / Math.max(1, cachedRect.width), 0, 1);
    const ny = clamp((event.clientY - cachedRect.top) / Math.max(1, cachedRect.height), 0, 1);
    // Keep specular bias anchored toward top-left light source
    const xPct = 22 + (nx - 0.5) * maxShift * 2;
    const yPct = 18 + (ny - 0.5) * maxShift * 1.4;
    scheduleVars(clamp(xPct, 6, 78), clamp(yPct, 6, 62));
  }

  function onPointerLeave() {
    cachedRect = null;
    scheduleVars(22, 18);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      cachedRect = null;
    });
    resizeObserver.observe(element);
  }

  if (finePointer) {
    element.addEventListener('pointerenter', onPointerEnter, { passive: true });
    element.addEventListener('pointermove', onPointerMove, { passive: true });
    element.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  scheduleVars(22, 18);

  return {
    destroy() {
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (finePointer) {
        element.removeEventListener('pointerenter', onPointerEnter);
        element.removeEventListener('pointermove', onPointerMove);
        element.removeEventListener('pointerleave', onPointerLeave);
      }
      if (resizeObserver) resizeObserver.disconnect();
    }
  };
}

/**
 * Interactive Draggable & Keyboard-Steerable Physical Optical Loupe Puck.
 * 1:1 Pointer Events + velocity-bounded squash & stretch (<= 1.08 / >= 0.94) + spring settle.
 */
export function createOpticalLoupe({
  stage,
  puck,
  preset = 'snappy',
  onMove
} = {}) {
  let currentPreset = resolvePreset(preset);
  let springParams = {
    stiffness: currentPreset.stiffness,
    damping: currentPreset.damping,
    mass: currentPreset.mass || 1
  };

  if (!stage || !puck) {
    return {
      center() {},
      setPosition() {},
      setPreset(k) { currentPreset = resolvePreset(k); },
      setSpringParams() {},
      syncBounds() {},
      destroy() {}
    };
  }

  let maxX = 0;
  let maxY = 0;
  let puckW = 148;
  let puckH = 148;
  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let vx = 0;
  let vy = 0;

  let rafId = 0;
  let lastFrameTime = 0;
  let destroyed = false;

  let pointerId = null;
  let isDragging = false;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let lastClientX = 0;
  let lastClientY = 0;
  let lastMoveTime = 0;
  let stageRectCache = null;

  function isInstantMode() {
    return currentPreset.id === 'reduced' || isReducedMotionPreferred();
  }

  function getBoundsStretch() {
    if (isInstantMode()) return { maxStretch: 1, minSquash: 1 };
    return {
      maxStretch: clamp(currentPreset.maxStretch || 1.05, 1, 1.08),
      minSquash: clamp(currentPreset.minSquash || 0.96, 0.94, 1)
    };
  }

  function cancelAnim() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameTime = 0;
  }

  function applyTransform(x, y, sx = 1, sy = 1) {
    const { maxStretch, minSquash } = getBoundsStretch();
    const safeSx = clamp(sx, minSquash, maxStretch);
    const safeSy = clamp(sy, minSquash, maxStretch);
    puck.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${safeSx.toFixed(4)}, ${safeSy.toFixed(4)})`;

    const normX = maxX > 0 ? x / maxX : 0.5;
    const normY = maxY > 0 ? y / maxY : 0.5;
    puck.style.setProperty('--specular-x', `${(18 + normX * 26).toFixed(1)}%`);
    puck.style.setProperty('--specular-y', `${(14 + normY * 22).toFixed(1)}%`);

    if (typeof onMove === 'function') {
      onMove({
        x: Math.round(x),
        y: Math.round(y),
        normX,
        normY,
        velocity: Math.round(Math.hypot(vx, vy)),
        stretch: Math.max(safeSx, safeSy)
      });
    }
  }

  function snapToTarget() {
    cancelAnim();
    currentX = clamp(targetX, 0, maxX);
    currentY = clamp(targetY, 0, maxY);
    vx = 0;
    vy = 0;
    applyTransform(currentX, currentY, 1, 1);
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

    const { stiffness, damping, mass } = springParams;
    const invMass = 1 / (mass || 1);
    const ax = (stiffness * (targetX - currentX) - damping * vx) * invMass;
    const ay = (stiffness * (targetY - currentY) - damping * vy) * invMass;

    vx += ax * dt;
    vy += ay * dt;
    currentX = clamp(currentX + vx * dt, 0, maxX);
    currentY = clamp(currentY + vy * dt, 0, maxY);

    const { maxStretch, minSquash } = getBoundsStretch();
    const speedX = clamp(Math.abs(vx) / 1100, 0, 1);
    const speedY = clamp(Math.abs(vy) / 1100, 0, 1);
    const sx = 1 + (maxStretch - 1) * speedX - (1 - minSquash) * speedY * 0.6;
    const sy = 1 + (maxStretch - 1) * speedY - (1 - minSquash) * speedX * 0.6;
    applyTransform(currentX, currentY, sx, sy);

    const settled =
      Math.abs(targetX - currentX) < SETTLE_POS_EPS &&
      Math.abs(targetY - currentY) < SETTLE_POS_EPS &&
      Math.abs(vx) < SETTLE_VEL_EPS &&
      Math.abs(vy) < SETTLE_VEL_EPS;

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
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(stepSpring);
    }
  }

  function syncBounds({ recenter = false } = {}) {
    if (destroyed) return;
    const sRect = stage.getBoundingClientRect();
    const pRect = puck.getBoundingClientRect();
    if (sRect.width <= 0 || sRect.height <= 0) return;
    puckW = Math.max(44, pRect.width || 148);
    puckH = Math.max(44, pRect.height || 148);
    maxX = Math.max(0, sRect.width - puckW);
    maxY = Math.max(0, sRect.height - puckH);
    if (recenter) {
      targetX = maxX * 0.5;
      targetY = maxY * 0.5;
      snapToTarget();
    } else {
      targetX = clamp(targetX, 0, maxX);
      targetY = clamp(targetY, 0, maxY);
      currentX = clamp(currentX, 0, maxX);
      currentY = clamp(currentY, 0, maxY);
      if (!rafId && !isDragging) applyTransform(currentX, currentY, 1, 1);
    }
  }

  function setPosition(x, y, { animate = true } = {}) {
    targetX = clamp(Number(x) || 0, 0, maxX);
    targetY = clamp(Number(y) || 0, 0, maxY);
    if (!animate || isInstantMode()) {
      snapToTarget();
    } else {
      startSpring();
    }
  }

  function center({ animate = true } = {}) {
    syncBounds();
    setPosition(maxX * 0.5, maxY * 0.5, { animate });
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    syncBounds();
    stageRectCache = stage.getBoundingClientRect();
    const pRect = puck.getBoundingClientRect();

    pointerId = event.pointerId;
    isDragging = true;
    cancelAnim();
    grabOffsetX = event.clientX - pRect.left;
    grabOffsetY = event.clientY - pRect.top;
    lastClientX = event.clientX;
    lastClientY = event.clientY;
    lastMoveTime = performance.now();
    vx = 0;
    vy = 0;

    puck.classList.add('is-dragging');
    if (typeof puck.setPointerCapture === 'function') {
      try {
        puck.setPointerCapture(pointerId);
      } catch {
        // Ignore synthetic capture failures
      }
    }
  }

  function onPointerMove(event) {
    if (!isDragging || event.pointerId !== pointerId || !stageRectCache) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - lastMoveTime) / 1000);
    vx = clamp((event.clientX - lastClientX) / dt, -1400, 1400);
    vy = clamp((event.clientY - lastClientY) / dt, -1400, 1400);
    lastClientX = event.clientX;
    lastClientY = event.clientY;
    lastMoveTime = now;

    currentX = clamp(event.clientX - stageRectCache.left - grabOffsetX, 0, maxX);
    currentY = clamp(event.clientY - stageRectCache.top - grabOffsetY, 0, maxY);
    targetX = currentX;
    targetY = currentY;

    if (isInstantMode()) {
      applyTransform(currentX, currentY, 1, 1);
    } else {
      const { maxStretch, minSquash } = getBoundsStretch();
      const speedX = clamp(Math.abs(vx) / 1100, 0, 1);
      const speedY = clamp(Math.abs(vy) / 1100, 0, 1);
      const sx = 1 + (maxStretch - 1) * speedX - (1 - minSquash) * speedY * 0.5;
      const sy = 1 + (maxStretch - 1) * speedY - (1 - minSquash) * speedX * 0.5;
      applyTransform(currentX, currentY, sx, sy);
    }
  }

  function finishDrag(event) {
    if (!isDragging || (event && event.pointerId !== undefined && event.pointerId !== pointerId)) return;
    isDragging = false;
    puck.classList.remove('is-dragging');
    if (pointerId !== null && typeof puck.releasePointerCapture === 'function') {
      try {
        if (puck.hasPointerCapture && puck.hasPointerCapture(pointerId)) {
          puck.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
    pointerId = null;
    stageRectCache = null;
    // Project slight inertial glide within bounds
    targetX = clamp(currentX + vx * 0.05, 0, maxX);
    targetY = clamp(currentY + vy * 0.05, 0, maxY);
    vx *= 0.35;
    vy *= 0.35;
    startSpring();
  }

  function onKeyDown(event) {
    const step = event.shiftKey ? 28 : 14;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition(targetX + step, targetY, { animate: true });
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition(targetX - step, targetY, { animate: true });
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setPosition(targetX, targetY + step, { animate: true });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setPosition(targetX, targetY - step, { animate: true });
    } else if (event.key === 'Home') {
      event.preventDefault();
      center({ animate: true });
    }
  }

  puck.addEventListener('pointerdown', onPointerDown);
  puck.addEventListener('pointermove', onPointerMove);
  puck.addEventListener('pointerup', finishDrag);
  puck.addEventListener('pointercancel', finishDrag);
  puck.addEventListener('keydown', onKeyDown);

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => syncBounds());
    resizeObserver.observe(stage);
  }
  const unsubReduced = subscribeReducedMotion(() => {
    if (isInstantMode()) snapToTarget();
  });

  syncBounds({ recenter: true });

  return {
    center,
    setPosition,
    syncBounds,
    setPreset(nextKey) {
      currentPreset = resolvePreset(nextKey);
      springParams = {
        stiffness: currentPreset.stiffness,
        damping: currentPreset.damping,
        mass: currentPreset.mass || 1
      };
      if (isInstantMode()) snapToTarget();
    },
    setSpringParams(params = {}) {
      if (Number.isFinite(params.stiffness)) springParams.stiffness = clamp(params.stiffness, 120, 600);
      if (Number.isFinite(params.damping)) springParams.damping = clamp(params.damping, 14, 55);
      if (Number.isFinite(params.mass)) springParams.mass = clamp(params.mass, 0.5, 2.5);
    },
    destroy() {
      destroyed = true;
      cancelAnim();
      puck.removeEventListener('pointerdown', onPointerDown);
      puck.removeEventListener('pointermove', onPointerMove);
      puck.removeEventListener('pointerup', finishDrag);
      puck.removeEventListener('pointercancel', finishDrag);
      puck.removeEventListener('keydown', onKeyDown);
      if (resizeObserver) resizeObserver.disconnect();
      unsubReduced();
    }
  };
}

/**
 * HIG Scroll-Minimize Controller (`tabBarMinimizeBehavior(.onScrollDown)`) — Compositor-Only.
 *
 * Uses a passive `scroll` listener batched into a single `requestAnimationFrame` (zero layout
 * thrashing: all scroll reads happen before any DOM writes):
 *   - Scrolling down past `thresholdPx` sets `bar.dataset.minimized = 'true'` and
 *     `accessory?.setAttribute('data-placement', 'inline')`.
 *   - Scrolling up by `deltaPx` or reaching `scrollTop <= 16` restores `bar.dataset.minimized = 'false'`
 *     and `accessory?.setAttribute('data-placement', 'expanded')`.
 *   - Synchronizes `backToTop` visibility + `--scroll-ratio` (`0..1`) for emerging glass orbs.
 *   - Respects `prefers-reduced-motion: reduce` and returns `{ refresh, expand, minimize, destroy }`.
 */
export function attachScrollMinimize({
  scroller,
  bar = null,
  accessory = null,
  backToTop = null,
  thresholdPx = 42,
  deltaPx = 10,
  onStateChange = null
} = {}) {
  if (!scroller || (!bar && !backToTop && !accessory)) {
    return {
      refresh() {},
      expand() {},
      minimize() {},
      destroy() {}
    };
  }

  const safeThreshold = Math.max(16, Number.isFinite(Number(thresholdPx)) ? Number(thresholdPx) : 42);
  const safeDelta = Math.max(2, Number.isFinite(Number(deltaPx)) ? Number(deltaPx) : 10);
  const isGlobalScroller =
    (typeof window !== 'undefined' && scroller === window) ||
    (typeof document !== 'undefined' && scroller === document);
  const scrollEventTarget =
    typeof document !== 'undefined' && scroller === document && typeof window !== 'undefined'
      ? window
      : scroller;

  let minimized = false;
  let lastScrollTop = 0;
  let lastRatio = -1;
  let lastBackToTopVisible = null;
  let anchorScrollTop = 0;
  let direction = 'none';
  let rafId = 0;
  let destroyed = false;

  function readScrollMetrics() {
    let rawTop = 0;
    let scrollHeight = 0;
    let clientHeight = 0;

    if (isGlobalScroller) {
      const docEl = typeof document !== 'undefined'
        ? (document.scrollingElement || document.documentElement)
        : null;
      rawTop = (typeof window !== 'undefined' && Number.isFinite(window.scrollY))
        ? window.scrollY
        : (docEl ? docEl.scrollTop || 0 : 0);
      scrollHeight = docEl ? docEl.scrollHeight || 0 : 0;
      clientHeight = (typeof window !== 'undefined' && window.innerHeight)
        ? window.innerHeight
        : (docEl ? docEl.clientHeight || 0 : 0);
    } else {
      rawTop = Number(scroller.scrollTop) || 0;
      scrollHeight = Number(scroller.scrollHeight) || 0;
      clientHeight = Number(scroller.clientHeight) || 0;
    }

    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    // Clamp rubber-band overscroll (iOS/macOS) to [0, maxScroll] when scrollable
    const scrollTop = maxScroll > 0 ? clamp(rawTop, 0, maxScroll) : Math.max(0, rawTop);
    const ratio = maxScroll > 0 ? clamp(scrollTop / maxScroll, 0, 1) : 0;
    return { scrollTop, maxScroll, ratio };
  }

  function applyBarState(nextMinimized, { force = false, silent = false, scrollTop = lastScrollTop, ratio = Math.max(0, lastRatio) } = {}) {
    const changed = force || nextMinimized !== minimized;
    minimized = Boolean(nextMinimized);

    if (bar && changed) {
      bar.dataset.minimized = minimized ? 'true' : 'false';
      bar.classList.toggle('is-minimized', minimized);
      bar.dataset.reducedMotion = isReducedMotionPreferred() ? 'true' : 'false';
    }

    if (accessory && changed) {
      accessory.setAttribute('data-placement', minimized ? 'inline' : 'expanded');
    }

    if (!silent && changed && typeof onStateChange === 'function') {
      onStateChange({
        minimized,
        scrollTop,
        scrollRatio: ratio,
        backToTopVisible: Boolean(lastBackToTopVisible)
      });
    }
  }

  function applyScrollChrome(scrollTop, ratio) {
    const ratioChanged = Math.abs(ratio - lastRatio) >= 0.0005;
    if (ratioChanged) {
      lastRatio = ratio;
      const ratioStr = ratio.toFixed(4);
      if (bar) bar.style.setProperty('--scroll-ratio', ratioStr);
      if (backToTop) backToTop.style.setProperty('--scroll-ratio', ratioStr);
    }

    if (backToTop) {
      const visible = scrollTop > safeThreshold;
      if (visible !== lastBackToTopVisible) {
        lastBackToTopVisible = visible;
        backToTop.dataset.visible = visible ? 'true' : 'false';
        backToTop.classList.toggle('is-visible', visible);
        backToTop.setAttribute('aria-hidden', visible ? 'false' : 'true');
        backToTop.tabIndex = visible ? 0 : -1;
      }
    }
  }

  function processScrollFrame() {
    rafId = 0;
    if (destroyed) return;

    // 1. Batched read phase
    const { scrollTop, maxScroll, ratio } = readScrollMetrics();

    // 2. Compute next state with direction hysteresis
    let nextMinimized = minimized;
    if (scrollTop <= 16 || maxScroll <= 0) {
      nextMinimized = false;
      direction = 'none';
      anchorScrollTop = scrollTop;
    } else {
      const diff = scrollTop - lastScrollTop;
      if (diff > 0.5) {
        if (direction !== 'down') {
          direction = 'down';
          anchorScrollTop = lastScrollTop;
        }
        if (!minimized && scrollTop > safeThreshold && (scrollTop - anchorScrollTop) >= safeDelta) {
          nextMinimized = true;
        }
      } else if (diff < -0.5) {
        if (direction !== 'up') {
          direction = 'up';
          anchorScrollTop = lastScrollTop;
        }
        if (minimized && (anchorScrollTop - scrollTop) >= safeDelta) {
          nextMinimized = false;
        }
      }
    }

    lastScrollTop = scrollTop;

    // 3. Batched write phase (compositor-safe attributes & CSS vars only)
    applyScrollChrome(scrollTop, ratio);
    applyBarState(nextMinimized, { scrollTop, ratio });
  }

  function onScroll() {
    if (destroyed || rafId) return;
    rafId = safeRaf(processScrollFrame);
  }

  function onBackToTopClick(event) {
    if (destroyed || (event && event.defaultPrevented)) return;
    const behavior = isReducedMotionPreferred() ? 'auto' : 'smooth';
    if (isGlobalScroller && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior });
    } else if (typeof scroller.scrollTo === 'function') {
      scroller.scrollTo({ top: 0, behavior });
    } else {
      scroller.scrollTop = 0;
    }
    expand();
  }

  function refresh() {
    if (destroyed) return;
    if (rafId) {
      safeCancelRaf(rafId);
      rafId = 0;
    }
    const { scrollTop, maxScroll, ratio } = readScrollMetrics();
    lastScrollTop = scrollTop;
    anchorScrollTop = scrollTop;
    direction = 'none';
    if (bar) {
      bar.dataset.reducedMotion = isReducedMotionPreferred() ? 'true' : 'false';
    }
    applyScrollChrome(scrollTop, ratio);
    if (scrollTop <= 16 || maxScroll <= 0) {
      applyBarState(false, { scrollTop, ratio });
    }
  }

  function expand() {
    if (destroyed) return;
    const { scrollTop, ratio } = readScrollMetrics();
    lastScrollTop = scrollTop;
    anchorScrollTop = scrollTop;
    direction = 'none';
    applyScrollChrome(scrollTop, ratio);
    applyBarState(false, { scrollTop, ratio });
  }

  function minimize() {
    if (destroyed) return;
    const { scrollTop, ratio } = readScrollMetrics();
    lastScrollTop = scrollTop;
    anchorScrollTop = scrollTop;
    direction = 'none';
    applyScrollChrome(scrollTop, ratio);
    applyBarState(true, { scrollTop, ratio });
  }

  // Initialize state synchronously without emitting spurious change event
  const initial = readScrollMetrics();
  lastScrollTop = initial.scrollTop;
  anchorScrollTop = initial.scrollTop;
  applyScrollChrome(initial.scrollTop, initial.ratio);
  applyBarState(false, { force: true, silent: true, scrollTop: initial.scrollTop, ratio: initial.ratio });

  if (scrollEventTarget && typeof scrollEventTarget.addEventListener === 'function') {
    scrollEventTarget.addEventListener('scroll', onScroll, { passive: true });
  }
  if (backToTop && typeof backToTop.addEventListener === 'function') {
    backToTop.addEventListener('click', onBackToTopClick);
  }
  const unsubReduced = subscribeReducedMotion(() => {
    if (!destroyed && bar) {
      bar.dataset.reducedMotion = isReducedMotionPreferred() ? 'true' : 'false';
    }
  });

  return {
    refresh,
    expand,
    minimize,
    destroy() {
      destroyed = true;
      if (rafId) {
        safeCancelRaf(rafId);
        rafId = 0;
      }
      if (scrollEventTarget && typeof scrollEventTarget.removeEventListener === 'function') {
        scrollEventTarget.removeEventListener('scroll', onScroll);
      }
      if (backToTop && typeof backToTop.removeEventListener === 'function') {
        backToTop.removeEventListener('click', onBackToTopClick);
      }
      unsubReduced();
    }
  };
}

/**
 * Apple HIG "Quiet at Rest, Glass on Touch" Interactive Scrubber Primitive.
 *
 * - 1:1 Pointer Events (`pointerdown`/`pointermove`/`pointerup`/`pointercancel` with `setPointerCapture`)
 * - Keyboard accessible (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`/`PageUp`/`PageDown`)
 *   on `input` or on `track` (configured with `role="slider"`)
 * - Updates `fill` strictly via `transform: scaleX(v)` (ZERO `width` animation or per-move layout reads)
 * - Toggles `knob.dataset.active = 'true'` during drag for tactile glass expansion (`scale(1.28)`),
 *   collapsing cleanly to `scale(1)` under `prefers-reduced-motion: reduce`
 * - Returns `{ setValue, getValue, destroy }`
 */
export function attachGlassScrubber({
  track,
  fill = null,
  knob = null,
  input = null,
  value = 0.35,
  step = 0.02,
  largeStep = 0.1,
  onSeek = null,
  onCommit = null
} = {}) {
  let currentValue = clamp(Number.isFinite(Number(value)) ? Number(value) : 0.35, 0, 1);

  if (!track) {
    return {
      setValue(nextVal) {
        currentValue = clamp(Number.isFinite(Number(nextVal)) ? Number(nextVal) : currentValue, 0, 1);
      },
      getValue() {
        return currentValue;
      },
      destroy() {}
    };
  }

  const safeStep = clamp(Number.isFinite(Number(step)) ? Number(step) : 0.02, 0.001, 0.25);
  const safeLargeStep = clamp(Number.isFinite(Number(largeStep)) ? Number(largeStep) : 0.1, safeStep, 0.5);

  let trackWidth = 0;
  let cachedRect = null;
  let dragging = false;
  let activePointerId = null;
  let isActive = false;
  let keyboardPulseTimer = 0;
  let destroyed = false;

  function getInputRange() {
    if (!input) return { min: 0, max: 1 };
    const min = input.min !== '' && Number.isFinite(Number(input.min)) ? Number(input.min) : 0;
    const max = input.max !== '' && Number.isFinite(Number(input.max)) ? Number(input.max) : 1;
    return max > min ? { min, max } : { min: 0, max: 1 };
  }

  function readTrackWidth() {
    if (typeof track.getBoundingClientRect !== 'function') return;
    const rect = track.getBoundingClientRect();
    if (rect && rect.width > 0) {
      trackWidth = rect.width;
    }
  }

  function renderVisuals({ syncInput = true } = {}) {
    const valStr = currentValue.toFixed(4);
    const pctStr = `${(currentValue * 100).toFixed(2)}%`;
    const activeStr = isActive ? 'true' : 'false';
    const scale = isActive && !isReducedMotionPreferred() ? 1.28 : 1;
    const xPx = trackWidth > 0 ? currentValue * trackWidth : 0;

    track.dataset.active = activeStr;
    track.classList.toggle('is-active', isActive);
    track.style.setProperty('--scrubber-value', valStr);
    track.style.setProperty('--scrubber-pct', pctStr);
    track.style.setProperty('--scrubber-x', `${xPx.toFixed(2)}px`);

    if (!input || track.getAttribute('role') === 'slider') {
      track.setAttribute('aria-valuenow', String(Math.round(currentValue * 100)));
    }

    if (fill) {
      fill.style.transformOrigin = '0 50%';
      fill.style.transform = `scaleX(${valStr})`;
    }

    if (knob) {
      knob.dataset.active = activeStr;
      knob.classList.toggle('is-active', isActive);
      knob.style.setProperty('--scrubber-value', valStr);
      knob.style.setProperty('--scrubber-pct', pctStr);
      knob.style.setProperty('--scrubber-x', `${xPx.toFixed(2)}px`);
      knob.style.setProperty('--scrubber-scale', String(scale));
      knob.style.transform = `translate3d(calc(${xPx.toFixed(2)}px - 50%), 0, 0) scale(${scale})`;
    }

    if (input && syncInput) {
      const { min, max } = getInputRange();
      const mapped = min + currentValue * (max - min);
      const formatted = max - min <= 1 ? mapped.toFixed(4) : String(Number(mapped.toFixed(3)));
      if (String(input.value) !== formatted) {
        input.value = formatted;
      }
    }
  }

  function setActiveState(nextActive) {
    const normalized = Boolean(nextActive);
    if (isActive === normalized) return;
    isActive = normalized;
    renderVisuals({ syncInput: false });
  }

  function clearKeyboardPulse() {
    if (keyboardPulseTimer) {
      clearTimeout(keyboardPulseTimer);
      keyboardPulseTimer = 0;
    }
  }

  function pulseKeyboardActive() {
    clearKeyboardPulse();
    setActiveState(true);
    keyboardPulseTimer = setTimeout(() => {
      keyboardPulseTimer = 0;
      if (!dragging && !destroyed) setActiveState(false);
    }, 180);
  }

  function valueFromClientX(clientX) {
    const rect = cachedRect || (typeof track.getBoundingClientRect === 'function' ? track.getBoundingClientRect() : null);
    if (!rect || rect.width <= 0) return currentValue;
    trackWidth = rect.width;
    return clamp((clientX - rect.left) / rect.width, 0, 1);
  }

  function applyValue(nextVal, { syncInput = true, emitSeek = false, emitCommit = false, source = 'api' } = {}) {
    currentValue = clamp(Number.isFinite(Number(nextVal)) ? Number(nextVal) : currentValue, 0, 1);
    renderVisuals({ syncInput });
    if (emitSeek && typeof onSeek === 'function') {
      onSeek(currentValue, { value: currentValue, source, dragging });
    }
    if (emitCommit && typeof onCommit === 'function') {
      onCommit(currentValue, { value: currentValue, source });
    }
  }

  function onPointerDown(event) {
    if (destroyed) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    clearKeyboardPulse();
    cachedRect = typeof track.getBoundingClientRect === 'function' ? track.getBoundingClientRect() : null;
    if (cachedRect && cachedRect.width > 0) {
      trackWidth = cachedRect.width;
    }

    dragging = true;
    activePointerId = event.pointerId ?? null;
    isActive = true;

    if (event.cancelable) event.preventDefault();
    const focusTarget = input || track;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch {
        // Ignore focus errors in detached environments
      }
    }

    if (activePointerId !== null && typeof track.setPointerCapture === 'function') {
      try {
        track.setPointerCapture(activePointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    }

    const nextVal = valueFromClientX(event.clientX);
    applyValue(nextVal, { syncInput: true, emitSeek: true, source: 'pointer' });
  }

  function onPointerMove(event) {
    if (destroyed || !dragging) return;
    if (activePointerId !== null && event.pointerId !== undefined && event.pointerId !== activePointerId) {
      return;
    }
    const nextVal = valueFromClientX(event.clientX);
    applyValue(nextVal, { syncInput: true, emitSeek: true, source: 'pointer' });
  }

  function finishPointer(event, shouldCommit) {
    if (!dragging) return;
    if (activePointerId !== null && event && event.pointerId !== undefined && event.pointerId !== activePointerId) {
      return;
    }
    const pid = activePointerId;
    dragging = false;
    activePointerId = null;
    cachedRect = null;
    isActive = false;

    if (pid !== null && typeof track.releasePointerCapture === 'function') {
      try {
        if (!track.hasPointerCapture || track.hasPointerCapture(pid)) {
          track.releasePointerCapture(pid);
        }
      } catch {
        // Ignore release errors
      }
    }

    renderVisuals({ syncInput: true });
    if (shouldCommit && typeof onCommit === 'function') {
      onCommit(currentValue, { value: currentValue, source: 'pointer' });
    }
  }

  function onPointerUp(event) {
    finishPointer(event, true);
  }

  function onPointerCancel(event) {
    finishPointer(event, false);
  }

  function onLostPointerCapture(event) {
    finishPointer(event, false);
  }

  function onKeyDown(event) {
    if (destroyed) return;
    const delta = event.shiftKey ? safeLargeStep : safeStep;
    let nextVal = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextVal = clamp(currentValue + delta, 0, 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextVal = clamp(currentValue - delta, 0, 1);
    } else if (event.key === 'PageUp') {
      nextVal = clamp(currentValue + safeLargeStep, 0, 1);
    } else if (event.key === 'PageDown') {
      nextVal = clamp(currentValue - safeLargeStep, 0, 1);
    } else if (event.key === 'Home') {
      nextVal = 0;
    } else if (event.key === 'End') {
      nextVal = 1;
    }

    if (nextVal !== null) {
      event.preventDefault();
      pulseKeyboardActive();
      applyValue(nextVal, { syncInput: true, emitSeek: true, emitCommit: true, source: 'keyboard' });
    }
  }

  function onInputEvent() {
    if (destroyed || dragging || !input) return;
    const { min, max } = getInputRange();
    const norm = clamp((Number(input.value) - min) / (max - min), 0, 1);
    applyValue(norm, { syncInput: false, emitSeek: true, source: 'input' });
  }

  function onInputChange() {
    if (destroyed || dragging || !input) return;
    const { min, max } = getInputRange();
    const norm = clamp((Number(input.value) - min) / (max - min), 0, 1);
    applyValue(norm, { syncInput: false, emitCommit: true, source: 'input' });
  }

  function onBlur() {
    clearKeyboardPulse();
    if (!dragging) setActiveState(false);
  }

  // Configure ARIA semantics when track itself acts as the slider
  if (!input) {
    if (!track.getAttribute('role')) track.setAttribute('role', 'slider');
    if (track.getAttribute('tabindex') === null) track.setAttribute('tabindex', '0');
    if (!track.getAttribute('aria-valuemin')) track.setAttribute('aria-valuemin', '0');
    if (!track.getAttribute('aria-valuemax')) track.setAttribute('aria-valuemax', '100');
  }

  // Initial geometry + render
  readTrackWidth();
  renderVisuals({ syncInput: true });

  const keyTarget = input || track;
  track.addEventListener('pointerdown', onPointerDown);
  track.addEventListener('pointermove', onPointerMove);
  track.addEventListener('pointerup', onPointerUp);
  track.addEventListener('pointercancel', onPointerCancel);
  track.addEventListener('lostpointercapture', onLostPointerCapture);
  keyTarget.addEventListener('keydown', onKeyDown);
  keyTarget.addEventListener('blur', onBlur);

  if (input) {
    input.addEventListener('input', onInputEvent);
    input.addEventListener('change', onInputChange);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (destroyed) return;
      readTrackWidth();
      renderVisuals({ syncInput: false });
    });
    resizeObserver.observe(track);
  }

  const unsubReduced = subscribeReducedMotion(() => {
    if (!destroyed) renderVisuals({ syncInput: false });
  });

  return {
    setValue(nextVal, { emit = false } = {}) {
      if (destroyed) return;
      readTrackWidth();
      applyValue(nextVal, {
        syncInput: true,
        emitSeek: Boolean(emit),
        emitCommit: false,
        source: 'api'
      });
    },
    getValue() {
      return currentValue;
    },
    destroy() {
      destroyed = true;
      clearKeyboardPulse();
      dragging = false;
      activePointerId = null;
      cachedRect = null;
      isActive = false;
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', onPointerUp);
      track.removeEventListener('pointercancel', onPointerCancel);
      track.removeEventListener('lostpointercapture', onLostPointerCapture);
      keyTarget.removeEventListener('keydown', onKeyDown);
      keyTarget.removeEventListener('blur', onBlur);
      if (input) {
        input.removeEventListener('input', onInputEvent);
        input.removeEventListener('change', onInputChange);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      unsubReduced();
      track.dataset.active = 'false';
      track.classList.remove('is-active');
      if (knob) {
        knob.dataset.active = 'false';
        knob.classList.remove('is-active');
      }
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
    onChange: options.onChange,
    onPhysicsFrame: options.onPhysicsFrame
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
