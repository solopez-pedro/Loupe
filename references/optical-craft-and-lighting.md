# Optical Craft & Physical Lighting: Physical Illumination, Liquid Glass, and Optical Corrections

This module defines the physical, optical, and geometric laws that distinguish a precision-crafted interface (**Loupe**) from a flat or AI-generated template. Every decision involving light, materiality, spacing, and curvature must follow reproducible rules that remain coherent across both light and dark modes.

---

## 1. Single Light Source Law (*Physical Lighting*)

Every interface declares a **single light direction** governing all of its surfaces. By default in Loupe, light originates from the **top-left (soft overhead)**. No component may contradict that direction by casting shadows or highlights from the opposite axis.

### 1.1 Prohibition of Impossible *Glow*
* An opaque container, button, or card must never emit a diffuse colored halo outward (`box-shadow: 0 0 28px rgba(99, 102, 241, 0.55)`) without directional offset or physical justification.
* Opaque surfaces **receive** light and **cast** shadows; they do not radiate neon.
* Elevation is expressed through surface contrast, specular highlight on the light-facing edge, and neutral multi-stop ambient shadow cast toward the bottom-right.

### 1.2 Relief Geometry: Convex vs. Concave

| Surface Type | Interface Usage | Top-Left Edge (light-facing) | Bottom-Right / Outer Edge |
| :--- | :--- | :--- | :--- |
| **Convex (Elevated)** | Bento cards, primary buttons, active capsules, docks, and floating panels | Luminous specular highlight (`inset 0 1px 0` + `inset 1px 0 0`) | Neutral multi-stop cast shadow toward bottom-right (`--shadow-convex` / `--shadow-floating`) |
| **Concave (Recessed)** | Cavities, segmented control tracks, sliders, progress bars, inputs, and dials | Inner shadow (`inset 1px 2px 4px`) cast by the container's upper edge | Subtle bottom *catch-light* (`inset 0 -1px 0`) catching bounce from the overhead light |

### 1.3 Exact Physical Lighting Tokens (Light Mode and Dark Mode)

The following tokens represent the official Loupe v1.1.0 contract (`styles/loupe-tokens.css` and `DESIGN-SPEC.md` — **Industrial Ice-Glass**) and must always be consumed via semantic variables, never repeated as literal values:

```css
:root {
  /* Single Light Physics (Top-Left) — Light Mode (Glacial Optics) */
  --glass-blur: blur(20px) saturate(165%);
  --lens-blur: blur(20px) saturate(175%);
  --lens-surface: rgba(248, 251, 255, 0.64);
  --lens-specular: inset 0 1px 0 rgba(255, 255, 255, 0.98), inset 0 -1px 0 rgba(16, 21, 34, 0.07);
  --lens-dispersion-border: linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(164, 212, 255, 0.56) 46%, rgba(196, 188, 255, 0.34) 76%, rgba(255, 255, 255, 0.88) 100%);
  --border-hairline: rgba(16, 21, 34, 0.08);
  --border-hairline-strong: rgba(16, 21, 34, 0.15);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 1px 0 0 rgba(255, 255, 255, 0.72);
  --shadow-convex: 0 2px 6px rgba(16, 21, 34, 0.045), 0 14px 32px rgba(16, 21, 34, 0.07);
  --shadow-floating: 0 4px 12px rgba(16, 21, 34, 0.065), 0 18px 40px rgba(16, 21, 34, 0.11);
  --shadow-concave: inset 1px 2px 4px rgba(16, 21, 34, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.88);
  --spring-snappy: cubic-bezier(0.2, 0.9, 0.25, 1);
  --spring-fluid: cubic-bezier(0.16, 1, 0.3, 1);
}

[data-theme="dark"] {
  /* Single Light Physics (Top-Left) — Dark Mode (Darkroom) */
  --lens-blur: blur(20px) saturate(180%);
  --lens-surface: rgba(26, 35, 52, 0.68);
  --lens-specular: inset 0 1px 0 rgba(198, 222, 255, 0.26), inset 0 -1px 0 rgba(0, 0, 0, 0.32);
  --lens-dispersion-border: linear-gradient(135deg, rgba(198, 222, 255, 0.42) 0%, rgba(94, 160, 255, 0.46) 46%, rgba(164, 184, 255, 0.26) 76%, rgba(198, 222, 255, 0.32) 100%);
  --border-hairline: rgba(198, 222, 255, 0.11);
  --border-hairline-strong: rgba(198, 222, 255, 0.20);
  --specular-rim: inset 0 1px 0 rgba(198, 222, 255, 0.16), inset 1px 0 0 rgba(198, 222, 255, 0.09);
  --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.34), 0 18px 36px rgba(0, 0, 0, 0.44);
  --shadow-floating: 0 6px 16px rgba(0, 0, 0, 0.44), 0 22px 48px rgba(0, 0, 0, 0.58);
  --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.50), inset 0 -1px 0 rgba(198, 222, 255, 0.09);
}
```

