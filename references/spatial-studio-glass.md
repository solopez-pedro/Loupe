# Spatial Studio Glass & Micro-Telemetry (Loupe)

This module extends `references/optical-craft-and-lighting.md` with four zero-dependency spatial composition and tactile micro-visualization patterns geared toward dashboards, telemetry, IoT, mobility, and 3D product configurators.

> **Fundamental rule:** Every spatial surface inherits the **single top-left light source**, the **4 layers of physical Liquid Glass**, **strict concentric radii**, and **WCAG 2.2 AA contrast** in both light and dark modes.

---

## 1. Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim

Atmospheric, weather, or photographic headers must never terminate with a harsh hard line against the card below, nor sacrifice legibility over bright areas (sky, clouds, or specular highlights).

### 1.1 Dissolving into the Glass Surface
The atmosphere fades into a continuous mist toward the translucent surface below using `mask-image` (or smoothed multi-stop gradients) to eliminate rigid borders between sky/scene and content:

```css
.horizon-stage {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-outer);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--specular-rim), var(--shadow-convex);
}

/* Atmospheric layer that dissolves into mist toward the glass below */
.horizon-atmosphere {
  position: absolute;
  inset: 0 0 auto 0;
  height: 62%;
  pointer-events: none;
  background:
    radial-gradient(62% 72% at 22% 16%, var(--horizon-sky-glow), transparent 68%),
    linear-gradient(180deg, var(--horizon-sky-start) 0%, var(--horizon-sky-mid) 56%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 54%, rgba(0, 0, 0, 0.35) 78%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 54%, rgba(0, 0, 0, 0.35) 78%, transparent 100%);
}
```

### 1.2 Atmospheric Contrast Scrim (Mandatory for WCAG 2.2 AA)
Whenever typography, figures, or controls sit over the atmospheric zone, a **directional contrast scrim** (`--horizon-scrim`) is required to guarantee a contrast ratio of **>= 4.5:1** for normal text and **>= 3:1** for large text or icons, even over luminous areas:

```css
.horizon-scrim {
  position: absolute;
  inset: 0 0 auto 0;
  height: 58%;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    var(--horizon-scrim-top) 0%,
    var(--horizon-scrim-mid) 55%,
    transparent 100%
  );
}

.horizon-header-content {
  position: relative;
  z-index: 1;
  color: var(--horizon-text); /* >= 4.5:1 over composited --horizon-scrim-top */
}
```

* **Prohibition:** Never place pure white text over a bright sky without `--horizon-scrim`, nor dark text over a nighttime photograph without contrast backing.
* **`prefers-reduced-transparency: reduce`:** Replace the translucent scrim with a solid band with verified contrast (`--bg-surface-elevated` + `--text-primary`).

---

## 2. Zero-Dependency Micro-Telemetry (Native CSS / SVG)

For compact status cards and live metrics, avoid loading heavy charting libraries (`Chart.js`, `ECharts`, `D3`) when CSS and semantic SVG deliver superior optical sharpness with zero network overhead.

### 2.1 Mixed Number + Unit Typography (`tabular-nums`)
Visually separate the **primary value** from its **unit** on the same baseline for `< 1s` glanceability without width jitter during live updates:

```html
<div class="metric-bicolor">
  <span class="metric-bicolor-value">2.48</span>
  <span class="metric-bicolor-unit">kWh</span>
</div>
```

```css
.metric-bicolor {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-variant-numeric: tabular-nums;
}

.metric-bicolor-value {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: var(--text-primary);
}

.metric-bicolor-unit {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-tertiary); /* >= 4.5:1 in light and dark mode */
}
```

### 2.2 SVG Trajectory Arc with Glass Marker
Soft dashed stroke (`stroke-dasharray`) with a translucent node positioned along the Bézier curve:

```html
<svg class="trajectory-arc-svg" viewBox="0 0 280 116" role="img" aria-label="Trayectoria de ciclo al 68%">
  <path
    class="trajectory-arc-track"
    d="M 20 102 Q 140 -6 260 102"
    fill="none"
    stroke-width="1.5"
    stroke-dasharray="4 5"
    stroke-linecap="round"
  />
  <circle class="trajectory-glass-node" cx="184" cy="54" r="9" />
</svg>
```

```css
.trajectory-arc-track {
  stroke: var(--border-hairline-strong);
}

.trajectory-glass-node {
  fill: var(--glass-thumb-bg);
  stroke: var(--glass-thumb-border);
  stroke-width: 1.5;
  filter: drop-shadow(0 3px 6px rgba(20, 21, 24, 0.16));
}
```

### 2.3 Continuous Spectrum Bar with Translucent *Glass Thumb*
Ideal for environmental indices, color temperature, or thermal load. Uses a concave track with a tokenized continuous gradient (`--spectrum-track`) and a physical glass marker positioned by percentage (`--thumb-pos`):

```css
.spectrum-bar {
  position: relative;
  height: 10px;
  border-radius: var(--radius-pill);
  background: var(--spectrum-track);
  box-shadow: var(--shadow-concave);
}

.spectrum-glass-thumb {
  position: absolute;
  top: 50%;
  left: clamp(6%, var(--thumb-pos, 50%), 94%);
  width: 18px;
  height: 18px;
  transform: translate(-50%, -50%);
  border-radius: var(--radius-pill);
  background: var(--glass-thumb-bg);
  backdrop-filter: blur(8px) saturate(160%);
  -webkit-backdrop-filter: blur(8px) saturate(160%);
  border: 1.5px solid var(--glass-thumb-border);
  box-shadow: var(--specular-rim), 0 3px 8px rgba(20, 21, 24, 0.22);
}
```

