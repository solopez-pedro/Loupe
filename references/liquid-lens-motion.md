# Liquid Lens Motion & Industrial Ice-Glass Physics (Loupe v1.1.0)

This module formalizes the **three reusable optical motion archetypes (*Liquid Lens UI*)** of **Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion")** for any web project or design system that invokes `/loupe`.

> **Fundamental rule:** Every moving glass surface obeys the **single top-left light source**, animates **exclusively compositor-thread properties** (`transform`, `opacity`, `clip-path`), respects the hard budget of **`<= 10` `backdrop-filter: blur()` surfaces per view** (`blur-budget`), and collapses cleanly under `prefers-reduced-motion: reduce` and `prefers-reduced-transparency: reduce`.

---

## 1. Canonical Motion & Lens Tokens (`styles/loupe-tokens.css`)

All three archetypes consume the calibrated Loupe v1.1.0 tokens (never exaggerated bouncy curves or duplicated literals):

```css
:root {
  /* Calibrated physical curves (no cartoonish bounce) */
  --spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1);
  --spring-fluid: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-lens: 320ms;

  /* Active Lens Optics — Light Mode (Glacial Optics) */
  --lens-blur: blur(20px) saturate(175%);
  --lens-surface: rgba(248, 251, 255, 0.64);
  --lens-specular: inset 0 1px 0 rgba(255, 255, 255, 0.98), inset 0 -1px 0 rgba(16, 21, 34, 0.07);
  --lens-dispersion-border: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(164, 212, 255, 0.56) 46%,
    rgba(196, 188, 255, 0.34) 76%,
    rgba(255, 255, 255, 0.88) 100%
  );

  /* Dynamic Pill / Action Toast */
  --pill-bg: rgba(16, 21, 34, 0.92);
  --pill-text: #f2f6fa;
}

[data-theme="dark"] {
  /* Active Lens Optics — Dark Mode (Darkroom) */
  --lens-blur: blur(20px) saturate(180%);
  --lens-surface: rgba(26, 35, 52, 0.68);
  --lens-specular: inset 0 1px 0 rgba(198, 222, 255, 0.26), inset 0 -1px 0 rgba(0, 0, 0, 0.32);
  --lens-dispersion-border: linear-gradient(
    135deg,
    rgba(198, 222, 255, 0.42) 0%,
    rgba(94, 160, 255, 0.46) 46%,
    rgba(164, 184, 255, 0.26) 76%,
    rgba(198, 222, 255, 0.32) 100%
  );
  --pill-bg: rgba(242, 246, 250, 0.94);
  --pill-text: #101522;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --spring-snappy: linear;
    --spring-fluid: linear;
    --duration-lens: 0ms;
    --duration-normal: 0ms;
  }
}

@media (prefers-reduced-transparency: reduce) {
  :root,
  [data-theme="dark"] {
    --lens-blur: none;
    --lens-surface: var(--bg-surface-solid);
  }
}
```

---

## 2. Archetype 1 — Sliding Liquid Lens (Capsule Dock / Segmented Controls)

**Empirical baseline (`21ar/open-ui` `1188853640` — *Perplexity Plan Tab Switcher*):**
1. **Persistent anchor:** a single moving lens (`[data-lens-thumb]`) glides along the concave track without destroying or recreating DOM nodes or shifting document flow (`CLS = 0`).
2. **Interruptible reversal:** if the user clicks or drags toward another option mid-flight, the lens retargets from its current position without freezing or snapping back to `0`.
3. **Zero overshoot under reduced motion:** with `prefers-reduced-motion: reduce`, the lens snaps instantaneously to its destination with no elastic deformation or lateral slide.

### 2.1 Displacement Physics & Bounded *Squash & Stretch*
* **Unified inputs:** responds to `pointerdown` / `pointermove` / `pointerup` (1:1 direct drag across the track), `click`, and keyboard (`ArrowLeft`, `ArrowRight`, `Home`, `End`, `Enter`, `Space`).
* **Velocity-proportional deformation (bounded):** during rapid travel or drag, the lens applies a subtle optical compression strictly clamped to **`scaleX <= 1.08`** and **`scaleY >= 0.94`** (gelatinous or cartoonish bounce is forbidden). On settle, it returns to `scale(1, 1)` via `--spring-snappy`.
* **Progressive refraction with crisp fallback:**
  * In browsers supporting SVG filters on `backdrop-filter`, a lightweight `<filter><feDisplacementMap .../></filter>` with a maximum edge displacement of `4–6px` may be linked.
  * **Mandatory fallback:** every browser receives `--lens-blur` + `--lens-surface` + `--lens-specular`, preserving WCAG 2.2 AA readability (`--text-primary` over `--lens-surface` over `--bg-main` $\ge 4.5:1$).
* **Restricted prismatic micro-dispersion:** `--lens-dispersion-border` lives **exclusively** on the `1px` bevel of the active lens (`mask-composite: exclude` or pseudo-element border); never apply it as an outer glow or on static cards.