> If the project uses automatic system detection in addition to `[data-theme="dark"]`, mirror the dark block inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }`.

### 1.4 Practical Convex / Concave Application

```css
/* Elevated convex surface (cards, Bento modules) */
.surface-convex {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

/* Floating surface (capsule header, popovers, docks) */
.surface-floating {
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

/* Concave cavity (segmented control track, input, progress) */
.surface-concave {
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
}
```

---

## 2. Physical Liquid Glass (4 Mandatory Layers)

**Never** implement glass simply by lowering `opacity` on a flat background. Physical glass requires four simultaneous layers that simulate transmission, thickness, beveled edges, and spatial separation:

1. **Layer 1 — Translucent surface with blur and chromatic vibrancy:**
   Semi-transparent fill (`--bg-surface` or `--bg-surface-elevated`) combined with `backdrop-filter: blur(20px–24px) saturate(165%)` (plus its `-webkit-backdrop-filter` prefix).
2. **Layer 2 — Top/left specular rim + outer *hairline*:**
   Illuminated inner bevel (`rgba(255, 255, 255, 0.88–0.92)` in light mode; `rgba(255, 255, 255, 0.14)` in dark mode) plus a `1px solid var(--border-hairline)` outer border defining the glass perimeter.
3. **Layer 3 — Subtle optical refraction and depth:**
   A very faint directional inner sheen (`linear-gradient(145deg, ...)`) oriented from top-left to bottom-right that suggests glass thickness without washing out typographic contrast.
4. **Layer 4 — External multi-stop elevation:**
   Soft cast shadow (`--shadow-convex` or `--shadow-floating`) that lifts the glass plate off the background canvas.

```css
.liquid-glass {
  position: relative;
  background:
    linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.36) 0%,
      rgba(255, 255, 255, 0.04) 48%,
      rgba(255, 255, 255, 0) 100%
    ),
    var(--bg-surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

[data-theme="dark"] .liquid-glass {
  background:
    linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.07) 0%,
      rgba(255, 255, 255, 0.015) 45%,
      rgba(255, 255, 255, 0) 100%
    ),
    var(--bg-surface);
}