> If the bar is interactive, bind an accessible `<input type="range">` (`>= 44px` tall touch target) or synchronize `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` on a `role="slider"` control.

### 2.4 High-Contrast Thin Progress Bar
Slender concave track (`4px–6px`) with a solid *Obsidian Ink* anchor fill (`--progress-thin-fill` / `--control-active-bg`), avoiding neon gradients:

```css
.progress-thin-track {
  width: 100%;
  height: 5px;
  border-radius: var(--radius-pill);
  background: var(--progress-thin-track);
  box-shadow: var(--shadow-concave);
  overflow: hidden;
}

.progress-thin-fill {
  height: 100%;
  width: var(--progress-pct, 70%);
  border-radius: var(--radius-pill);
  background: var(--progress-thin-fill);
  transition: width var(--duration-normal) var(--ease-apple-spring);
}
```

---

## 3. Floating Capsule Docks & Icon Semantics

Floating navigation bars on spatial surfaces follow two strict archetypes, always with **a single navigation structure in the DOM** (no duplicated hidden menus) and **touch targets `>= 44×44px`**.

### 3.1 The Two Official Archetypes

| Archetype | Geometry | When to Choose It |
| :--- | :--- | :--- |
| **A. Capsule + Detached Circular FAB** | Translucent capsule of 3–5 items (`border-radius: 9999px`) separated by `10px–12px` from an independent circular button (`+` or primary action) of **identical height, radius, and physical material**. | Telemetry, monitoring, or utility apps where the primary action is contextual and should detach from navigation. |
| **B. Elevated Center FAB Bar** | Continuous floating bar with symmetric groups (2 items on the left, 2 on the right) and a central circular FAB elevated slightly above the horizontal axis. | Operational and mobility dashboards with a prominent primary action equidistant from both thumbs. |

```css
/* Archetype A: Capsule + Detached Circular FAB */
.dock-row-detached {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
}

.dock-capsule {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 6px;
  min-height: 56px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

.dock-fab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  min-width: 44px;
  min-height: 44px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-elevated);
  color: var(--text-primary);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
  cursor: pointer;
}

/* Archetype B: Elevated Center FAB Bar */
.dock-bar-centered {
  display: grid;
  grid-template-columns: repeat(2, minmax(44px, 1fr)) 60px repeat(2, minmax(44px, 1fr));
  align-items: center;
  gap: var(--space-1);
  padding: 6px var(--space-3);
  border-radius: var(--radius-outer);
  background: var(--bg-surface-elevated);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-hairline-strong);
  box-shadow: var(--specular-rim), var(--shadow-floating);
}

.dock-bar-centered .dock-fab {
  margin-top: -14px;
  justify-self: center;
}
```

### 3.2 Icon Semantics (Solid Active vs. Outlined Inactive)
The distinction between the current destination and inactive destinations is communicated through **visual mass weight**, never colored glow halos:

* **Active Icon (`aria-current="page"` / `aria-pressed="true"`):** solid fill (`fill="currentColor"`, `stroke="none"`) in `--text-primary`.
* **Inactive Icon:** clean outline stroke (`fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"`, `stroke-linecap="round"`, `stroke-linejoin="round"`) in `--text-secondary`.
* **Ergonomics and Focus:** Every dock button measures at least `44×44px`, scopes `:hover` inside `@media (hover: hover)`, and preserves a high-contrast `:focus-visible` ring (`outline: 4px solid var(--accent)`).

---

## 4. Media & Map Harmonization (Neutral Palette + Concentricity)

When a telemetry card embeds a mini-map, technical floorplan, or media preview, it must never inject saturated generic street-map colors that break the 60-30-10 balance.

1. **Tokenized neutral cartographic palette:** use dedicated tokens in `styles/loupe-tokens.css` (`--map-land`, `--map-water`, `--map-road`, `--map-pin`) with restrained saturation across light and dark modes.
2. **Strict concentric radii:** if the containing card uses `--radius-outer` and padding `pad`, the mini-map frame applies:
   $$R_{\text{map}} = \max(4\text{px}, \, R_{\text{outer}} - \text{pad})$$
3. **Integration bezel:** frame the preview with `1px solid var(--border-hairline)` and `overflow: hidden` so the crop sits physically recessed inside the glass plate.

---

## 5. Quick Spatial Studio Glass Acceptance Checklist

- [ ] Every header using *Atmospheric Horizon Dissolve* includes an *Atmospheric Contrast Scrim* verified `>= 4.5:1` in light and dark modes.
- [ ] Bicolor metrics use `font-variant-numeric: tabular-nums`, primary ink for the number, and tertiary ink (`>= 4.5:1`) for the unit.
- [ ] Micro-widgets (SVG arc, spectrum bar with *glass thumb*, thin progress bar) work with native CSS/SVG without external libraries and respect `prefers-reduced-motion`.
- [ ] Floating docks follow Archetype A or B, with solid-fill active icons, `1.5px` stroke inactive icons, `>= 44×44px` touch targets, and single-DOM navigation.
- [ ] Mini-maps and previews respect the tokenized neutral palette and the concentric radii formula.
