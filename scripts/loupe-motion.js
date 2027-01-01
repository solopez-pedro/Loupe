/**
 * Loupe v1.1.0 — Calibrated Motion Primitives (Zero Dependencies, 60 fps Compositor-Only ESM)
 *
 * Implements Loupe-calibrated motion primitives inspired by Matin Monshizadeh's
 * Animation Handbook (MIT License: https://github.com/matinmonshizadeh/animation-handbook),
 * aligned with Loupe's Industrial Ice-Glass, Liquid Lens, and Anti-Slop invariants:
 *   - attachTactilePress   (button-press-scale: asymmetric 80ms press / 180ms --spring-snappy release + pointercancel/blur guards)
 *   - runFlipTransition    (flip-technique / drag-to-reorder: compositor-only FLIP transform, zero width/height morphs)
 *   - observeScrollReveal  (reveal-on-scroll / stagger-reveal / slide-up-reveal: capped stagger + IntersectionObserver)
 *   - animateCounter       (counter-animation / rolling-numbers: cubic-out rAF + tabular-nums + instant reduced-motion)
 *   - attachSwipeDismiss   (swipe-to-dismiss: 1:1 Pointer Events drag + pointercancel spring-back + keyboard dismiss)
 *   - triggerErrorShake    (error-shake: damped compositor-only +-6px horizontal micro-shake)
 *   - attachCopyMorph      (copy-to-clipboard / checkmark-draw: AA .is-copied state transition + cleanup)
 *
 * Non-negotiable invariants:
 *   - Animates ONLY GPU compositor properties (`transform`, `opacity`)
 *   - Zero `width`/`height` layout-morph transitions (`no-layout-morph-transition`)
 *   - Zero layout thrashing (batched DOM reads before writes)
 *   - Instant / zero-motion degradation under `prefers-reduced-motion: reduce`
 *   - Deterministic `destroy()` / `cancel()` cleanup for zero memory leaks
 */

export const LOUPE_MOTION_EASING = Object.freeze({
  snappy: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
  fluid: 'cubic-bezier(0.16, 1, 0.3, 1)',
  pressIn: 'cubic-bezier(0.2, 0, 0, 1)'
});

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

/**
 * 1. Tactile Button Press (calibrated from `button-press-scale`)
 * Asymmetric timing: fast physical contact (80ms) and calibrated spring release (180ms),
 * guarded with setPointerCapture, pointercancel, keyboard Enter/Space, and blur release.
 */
export function attachTactilePress(
  element,
  {
    pressScale = 0.96,
    pressDuration = 80,
    releaseDuration = 180,
    onPressChange
  } = {}
) {
  if (!element || typeof element.addEventListener !== 'function') {
    return { destroy() {} };
  }

  const safeScale = clamp(Number(pressScale) || 0.96, 0.92, 0.99);
  let pressed = false;
  let activePointerId = null;

  const setPressed = (next) => {
    if (pressed === next) return;
    pressed = next;
    element.classList.toggle('is-pressed', pressed);

    if (isReducedMotionPreferred()) {
      element.style.transition = '';
      element.style.transform = '';
    } else if (pressed) {
      element.style.transition = `transform ${pressDuration}ms ${LOUPE_MOTION_EASING.pressIn}`;
      element.style.transform = `scale3d(${safeScale}, ${safeScale}, 1)`;
    } else {
      element.style.transition = `transform ${releaseDuration}ms ${LOUPE_MOTION_EASING.snappy}`;
      element.style.transform = 'scale3d(1, 1, 1)';
    }

    if (typeof onPressChange === 'function') {
      onPressChange(pressed);
    }
  };

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    activePointerId = event.pointerId ?? null;
    if (activePointerId !== null && typeof element.setPointerCapture === 'function') {
      try {
        element.setPointerCapture(activePointerId);
      } catch {
        // Synthetic or detached pointer events may not support capture
      }
    }
    setPressed(true);
  };

  const handlePointerRelease = (event) => {
    if (activePointerId !== null && event && event.pointerId !== undefined && event.pointerId !== activePointerId) {
      return;
    }
    if (activePointerId !== null && typeof element.releasePointerCapture === 'function') {
      try {
        if (!element.hasPointerCapture || element.hasPointerCapture(activePointerId)) {
          element.releasePointerCapture(activePointerId);
        }
      } catch {
        // Ignore already-released pointer captures
      }
    }
    activePointerId = null;
    setPressed(false);
  };

  const handleKeyDown = (event) => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      setPressed(true);
    }
  };

  const handleKeyUp = (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      setPressed(false);
    }
  };

  const handleBlur = () => {
    activePointerId = null;
    setPressed(false);
  };

  element.addEventListener('pointerdown', handlePointerDown);
  element.addEventListener('pointerup', handlePointerRelease);
  element.addEventListener('pointercancel', handlePointerRelease);
  element.addEventListener('keydown', handleKeyDown);
  element.addEventListener('keyup', handleKeyUp);
  element.addEventListener('blur', handleBlur);

  return {
    isPressed: () => pressed,
    destroy() {
      element.removeEventListener('pointerdown', handlePointerDown);
      element.removeEventListener('pointerup', handlePointerRelease);
      element.removeEventListener('pointercancel', handlePointerRelease);
      element.removeEventListener('keydown', handleKeyDown);
      element.removeEventListener('keyup', handleKeyUp);
      element.removeEventListener('blur', handleBlur);
      element.classList.remove('is-pressed');
      element.style.transition = '';
      element.style.transform = '';
      pressed = false;
      activePointerId = null;
    }
  };
}