/* Graceful degradation when the user requests reduced transparency */
@media (prefers-reduced-transparency: reduce) {
  .liquid-glass {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    background: var(--bg-surface-elevated);
  }
}
```

### 2.1 Controlled Ambient Veils (Glacial Optics)
Physical glass needs atmosphere behind it to reveal its depth. Instead of saturated purple-blue gradients or warm/peach tints (avoided in Industrial Ice-Glass), project at most **two low-saturation cool overhead mist veils** behind the translucent layers:

```css
.ambient-canvas {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background:
    radial-gradient(48% 42% at 18% 12%, var(--bg-ambient-cool), transparent 72%),
    radial-gradient(44% 38% at 84% 22%, var(--bg-ambient-frost), transparent 74%),
    var(--bg-main);
}
```

* Veils always carry `pointer-events: none`, restrained saturation, and **never** compete with text legibility.
* Within a Bento grid, at most **1 hero card** may use a translucent glacial surface (`--bg-surface-ice`) to establish a visual anchor without breaking the canvas's industrial restraint.

### 2.2 Anti-AI Limit for Glass
*Liquid Glass* is reserved exclusively for:
* Floating surfaces (capsule header, mobile *drawer* menu, popovers, action bars).
* Key Bento cards floating over an atmospheric canvas.
* Segmented controls and docks.

Applying frosted glass indiscriminately to every text block, dense table, or container without spatial hierarchy is prohibited (see `references/anti-ai-design.md`).

---

## 3. Column Lane Alignment and Gestalt Grouping

The feeling of architectural rigor comes from invisible alignment. When elements share consistent axes, the brain parses the screen without conscious effort.

### 3.1 Column Lane Alignment (*Column Lanes*)
In structured lists, metric tables, comparison grids, and settings panels, each data type occupies its own **consistent vertical lane** across every row:

1. **Icon Lane:** Fixed width and optically centered (e.g., `24px` or `32px`).
2. **Label Lane:** Left-aligned (`1fr` readable minimum).
3. **Value Lane:** Right-aligned with tabular figures (`font-variant-numeric: tabular-nums`) so units and decimals form an exact vertical column.
4. **Action Lane:** Stable width at the trailing edge for switches, buttons, or chevrons.

```css
.lane-row {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) auto 44px;
  align-items: center;
  column-gap: 12px;
  min-height: 52px;
  padding-inline: 16px;
}

.lane-value {
  justify-self: end;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
```

### 3.2 Law of Proximity
Elements belonging to the same logical unit must sit visibly closer to each other than to neighboring groups:

* **`inner_gap` (within a related group):** `8px` to `12px` (`--space-2` to `--space-3`).
* **`outer_gap` (between distinct groups or blocks):** `20px` to `28px` (`--space-5` to `--space-7`), always clearly larger than `inner_gap` (recommended ratio $\ge 2:1$).

```css
.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 24px; /* outer_gap between sections */
}

.settings-group {
  display: flex;
  flex-direction: column;
  gap: 10px; /* inner_gap between sibling controls */
}
```

### 3.3 Spacing Symmetry
* Inside any single container, top/bottom and left/right *padding* must be symmetric (except for documented optical compensation in icon pills).
* Distances between sibling controls and their central button or divider must be **identical** (`10px` on one side and `12px` on the other is forbidden).
* All values must come from the system's modular scale (`--space-*`); never from arbitrary per-element tweaks.

---

## 4. Optical Corrections (*Visual Polish*)

Pure mathematical geometry often looks crooked to the human eye. These four corrections are mandatory in every Loupe design system.

### 4.1 Strict Concentric Radii
When a rounded element lives inside another rounded container, both arcs must share the same geometric center to prevent pinched corners or uneven gaps:

$$R_{\text{inner}} = \max(4\text{px}, \, R_{\text{outer}} - \text{padding})$$

```css
:root {
  --radius-outer: 28px;
  --radius-card-pad: 10px;
  --radius-inner: max(4px, calc(var(--radius-outer) - var(--radius-card-pad))); /* 18px */
  --radius-pill: 9999px;
}

/* Bento card and nested sub-card */
.bento-shell {
  padding: var(--radius-card-pad);
  border-radius: var(--radius-outer);
}

.bento-inner {
  border-radius: var(--radius-inner);
}

/* Floating bar and active tab (when not a full 9999px capsule) */
.segmented-track {
  --track-radius: 16px;
  --track-pad: 4px;
  padding: var(--track-pad);
  border-radius: var(--track-radius);
}

