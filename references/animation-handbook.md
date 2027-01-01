# Animation Handbook Reference & Loupe Calibration Protocol

> **Source Attribution:** Curated offline index and calibration protocol for [Animation Handbook](https://github.com/matinmonshizadeh/animation-handbook) by **Matin Monshizadeh** (**MIT License**, 208 web animation techniques across 7 categories).  
> **Offline Engine:** [`scripts/animation-catalog.js`](../scripts/animation-catalog.js) (zero external dependencies, isomorphic Browser + Node CLI) · **Built-In Motion Primitives:** [`scripts/loupe-motion.js`](../scripts/loupe-motion.js) & [`scripts/liquid-lens.js`](../scripts/liquid-lens.js).

---

## 1. Role in Loupe v1.1.0

Loupe pairs **empirical real-app interaction invariants** (`21ar/open-ui`) with a **curated, audited animation vocabulary** from the 208-technique **Animation Handbook** catalog. Every technique is classified against Loupe's non-negotiable engineering gates before an agent or developer writes a single line of CSS or JavaScript:

1. **Compositor-Only Motion (`no-layout-morph-transition`):** Animate strictly `transform`, `opacity`, `clip-path`, or SVG `stroke-dashoffset`. Never animate `width`, `height`, `top`, `left`, or `box-shadow` directly on every frame.
2. **Optical Calm & Single Light Source:** Calibrated physical curves (`--spring-snappy`, `--spring-fluid`, `--duration-lens`), zero cartoonish overshoot, zero impossible neon glows, and zero pointer-chasing gimmicks.
3. **Hard Budgets & Accessibility:** `CLS = 0`, `blur-budget <= 10` active `backdrop-filter: blur()` surfaces per view, WCAG 2.2 AA contrast (`>= 4.5:1`), WCAG 2.3.1 photosensitive safety, `>= 44×44px` touch targets, and instant/static fallback under `prefers-reduced-motion: reduce`.

---

## 2. Three-Tier Curated Classification (208 Techniques)

All 208 techniques are indexed offline in `scripts/animation-catalog.js`:

| Tier | Count | Policy in Loupe Projects |
| :--- | :---: | :--- |
| **`approved`** (*Loupe Approved*) | **75** | Ready to use once mapped to `styles/loupe-tokens.css` and `prefers-reduced-motion: reduce`. Includes **19 techniques** backed directly by Loupe's zero-dependency JS primitives. |
| **`calibrate`** (*Calibrate First*) | **109** | Permitted **only** after applying the technique's recorded Loupe calibration constraint (FLIP/clip-path rewrite, `blur-budget <= 10`, `@media (hover: hover)`, off-screen `IntersectionObserver` pause, `dispose()` on `pagehide`, or AA contrast scrim). |
| **`blocked`** (*Anti-Slop Blocked*) | **24** | **Rejected by default** due to `CRITICAL_REJECT`, Anti-Slop, or WCAG 2.2/2.3.1 violations. Every blocked entry maps to an approved Loupe alternative. |

### 2.1 Category Breakdown

| Category ID | Category | Total | Highlights in Loupe |
| :--- | :--- | :---: | :--- |
| `01-scroll-based` | Scroll-Based | 34 | `reveal-on-scroll`, `stagger-reveal`, `counter-animation`, `progress-bar`, `scrollspy-nav`, `sticky-section`, `stacking-cards` |
| `02-entrance-and-exit` | Entrance & Exit | 15 | `fade-in-out`, `slide-in`, `slide-up-reveal`, `scale-in`, `clip-path-reveal`, `word-by-word-reveal` |
| `03-page-transitions` | Page Transitions | 18 | `view-transitions-api`, `shared-element-transition`, `crossfade`, `slide-transition`, `flip-technique`, `circle-reveal` |
| `04-micro-interactions` | Micro-Interactions | 59 | `button-press-scale`, `segmented-control`, `modal-expand`, `drawer-slide`, `dynamic-island`, `toast-notification`, `swipe-to-dismiss`, `error-shake`, `copy-to-clipboard`, `checkmark-draw`, `skeleton-loader`, `focus-ring` |
| `05-text-typography` | Text & Typography | 20 | `text-clip-path-reveal`, `variable-font-morph`, `highlighter-sweep`, `read-along-text` |
| `06-3d-advanced` | 3D & Advanced | 33 | `3d-model-orbit`, `parallax-3d-tilt`, `svg-path-animation`, `liquid-glass`, `flip-card-3d` |
| `07-ambient-background` | Ambient & Background | 29 | `topographic-lines`, `cinemagraph` (subtle decorative veils paused off-screen) |

### 2.2 Explicitly Blocked Techniques (24 Anti-Slop & WCAG Rejections)

Never ship these techniques in a Loupe interface; substitute the approved alternative instead:

| Blocked Slug | Loupe Rule | Approved Alternative |
| :--- | :--- | :--- |
| `text-gradient-animation` | `critical-reject:heading-gradient-text` | `text-clip-path-reveal` |
| `neon-flicker` | `critical-reject:impossible-neon-glow` | `variable-font-morph` |
| `gradient-border` | `critical-reject:impossible-neon-glow` | `focus-ring` |
| `breathing-glow` | `critical-reject:impossible-neon-glow` | `topographic-lines` |
| `spotlight-hover` | `critical-reject:neon-cursor-glow` | `hover-state` |
| `dot-grid-glow` | `critical-reject:neon-cursor-glow` | `grid-dot-pattern-parallax` |
| `flash-transition` | `wcag-2.3.1:photosensitive-flash` | `crossfade` |
| `lightning` | `wcag-2.3.1:photosensitive-flash` | `light-rays` |
| `glitch-text` | `wcag-aa:legibility-distortion` | `text-clip-path-reveal` |
| `chromatic-aberration` | `wcag-aa:rgb-fringe-legibility` | `liquid-glass` |
| `scanline` | `wcag-aa:legibility-overlay` | `grain-overlay` |
| `cursor-follower` | `anti-slop:cursor-gimmick` | `hover-state` |
| `image-trail` | `anti-slop:cursor-gimmick` | `hover-image-preview` |
| `morphing-blob` | `anti-slop:cursor-chasing-blob` | `liquid-glass` |
| `badge-pulse` | `anti-slop:badge-exception-only` | `toast-notification` |
| `counting-loader` | `anti-slop:blocking-preloader` | `skeleton-loader` |
| `bounce-in` | `anti-slop:cartoonish-bounce` | `scale-in` |
| `elastic-transition` | `anti-slop:cartoonish-overshoot` | `slide-transition` |
| `shatter-effect` | `anti-slop:destructive-gimmick` | `clip-path-reveal` |
| `success-confetti` | `anti-slop:gratuitous-celebration` | `checkmark-draw` |
| `synthwave-grid` | `anti-slop:retro-neon-cliche` | `grid-dot-pattern-parallax` |
| `matrix-rain` | `anti-slop:neon-text-cliche` | `topographic-lines` |
| `fireworks` | `anti-slop:gratuitous-particles` | `checkmark-draw` |
| `fire-effect` | `anti-slop:gratuitous-ambient-loop` | `cinemagraph` |

---

## 3. Built-In Zero-Dependency Loupe Primitives (19 Techniques Covered)

Before writing bespoke animation code, reuse Loupe's audited ESM modules:

| Handbook Slug(s) | Built-In Loupe Primitive | Key Engineering Guarantees |
| :--- | :--- | :--- |
| `segmented-control`, `liquid-glass` | `scripts/liquid-lens.js#createSlidingLens` | Spring-damper `translate3d`/`scale`, drag + keyboard, bounded squash `<= 1.08 / >= 0.94`, `ResizeObserver`. |
| `modal-expand`, `drawer-slide`, `mega-menu` | `scripts/liquid-lens.js#createMorphingMenu` | FLIP `transform` + `clip-path` (zero `width`/`height` transition), focus trap & exact trigger focus restore. |
| `dynamic-island`, `toast-notification` | `scripts/liquid-lens.js#createDynamicPill` | Out-of-flow `position: fixed`, `CLS = 0`, `aria-live="polite"`, `transform` + `clip-path` expansion. |
| `button-press-scale` | `scripts/loupe-motion.js#attachTactilePress` | Asymmetric `80ms` press / `180ms` `--spring-snappy` release, `setPointerCapture`, `pointercancel`, keyboard `Enter`/`Space` + `blur` release guard. |
| `flip-technique`, `drag-to-reorder` | `scripts/loupe-motion.js#runFlipTransition` | Compositor-only FLIP `translate3d` + `scale` layout transitions via WAAPI with instant snap under reduced motion. |
| `reveal-on-scroll`, `stagger-reveal`, `slide-up-reveal` | `scripts/loupe-motion.js#observeScrollReveal` | `IntersectionObserver` once-only stagger capped cleanly, `transform` + `opacity` only, instant reveal under `prefers-reduced-motion`. |
| `counter-animation`, `rolling-numbers` | `scripts/loupe-motion.js#animateCounter` | Cubic-out `requestAnimationFrame` counter with `tabular-nums`, locale formatting, `cancel()` cleanup, and instant final value on reduced motion. |
| `swipe-to-dismiss` | `scripts/loupe-motion.js#attachSwipeDismiss` | 1:1 Pointer Events drag, threshold/velocity commit, `pointercancel` spring-back, keyboard dismiss hook, `transform` + `opacity` only. |
| `error-shake` | `scripts/loupe-motion.js#triggerErrorShake` | Compositor-only `±6px` horizontal micro-shake paired with `aria-invalid`, zero motion under `prefers-reduced-motion`. |
| `copy-to-clipboard`, `checkmark-draw` | `scripts/loupe-motion.js#attachCopyMorph` | Copy-to-checkmark state transition with `aria-live="polite"`, WCAG AA `.is-copied` state, and automatic timer cleanup. |

---

## 4. Mandatory Calibration Checklist (Adopting Any Handbook Technique)

When adapting any `approved` or `calibrate` entry from Animation Handbook:

1. **Map tokens:** Replace literal hex colors, durations, and easings with `styles/loupe-tokens.css` variables (`--spring-snappy`, `--spring-fluid`, `--duration-lens`, `--accent`, `--bg-surface-solid`).
2. **Strip layout-reflow transitions:** Never animate `width`, `height`, `max-height`, or `padding` on menus, accordions, drawers, pills, or lenses (`no-layout-morph-transition`). Use FLIP `transform`, `clip-path`, or non-layout swaps.
3. **Protect pointer & keyboard states:** Always pair `pointerdown` with `setPointerCapture`, `pointerup`, `pointercancel`, and keyboard `blur` cleanup so interactive controls never get stuck.
4. **Guard hover on touch devices:** Wrap `:hover` motion in `@media (hover: hover)` and maintain `>= 44×44px` hit targets.
5. **Respect user preferences:** Collapse motion cleanly under `@media (prefers-reduced-motion: reduce)` and replace translucent glass with solid surfaces under `@media (prefers-reduced-transparency: reduce)`.
6. **Bound GPU & VRAM:** Keep active `backdrop-filter: blur()` surfaces `<= 10` per view (`blur-budget`), pause loops off-screen with `IntersectionObserver`, and run `dispose()` on `pagehide` for WebGL/Canvas effects.

---

## 5. Offline & Optional Online Lookup Protocol

### 5.1 Offline CLI Lookup (Primary — Zero Network Required)

```bash
node scripts/animation-catalog.js --stats
node scripts/animation-catalog.js --tier approved --category 04-micro-interactions
node scripts/animation-catalog.js --search flip
node scripts/animation-catalog.js --native
node scripts/animation-catalog.js --slug button-press-scale --prompt
node scripts/animation-catalog.js --slug spotlight-hover --prompt --lang es
```

### 5.2 Optional Read-Only Upstream Lookup (When Network / `gh` Is Available)

If an agent needs the upstream production notes or parameter table for an `approved` or `calibrate` slug:

```bash
gh api "repos/matinmonshizadeh/animation-handbook/contents/animations/<category>/<slug>/README.md" --jq .content | base64 -d
```

> **Non-blocking contract:** Upstream lookup is strictly optional and read-only. If offline or rate-limited, proceed immediately using `scripts/animation-catalog.js`, `scripts/loupe-motion.js`, `scripts/liquid-lens.js`, and the calibration checklist above.