/**
 * 2. Compositor-Only FLIP Layout Transition (calibrated from `flip-technique` & `drag-to-reorder`)
 * Batches First reads, executes mutateDom(), batches Last reads, and animates strictly `transform`
 * via WAAPI (zero width/height layout transitions).
 */
export function runFlipTransition(
  elements,
  mutateDom,
  {
    duration = 300,
    easing = LOUPE_MOTION_EASING.fluid,
    animateScale = false,
    reducedMotion
  } = {}
) {
  const list = Array.from(elements || []).filter((el) => el && typeof el.getBoundingClientRect === 'function');
  const skipMotion = reducedMotion === true || (reducedMotion !== false && isReducedMotionPreferred());

  if (list.length === 0 || skipMotion) {
    if (typeof mutateDom === 'function') mutateDom();
    return { animations: [], cancel() {} };
  }

  // First (batch read)
  const firstRects = new Map();
  for (const el of list) {
    firstRects.set(el, el.getBoundingClientRect());
  }

  // Mutate DOM
  if (typeof mutateDom === 'function') mutateDom();

  // Last (batch read)
  const deltas = [];
  for (const el of list) {
    const first = firstRects.get(el);
    const last = el.getBoundingClientRect();
    if (!first || !last) continue;
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = animateScale && last.width > 0 ? first.width / last.width : 1;
    const sy = animateScale && last.height > 0 ? first.height / last.height : 1;
    const moved = Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01;
    if (moved) {
      deltas.push({ el, dx, dy, sx, sy });
    }
  }

  // Invert & Play (batch write, compositor-only)
  const animations = [];
  for (const { el, dx, dy, sx, sy } of deltas) {
    const fromTransform = animateScale
      ? `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
      : `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;

    if (typeof el.animate === 'function') {
      const anim = el.animate(
        [{ transform: fromTransform }, { transform: 'translate3d(0, 0, 0) scale(1, 1)' }],
        { duration, easing, fill: 'none' }
      );
      animations.push(anim);
    }
  }

  return {
    animations,
    cancel() {
      for (const anim of animations) {
        try {
          anim.cancel();
        } catch {
          // Ignore already finished animations
        }
      }
    }
  };
}

/**
 * 3. Capped Stagger Scroll Reveal (calibrated from `reveal-on-scroll` & `stagger-reveal`)
 * Animates strictly transform + opacity via WAAPI or classes, capped at maxDelayMs,
 * and reveals instantaneously under `prefers-reduced-motion: reduce`.
 */