.segmented-option {
  border-radius: max(4px, calc(var(--track-radius) - var(--track-pad))); /* 12px */
}
```

Apply this rule systematically between cards and sub-cards, floating bars and active tabs, image containers and their frames, and modals relative to viewport margins.

### 4.2 Entry Hierarchy (< 1 Second)
When looking at a card, metric, or module for the first time, the eye must distinguish in **under 1 second** what the **hero data** is, what its **title/context** is, and what the **metadata** is. Never give these three tiers the same size and weight.

| Visual Tier | Role | Recommended Treatment |
| :--- | :--- | :--- |
| **1. Hero Data** | Key figure, primary headline, or core state | Dominant scale (`clamp(2rem, 3.5vw, 3.25rem)`), weight `600–700`, negative tracking (`-0.03em`), `--text-primary`, `tabular-nums` |
| **2. Title / Label** | Metric name or card heading | Medium size (`0.9375rem–1.125rem`), weight `500–600`, `--text-primary` or `--text-secondary` |
| **3. Metadata** | Unit, date, delta, or auxiliary note | Compact size (`0.8125rem`), weight `400–500`, `--text-tertiary` (always $\ge 4.5:1$ under WCAG AA) |

### 4.3 Optical Centering of Asymmetric Icons
Icons whose visual mass concentrates on one side (*Play* triangle, directional arrows, chevrons inside circular buttons) look off-center if aligned purely by their bounding box (`viewBox`). Compensate optically by nudging the glyph toward its lighter vertex (`1px` to `2px`):

```css
/* Base circular button with minimum touch target >= 44px */
.icon-circle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: var(--radius-pill);
}

/* Optical offsets based on glyph visual weight */
.icon-optical-play > svg {
  transform: translateX(1.5px); /* Triangle points right; offsets left-side visual mass */
}

.icon-optical-chevron-right > svg {
  transform: translateX(1px);
}

.icon-optical-chevron-left > svg {
  transform: translateX(-1px);
}

.icon-optical-arrow-up-right > svg {
  transform: translate(0.5px, -0.5px);
}
```

Alternatively, on dedicated audio or playback controls, you may apply a compensated `padding-left: 2px` to the icon container.

### 4.4 Optical Padding Compensation
In pills and buttons that combine a *leading* or *trailing* icon with text, symmetric `padding-inline` creates the illusion of excess breathing room on the icon side (because the glyph carries less solid mass and has internal margins inside its `viewBox`). To balance visual weight, reduce *padding* on the icon side relative to the text side (rule of thumb: `12px` icon side / `16px` text side, or `2px–4px` less at the glyph edge):

```css
/* Button or pill with leading icon */
.pill-leading-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-block: 0;
  padding-inline-start: 12px; /* Compensated icon side */
  padding-inline-end: 16px;   /* Text side */
  border-radius: var(--radius-pill);
}

/* Button or pill with trailing icon / chevron */
.pill-trailing-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-block: 0;
  padding-inline-start: 16px; /* Text side */
  padding-inline-end: 12px;   /* Compensated icon side */
  border-radius: var(--radius-pill);
}
```

* This compensation applies strictly to asymmetric containers (`icon + label`). Text-only or icon-only buttons retain strictly symmetric *padding* (§3.3).

---

## 5. *Obsidian Ink* Active Pills, Capsule Bars, and Floating Controls

In luminous physical-glass compositions, primary interactive controls and selected states need a **high-contrast chromatic anchor** that guides the eye without visual noise.

### 5.1 *Obsidian Ink* Color Pair (Contrast > 15:1)
Instead of ambiguous gray fills or saturated gradients, active pills, primary buttons, and the selected tab of segmented controls use cool **Obsidian Ink**:

| Mode | Active Background (`--control-active-bg`) | Active Text (`--control-active-text`) | Approximate Contrast |
| :--- | :--- | :--- | :--- |
| **Light Mode (Glacial Optics)** | `#101522` (Cool Obsidian) | `#f7f9fc` (Light Aluminum) | **17.4 : 1** (WCAG AAA) |
| **Dark Mode (Darkroom)** | `#f2f6fa` (Luminous Ice) | `#101522` (Cool Obsidian) | **16.9 : 1** (WCAG AAA) |

### 5.2 Capsule Bar and Accessible Segmented Control Pattern
Pair a **concave** track (`--bg-surface-recessed` + `--shadow-concave`) with a **convex** *Obsidian Ink* active pill (or a translucent sliding lens per [`references/liquid-lens-motion.md`](liquid-lens-motion.md)) and touch targets $\ge 44\times44\text{px}$:

```css
/* Floating capsule bar (header or dock) */
.floating-pill-bar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

/* Concave segmented control track (e.g., Auto / Light / Dark) */
.segmented-control {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-recessed);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-concave);
}

/* Every button guarantees touch ergonomics >= 44x44px */
.segmented-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  font-weight: 500;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease, transform 150ms var(--spring-snappy);
}

.segmented-btn[aria-pressed="true"],
.segmented-btn[aria-selected="true"],
.segmented-btn.is-active {
  background: var(--control-active-bg);
  color: var(--control-active-text);
  box-shadow: 0 2px 6px rgba(16, 21, 34, 0.16);
}

.segmented-btn:active {
  transform: scale(0.97);
}
```

### 5.3 Universal Accessibility: Smart TV Focus, WCAG 2.2 AA, and Reduced Motion

1. **Touch Targets $\ge 44\times44\text{px}$:** Every button, interactive chip, close button, carousel control, and segmented option must maintain a minimum interactive hit area of `44px × 44px` (pseudo-elements or transparent *padding* may be used if the visual glyph is smaller).
2. **Expanded `:focus-visible` Ring (Keyboard and Smart TV 10-Foot UI):**
   ```css
   :where(button, a, input, select, textarea, [tabindex]):focus-visible {
     outline: 3px solid var(--accent);
     outline-offset: 3px;
   }

   /* Large-format / Smart TV environments (10-foot UI at 3 meters) */
   @media (min-width: 1920px) and (hover: none), (pointer: coarse) and (min-width: 1280px) {
     :where(button, a, [role="tab"]):focus-visible {
       outline-width: 4px;
       outline-offset: 4px;
       transform: scale(1.03);
     }
   }
   ```
3. **WCAG 2.2 AA Contrast in Light and Dark Modes:**
   * Normal text $\ge 4.5:1$, large text $\ge 3:1$, borders and interactive controls $\ge 3:1$, evaluated against the resulting composited surface (including glass blur over ambient veils).
   * `--text-tertiary` must always remain above `4.5:1` in both themes (`#556277` over glacial canvas `#ecf1f6`; `#8b99af` over Darkroom `#090c12`).
4. **Respect for `prefers-reduced-motion`:**
   ```css
   @media (prefers-reduced-motion: reduce) {
     .segmented-btn,
     .floating-pill-bar,
     .liquid-glass {
       transition: none !important;
       animation: none !important;
     }

     .segmented-btn:active {
       transform: none;
     }
   }
   ```

---

## 6. CSS Modern Baseline (2025/2026): Native Craft Without Extra JS

Loupe prioritizes native browser primitives to minimize JavaScript, avoid unnecessary positioning/animation libraries, and maintain true 60fps across *Liquid Glass* surfaces:

### 6.1 Popover API + `<dialog>` + `@starting-style` (Entry/Exit Without JS)
Combine `popover` or `<dialog>` with `transition-behavior: allow-discrete` and `@starting-style` for smooth transitions starting from `scale(0.96)` (Emil Kowalski rule) while honoring `prefers-reduced-motion`:

```html
<button popovertarget="info-sheet" class="btn-secondary">Optical details</button>
<div id="info-sheet" popover class="liquid-glass glass-popover">
  <p>Native surface in Top Layer without z-index hacks.</p>
</div>
```

```css
.glass-popover,
dialog.glass-modal {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
  transition:
    opacity 180ms ease-out,
    transform 220ms var(--ease-apple-spring),
    overlay 220ms allow-discrete,
    display 220ms allow-discrete;
}

.glass-popover:popover-open,
dialog.glass-modal[open] {
  opacity: 1;
  transform: translateY(0) scale(1);
}

@starting-style {
  .glass-popover:popover-open,
  dialog.glass-modal[open] {
    opacity: 0;
    transform: translateY(6px) scale(0.96);
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-popover,
  dialog.glass-modal {
    transition: none;
    transform: none;
  }
}
```

### 6.2 CSS Anchor Positioning (Menus and Tooltips Without Popper/Floating UI)
Anchor popovers and context menus to their trigger with automatic viewport-edge repositioning:

```css
.trigger-btn {
  anchor-name: --loupe-trigger;
}

.anchored-popover {
  position: fixed;
  position-anchor: --loupe-trigger;
  position-area: block-end span-inline-end;
  position-try-fallbacks: flip-block, flip-inline;
  margin-block-start: var(--space-2);
}
```