### 2.2 Reference CSS Pattern (Compositor-Only)

```css
.lens-track {
  position: relative;
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(44px, 1fr);
  align-items: center;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
  touch-action: pan-y;
}

.lens-indicator {
  position: absolute;
  inset-block: 4px;
  inset-inline-start: 4px;
  width: var(--lens-w, 0px);
  border-radius: var(--radius-pill);
  background: var(--lens-surface);
  backdrop-filter: var(--lens-blur);
  -webkit-backdrop-filter: var(--lens-blur);
  box-shadow: var(--lens-specular), var(--shadow-convex);
  transform: translate3d(var(--lens-x, 0px), 0, 0) scale(var(--lens-sx, 1), var(--lens-sy, 1));
  transition:
    transform var(--duration-lens) var(--spring-snappy),
    opacity 180ms ease;
  will-change: transform;
  pointer-events: none;
}

.lens-indicator::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: var(--lens-dispersion-border);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.lens-option {
  position: relative;
  z-index: 1;
  min-width: 44px;
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.lens-option[aria-selected="true"],
.lens-option[aria-pressed="true"] {
  color: var(--text-primary);
}
```

> **Note on `width`:** The base width `--lens-w` is synchronized without animating `width` in CSS (`transition` animates only `transform` and `opacity`), or the indicator uses `scaleX` relative to the first item with `transform-origin: left center` to maintain `0` reflows even across labels of differing lengths.

---

## 3. Archetype 2 — Morphing Glass Menu (Button → Popover / Context Menu)

**Empirical baseline (`21ar/open-ui` `1379141033` — *Linear Issue Actions Popup*):**
1. **Layout stability (compositor-only):** the visual morph from the trigger button into the menu panel is executed via **FLIP (`transform: translate3d(...) scale(...)`) + `clip-path: inset(... round ...)` + `opacity`**.
2. **`no-layout-morph-transition` prohibition:** animating `width`, `height`, `min-width`, `min-height`, `max-width`, or `max-height` on menus, popovers, drawers, pills, or lenses is **strictly forbidden** (`scripts/loupe-auditor.js` flags this as `HIGH`).
3. **Exact focus containment & restoration:** on open, focus moves to the first interactive menu item (`ArrowDown`/`ArrowUp`, `Home`/`End`, `Tab` cycle); on close via `Escape`, outside click, or action selection, focus **returns strictly to the trigger button** (`trigger.focus()`).

### 3.1 Menu Ergonomics Contracts
* **Full-row click targets:** each option spans 100% of the menu's inner width with a minimum height of **`>= 44×44px`** (Anti-Slop rule `full-row-clickable`).
* **Zero nested modals:** a Morphing Glass Menu never spawns a second stacked modal; simple sub-actions resolve inline within the panel itself or replace the inner view while keeping the same anchored frame.
* **Concentric radius:** if the menu uses `border-radius: 20px` and `padding: 6px`, each inner row uses `border-radius: 14px` ($R_{\text{inner}} = \max(4\text{px}, 20 - 6)$).

### 3.2 Compositor-Only CSS Pattern

```css
.morph-menu {
  position: absolute;
  padding: 6px;
  border-radius: 20px;
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--lens-blur);
  -webkit-backdrop-filter: var(--lens-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
  transform-origin: var(--morph-origin, top right);
  clip-path: inset(0 0 100% 0 round 20px);
  transform: translate3d(0, -6px, 0) scale(0.94);
  opacity: 0;
  pointer-events: none;
  transition:
    transform var(--duration-lens) var(--spring-fluid),
    clip-path var(--duration-lens) var(--spring-fluid),
    opacity 180ms ease;
}

.morph-menu.is-open {
  clip-path: inset(0 0 0 0 round 20px);
  transform: translate3d(0, 0, 0) scale(1);
  opacity: 1;
  pointer-events: auto;
}

.morph-menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
}
```

---

## 4. Archetype 3 — Dynamic Pill / Action Toast (Anchored Status Pill)

A brief status or confirmation capsule (`.loupe-dynamic-pill`) that expands and collapses from its fixed origin without pushing or shifting page content (**`CLS = 0`**).

### 4.1 Construction Rules
* **Out-of-flow fixed positioning:** anchored via `position: fixed` (e.g., bottom-center respecting `env(safe-area-inset-bottom)` or below the dynamic header `var(--header-height)`).
* **Compositor-only animation:** transitions between idle and `.is-visible` using only `transform`, `clip-path`, and `opacity` with `--spring-snappy` / `--spring-fluid` (never `width`/`height`).
* **Live accessibility:** declares `role="status"` and `aria-live="polite"` (or `aria-atomic="true"`), with high contrast verified via `npm run audit:wcag` (`--pill-text` over `--pill-bg` over `--bg-main` $\ge 4.5:1$ in both light and dark modes).
* **Optional action button (`>= 44×44px`):** if it includes a quick action (*Undo*, *Open*), the control maintains a full touch target and a crisp `:focus-visible` ring.