export function observeScrollReveal(
  elements,
  {
    staggerMs = 55,
    maxDelayMs = 280,
    distancePx = 14,
    duration = 320,
    threshold = 0.12,
    rootMargin = '0px 0px -4% 0px'
  } = {}
) {
  const list = Array.from(elements || []).filter(Boolean);
  if (list.length === 0) {
    return { revealNow() {}, replay() {}, destroy() {} };
  }

  let observer = null;
  let activeAnimations = [];

  const revealElement = (el, index) => {
    el.dataset.loupeRevealed = 'true';
    el.classList.add('is-revealed');

    if (isReducedMotionPreferred() || typeof el.animate !== 'function') {
      el.style.opacity = '';
      el.style.transform = '';
      return;
    }

    const delay = Math.min(index * staggerMs, maxDelayMs);
    const anim = el.animate(
      [
        { opacity: 0, transform: `translate3d(0, ${distancePx}px, 0)` },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ],
      {
        duration,
        delay,
        easing: LOUPE_MOTION_EASING.fluid,
        fill: 'backwards'
      }
    );
    activeAnimations.push(anim);
    el.style.opacity = '';
    el.style.transform = '';
  };

  const revealNow = () => {
    list.forEach((el, idx) => revealElement(el, idx));
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };

  const replay = () => {
    activeAnimations.forEach((anim) => {
      try {
        anim.cancel();
      } catch {
        // Ignore already finished
      }
    });
    activeAnimations = [];
    list.forEach((el, idx) => {
      el.classList.remove('is-revealed');
      revealElement(el, idx);
    });
  };

  if (isReducedMotionPreferred() || typeof IntersectionObserver !== 'function') {
    revealNow();
  } else {
    let remaining = list.length;
    observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          if (el.dataset.loupeRevealed === 'true') continue;
          revealElement(el, batchIndex++);
          observer?.unobserve(el);
          remaining -= 1;
        }
        if (remaining <= 0 && observer) {
          observer.disconnect();
          observer = null;
        }
      },
      { threshold, rootMargin }
    );

    list.forEach((el) => {
      el.dataset.loupeRevealed = 'false';
      observer.observe(el);
    });
  }

  return {
    revealNow,
    replay,
    destroy() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      activeAnimations.forEach((anim) => {
        try {
          anim.cancel();
        } catch {
          // Ignore
        }
      });
      activeAnimations = [];
    }
  };
}

/**
 * 4. Calibrated Numeric Counter (calibrated from `counter-animation` & `rolling-numbers`)
 * Formats values cleanly with Intl.NumberFormat (`tabular-nums` in CSS) and jumps
 * immediately to the final value under `prefers-reduced-motion: reduce`.
 */