### 6.3 Scroll-Driven Animations (`animation-timeline: view()`)
For simple editorial reveals, replace GSAP/ScrollTrigger with native compositor-thread animations, **always** gated behind `@media (prefers-reduced-motion: no-preference)`:

```css
@keyframes loupe-reveal {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal-on-scroll {
      animation: loupe-reveal linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 32%;
    }
  }
}
```

### 6.4 Perceptual Color `oklch()` with Mandatory sRGB Fallback
Always declare a hex/sRGB fallback first and progressively enhance to `oklch()` inside `@supports (color: oklch(0 0 0))` for perceptually uniform ramps on P3 displays without breaking WCAG 2.2 AA contrast:

```css
:root {
  --accent: #1d5ce6;
  --bg-main: #ecf1f6;
}

@supports (color: oklch(0 0 0)) {
  :root {
    --accent: oklch(0.518 0.214 261.8);
    --bg-main: oklch(0.955 0.009 248.0);
  }

  [data-theme="dark"] {
    --accent: oklch(0.706 0.162 254.2);
    --bg-main: oklch(0.150 0.014 260.0);
  }
}
```

### 6.5 Calibrated Physical Deceleration Curves (*Calibrated Physical Easing*)
Aligned with the motion invariants from **`21ar/open-ui`** (`1188853640` and `1379141033`, *start → peak → settle* with direct tracking and crisp settlement), interface transitions use **calibrated physical deceleration with *zero cartoonish overshoot***. Exaggerated elastic curves (`cubic-bezier(..., > 1.05)`) are prohibited on menus, tabs, popovers, and drawers:

| Motion Role | Canonical Curve | Duration | Recommended Use |
| :--- | :--- | :---: | :--- |
| **Tactile Response (`--ease-press`)** | `cubic-bezier(0.2, 0, 0, 1)` | `120ms–160ms` | `:active` press, toggle, and instant focus |
| **Spring Snappy (`--spring-snappy`)** | `cubic-bezier(0.2, 0.9, 0.25, 1)` | `240ms–320ms` | *Sliding Liquid Lens*, segmented controls, and *Dynamic Pill* |
| **Spring Fluid (`--spring-fluid`)** | `cubic-bezier(0.16, 1, 0.3, 1)` | `260ms–320ms` | *Morphing Glass Menu* (`clip-path` + `transform`), popovers, and drawers |
| **Snappy Exit (`--ease-exit`)** | `cubic-bezier(0.4, 0, 1, 1)` | `120ms–170ms` | Closing popovers/dialogs (~30% faster than entry) |

* Every transition must animate only compositor properties (`transform`, `opacity`, `clip-path`) — **never** `width`/`height` (`no-layout-morph-transition`) — and collapse cleanly under `@media (prefers-reduced-motion: reduce)` (`--spring-snappy: linear`, `--spring-fluid: linear`, `--duration-lens: 0ms`).

---

## 7. Optical Acceptance Checklist (Phases 3, 5, 9, and 10)

Before approving an interface or signing off on the final audit, verify every item in both **light mode (*Glacial Optics*) and dark mode (*Darkroom*)**:

- [ ] **Coherent single light source:** All elevated surfaces highlight on the top-left (`--specular-rim`) and cast shadows to the bottom-right (`--shadow-convex` / `--shadow-floating`); cavities and `.tech-chip` micro-chips recess with `--shadow-concave`.
- [ ] **Zero impossible glow:** No opaque container or button emits saturated neon halos without physical direction.
- [ ] **4-layer Liquid Glass and `blur-budget`:** Every glass panel combines blur (`backdrop-filter`), specular rim + *hairline*, subtle internal refraction, and multi-stop elevation, applied strictly with spatial hierarchy (`<= 10` active surfaces per view).
- [ ] **Liquid Lens Motion & `no-layout-morph-transition`:** Sliding docks, morphing menus, and dynamic pills use only `transform`, `clip-path`, and `opacity` (`--spring-snappy`, `--spring-fluid`, zero `width`/`height` animations, bounded *squash & stretch* `<= 1.08/0.94`, exact focus restoration).
- [ ] **Column lane alignment and Gestalt:** Lists and panels maintain consistent vertical lanes (`tabular-nums` on values), `inner_gap` (`8–12px`) $<$ `outer_gap` (`20–28px`), and symmetric spacing between siblings.
- [ ] **Strict concentric radii (`audit-concentric`):** Every nested element satisfies $R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - \text{padding})$.
- [ ] **< 1s hierarchy, optical centering, and padding compensation:** Hero data immediately dominates over title and metadata; asymmetric icons (*Play*, arrows, chevrons) include optical offset (`1px–2px`); pills and buttons with icons compensate `padding-inline` (`12px` icon side / `16px` text side).
- [ ] **CSS Modern Baseline and calibrated physical deceleration:** Popovers/modals use Popover API/`<dialog>` + `@starting-style`, physical curves have no cartoonish overshoot (`21ar/open-ui`), simple reveals use `animation-timeline: view()` guarded by `prefers-reduced-motion`, and `oklch()` includes an sRGB fallback.
- [ ] **Obsidian Ink and universal accessibility:** Active controls use cool *Obsidian Ink* (`> 16:1`), all targets measure $\ge 44\times44\text{px}$, `:focus-visible` is crisp and enlarged for Smart TV, WCAG 2.2 AA passes in both themes (`--lens-surface`, `--pill-bg`/`--pill-text`, `--bg-surface-ice`), and `prefers-reduced-motion` / `prefers-reduced-transparency` degrade cleanly.
- [ ] **Spatial Studio Glass & Micro-Telemetry:** Dissolved atmospheric headers carry an *Atmospheric Contrast Scrim* `>= 4.5:1`, micro-visualizations use native CSS/SVG with `tabular-nums`, floating docks apply solid active / `1.5px` stroke inactive icon semantics, and mini-maps preserve neutral palettes + concentric radii.

---

## 8. Spatial Extension: Spatial Studio Glass & Micro-Telemetry

For dashboards, telemetry, IoT, mobility, and 3D product configurator interfaces, consult the dedicated module [`references/spatial-studio-glass.md`](spatial-studio-glass.md), which documents zero-dependency CSS/SVG patterns:

1. **Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim:** Mist dissolution with `mask-image` and mandatory WCAG 2.2 AA contrast scrim (`>= 4.5:1`).
2. **Zero-Dependency Micro-Telemetry:** SVG trajectory arcs with glass markers, continuous spectrum bars with *glass thumb*, thin high-contrast bars, and two-tone metrics (`value` + `unit` with `tabular-nums`).
3. **Floating Capsule Docks & Icon Semantics:** Archetype A (capsule + detached circular FAB) and Archetype B (bar with raised center FAB), using solid active / `1.5px` stroke inactive semantics, targets `>= 44×44px`, and single-DOM navigation.
4. **Media & Map Harmonization:** Previews and mini-maps in neutral palettes with concentric radii ($R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - \text{padding})$).

---

## 9. Optical Motion Extension: Liquid Lens Motion (`v1.1.0`)

For moving glass interactive controls and 60 fps tactile micro-interactions, consult the dedicated module [`references/liquid-lens-motion.md`](liquid-lens-motion.md) and its reusable zero-dependency implementation in `scripts/liquid-lens.js`:

1. **Sliding Liquid Lens (Capsule Dock / Segmented Controls):** Sliding lens with bounded *squash & stretch* (`<= 1.08 / >= 0.94`), progressive SVG refraction + `--lens-blur` fallback, `--lens-specular`, and `--lens-dispersion-border` micro-dispersion strictly on the active edge (`21ar/open-ui` `1188853640`).
2. **Morphing Glass Menu (Button → Popover/Menu):** Continuous FLIP + `clip-path` + `transform` transition (zero `width`/`height` animations), clickable rows `>= 44×44px`, and exact focus restoration (`21ar/open-ui` `1379141033`).
3. **Dynamic Pill / Action Toast:** Anchored status capsule with `aria-live="polite"`, `CLS = 0`, and `--spring-snappy` / `--spring-fluid` curves.