```css
.loupe-dynamic-pill {
  position: fixed;
  inset-inline: 50% auto;
  inset-block-end: max(20px, env(safe-area-inset-bottom));
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: var(--radius-pill);
  background: var(--pill-bg);
  color: var(--pill-text);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--shadow-floating);
  transform: translate3d(-50%, 14px, 0) scale(0.92);
  clip-path: inset(0 18% 0 18% round 9999px);
  opacity: 0;
  pointer-events: none;
  transition:
    transform var(--duration-lens) var(--spring-snappy),
    clip-path var(--duration-lens) var(--spring-fluid),
    opacity 180ms ease;
}

.loupe-dynamic-pill.is-visible {
  transform: translate3d(-50%, 0, 0) scale(1);
  clip-path: inset(0 0 0 0 round 9999px);
  opacity: 1;
  pointer-events: auto;
}
```

---

## 5. Non-Negotiable Contracts & Auditor Rules (`v1.1.0`)

| Contract / CLI Rule | Severity | Deterministic Requirement |
| :--- | :---: | :--- |
| **`blur-budget`** | `HIGH` | Maximum **`<= 10` active `backdrop-filter: blur()` surfaces per view** (CSS stylesheet and simultaneously visible DOM). Excludes `backdrop-filter: none`, `@media (prefers-reduced-transparency: reduce)`, duplicate `-webkit-` pairs, and `loupe-ignore` blocks. |
| **`no-layout-morph-transition`** | `HIGH` | Forbidden to animate `width`, `height`, `min-width`, `min-height`, `max-width`, or `max-height` on `.morph*`, `.menu*`, `.popover*`, `.pill*`, `.lens*`, `.drawer*`, `.toast*`, or `.dropdown*` selectors. Use `transform`, `clip-path`, and `opacity`. |
| **60 fps Compositor-Only** | Mandatory | Zero per-frame layout thrashing (`offsetWidth` interleaved with style writes); batch reads before writes and animate only `transform` / `opacity` / `clip-path`. |
| **`prefers-reduced-motion: reduce`** | Mandatory | Instantaneous state switch (`--duration-lens: 0ms`), zero *squash & stretch*, zero elastic travel. |
| **`prefers-reduced-transparency: reduce`** | Mandatory | Replace translucent glass with an opaque solid surface (`--bg-surface-solid` / `--bg-surface-elevated`) while maintaining $\ge 4.5:1$ contrast. |
| **Touch & Keyboard Ergonomics** | Mandatory | Every dock item, menu option, or pill button measures `>= 44×44px`, supports full keyboard navigation (`Arrow*`, `Home`, `End`, `Escape`, `Enter`/`Space`), and renders a high-contrast `:focus-visible` indicator. |

---

## 6. Zero-Dependency Module API Reference (`scripts/liquid-lens.js`)

Loupe v1.1.0 provides the native ES module **`scripts/liquid-lens.js`** (zero dependencies, compatible with any HTML/CSS project or modern framework) implementing all three archetypes while automatically enforcing every contract above:

### 6.1 Declarative & Programmatic Initialization

```javascript
import {
  initLiquidLensDock,
  initMorphingGlassMenu,
  createDynamicPill,
  initAllLiquidLens
} from './scripts/liquid-lens.js';

// 1. Sliding Liquid Lens on a dock or segmented control
const dock = initLiquidLensDock(document.querySelector('[data-liquid-lens]'), {
  maxStretchX: 1.08,
  minSquashY: 0.94,
  onChange: ({ index, value, element }) => {
    // Sync panels or application state
  }
});

// 2. Morphing Glass Menu (FLIP + clip-path + exact focus restoration)
const menu = initMorphingGlassMenu({
  trigger: document.querySelector('[data-morph-trigger]'),
  menu: document.querySelector('[data-morph-menu]'),
  onSelect: ({ value, item }) => {
    pill.show(`Action applied: ${value}`);
  }
});

// 3. Dynamic Pill / Action Toast (CLS = 0 + aria-live="polite")
const pill = createDynamicPill(document.querySelector('.loupe-dynamic-pill'), {
  duration: 2600
});
pill.show('Optical profile updated');

// Quick alternative: auto-initializes all [data-liquid-lens] and [data-morph-trigger] nodes
const teardown = initAllLiquidLens(document);

// Deterministic cleanup on unmount or pagehide
window.addEventListener('pagehide', () => {
  dock?.destroy?.();
  menu?.destroy?.();
  pill?.destroy?.();
  teardown?.();
});
```

### 6.2 Built-In Guarantees in `scripts/liquid-lens.js`
* Reactively detects `window.matchMedia('(prefers-reduced-motion: reduce)')` and immediately disables *squash & stretch* deformation and elastic travel.
* Manages `ResizeObserver` to reposition the lens on viewport resize or font switches (`loupe-font`) without animating `width` or triggering cascading reflows.
* Enforces `inert` / `aria-expanded` / `aria-selected`, closing via `Escape` and outside click, and exact focus return to the trigger button in Morphing Glass Menu.