export function animateCounter(
  element,
  {
    from = 0,
    to = 100,
    duration = 680,
    decimals = 0,
    prefix = '',
    suffix = '',
    locale = 'en-US',
    reducedMotion,
    onComplete
  } = {}
) {
  if (!element) return { cancel() {} };

  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  const render = (val) => {
    element.textContent = `${prefix}${formatter.format(val)}${suffix}`;
  };

  const skipMotion = reducedMotion === true || (reducedMotion !== false && isReducedMotionPreferred()) || duration <= 0;
  if (skipMotion) {
    render(to);
    if (typeof onComplete === 'function') onComplete(to);
    return { cancel() {} };
  }

  let rafId = 0;
  let cancelled = false;
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const tick = (now) => {
    if (cancelled) return;
    const elapsed = Math.max(0, now - startTime);
    const t = clamp(elapsed / duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = from + (to - from) * eased;
    render(t >= 1 ? to : current);

    if (t < 1) {
      rafId = safeRaf(tick);
    } else {
      rafId = 0;
      if (typeof onComplete === 'function') onComplete(to);
    }
  };

  render(from);
  rafId = safeRaf(tick);

  return {
    cancel() {
      cancelled = true;
      safeCancelRaf(rafId);
      rafId = 0;
    }
  };
}

/**
 * 5. Swipe-to-Dismiss Card (calibrated from `swipe-to-dismiss`)
 * 1:1 Pointer Events horizontal drag on compositor `transform` + `opacity` with
 * `pointercancel` spring-back and keyboard Delete/Backspace support.
 */
export function attachSwipeDismiss(
  element,
  {
    threshold = 96,
    velocityThreshold = 0.45,
    onDismiss,
    onCancel
  } = {}
) {
  if (!element || typeof element.addEventListener !== 'function') {
    return { reset() {}, dismiss() {}, destroy() {} };
  }

  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocity = 0;
  let dragging = false;
  let horizontalLock = false;
  let dismissed = false;

  const setVisual = (dx, opacity, transition = '') => {
    element.style.transition = transition;
    element.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0)`;
    element.style.opacity = String(clamp(opacity, 0, 1).toFixed(3));
  };

  const releaseCapture = () => {
    if (pointerId !== null && typeof element.releasePointerCapture === 'function') {
      try {
        if (!element.hasPointerCapture || element.hasPointerCapture(pointerId)) {
          element.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore already-released capture
      }
    }
    pointerId = null;
  };

  const reset = () => {
    dismissed = false;
    element.classList.remove('is-dismissed', 'is-dragging');
    element.removeAttribute('aria-hidden');
    element.inert = false;
    const transition = isReducedMotionPreferred()
      ? ''
      : `transform 240ms ${LOUPE_MOTION_EASING.snappy}, opacity 200ms ease`;
    setVisual(0, 1, transition);
  };

  const dismiss = (direction = 1, { viaKeyboard = false } = {}) => {
    if (dismissed) return;
    dismissed = true;
    element.classList.remove('is-dragging');
    element.classList.add('is-dismissed');
    element.setAttribute('aria-hidden', 'true');
    element.inert = true;
    const travel = direction >= 0 ? 180 : -180;
    const transition = isReducedMotionPreferred()
      ? ''
      : `transform 220ms ${LOUPE_MOTION_EASING.fluid}, opacity 180ms ease`;
    setVisual(isReducedMotionPreferred() ? 0 : travel, 0, transition);
    if (typeof onDismiss === 'function') onDismiss({ direction, element, viaKeyboard });
  };

  const handlePointerDown = (event) => {
    if (dismissed || (event.button !== undefined && event.button !== 0)) return;
    pointerId = event.pointerId ?? 0;
    startX = event.clientX;
    startY = event.clientY;
    lastX = event.clientX;
    lastTime = Date.now();
    velocity = 0;
    dragging = true;
    horizontalLock = false;
    if (typeof element.setPointerCapture === 'function') {
      try {
        element.setPointerCapture(pointerId);
      } catch {
        // Ignore
      }
    }
  };

  const handlePointerMove = (event) => {
    if (!dragging || (event.pointerId !== undefined && event.pointerId !== pointerId)) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (!horizontalLock) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        dragging = false;
        releaseCapture();
        return;
      }
      if (Math.abs(dx) > 6) {
        horizontalLock = true;
        element.classList.add('is-dragging');
      } else {
        return;
      }
    }

    const now = Date.now();
    const dt = Math.max(1, now - lastTime);
    velocity = (event.clientX - lastX) / dt;
    lastX = event.clientX;
    lastTime = now;

    const progress = clamp(Math.abs(dx) / (threshold * 1.5), 0, 1);
    setVisual(dx, 1 - progress * 0.65, 'none');
  };

  const finishPointer = (event, cancelled = false) => {
    if (!dragging) return;
    dragging = false;
    element.classList.remove('is-dragging');
    const dx = event ? event.clientX - startX : 0;
    releaseCapture();

    if (!cancelled && horizontalLock && (Math.abs(dx) >= threshold || Math.abs(velocity) >= velocityThreshold)) {
      dismiss(dx >= 0 ? 1 : -1, { viaKeyboard: false });
    } else {
      reset();
      if (typeof onCancel === 'function') onCancel({ element });
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      dismiss(1, { viaKeyboard: true });
    }
  };

  const handlePointerUp = (event) => finishPointer(event, false);
  const handlePointerCancel = (event) => finishPointer(event, true);

  element.addEventListener('pointerdown', handlePointerDown);
  element.addEventListener('pointermove', handlePointerMove);
  element.addEventListener('pointerup', handlePointerUp);
  element.addEventListener('pointercancel', handlePointerCancel);
  element.addEventListener('keydown', handleKeyDown);

  return {
    reset,
    dismiss,
    destroy() {
      releaseCapture();
      element.removeEventListener('pointerdown', handlePointerDown);
      element.removeEventListener('pointermove', handlePointerMove);
      element.removeEventListener('pointerup', handlePointerUp);
      element.removeEventListener('pointercancel', handlePointerCancel);
      element.removeEventListener('keydown', handleKeyDown);
      element.classList.remove('is-dismissed', 'is-dragging');
      element.removeAttribute('aria-hidden');
      element.inert = false;
      element.style.transition = '';
      element.style.transform = '';
      element.style.opacity = '';
    }
  };
}

/**
 * 6. Damped Error Micro-Shake (calibrated from `error-shake`)
 * Compositor-only +-6px horizontal shake paired with semantic error state.
 * Completely silent (zero motion) under `prefers-reduced-motion: reduce`.
 */
export function triggerErrorShake(
  element,
  {
    distance = 6,
    duration = 260,
    reducedMotion
  } = {}
) {
  if (!element) return null;
  const skipMotion = reducedMotion === true || (reducedMotion !== false && isReducedMotionPreferred());
  if (skipMotion || typeof element.animate !== 'function') {
    return null;
  }

  const d = clamp(Number(distance) || 6, 2, 10);
  return element.animate(
    [
      { transform: 'translate3d(0, 0, 0)' },
      { transform: `translate3d(${-d}px, 0, 0)` },
      { transform: `translate3d(${d}px, 0, 0)` },
      { transform: `translate3d(${(-d * 0.65).toFixed(1)}px, 0, 0)` },
      { transform: `translate3d(${(d * 0.65).toFixed(1)}px, 0, 0)` },
      { transform: 'translate3d(0, 0, 0)' }
    ],
    {
      duration,
      easing: 'ease-out',
      fill: 'none'
    }
  );
}

/**
 * 7. Copy-to-Clipboard Morph (calibrated from `copy-to-clipboard` & `checkmark-draw`)
 * Handles clipboard write, WCAG AA `.is-copied` state class, and automatic reset timer cleanup.
 */
export function attachCopyMorph(
  button,
  {
    getText,
    getCopiedLabel = () => 'Copied',
    getDefaultLabel,
    duration = 1800,
    onCopy
  } = {}
) {
  if (!button || typeof button.addEventListener !== 'function') {
    return { destroy() {} };
  }

  let resetTimer = 0;

  const fallbackCopy = (text) => {
    if (typeof document === 'undefined') return false;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  };

  const handleClick = async () => {
    const text = typeof getText === 'function' ? String(getText() || '') : String(button.dataset.copyText || '');
    if (!text) return;

    const initialLabel = typeof getDefaultLabel === 'function' ? getDefaultLabel() : button.textContent;
    let copied = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = fallbackCopy(text);
      }
    } else {
      copied = fallbackCopy(text);
    }

    if (!copied) return;

    clearTimeout(resetTimer);
    button.classList.add('is-copied');
    button.textContent = typeof getCopiedLabel === 'function' ? getCopiedLabel() : String(getCopiedLabel);
    if (typeof onCopy === 'function') onCopy(text);

    resetTimer = setTimeout(() => {
      button.classList.remove('is-copied');
      button.textContent = typeof getDefaultLabel === 'function' ? getDefaultLabel() : initialLabel;
      resetTimer = 0;
    }, duration);
  };

  button.addEventListener('click', handleClick);

  return {
    destroy() {
      clearTimeout(resetTimer);
      resetTimer = 0;
      button.removeEventListener('click', handleClick);
      button.classList.remove('is-copied');
    }
  };
}
