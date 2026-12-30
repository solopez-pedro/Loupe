# Professional Design System: Semantic Tokens, 60-30-10 Rule & WCAG Contrast

## 1. Semantic Token Contract & Inseparable Pairs

To prevent agents from improvising hex colors or producing illegible combinations (such as gray text on a black background), the system establishes **semantic token pairs** where text color is mathematically bound to its container's background:

```css
:root,
[data-theme="light"] {
  /* ==========================================================================
     1.1 Ambient Canvas (60%) & Physical Glass Surfaces (30%)
     ========================================================================== */
  --bg-main: #f4f6fa;                          /* 60% Dominant: Cool alabaster base */
  --bg-ambient-cool: rgba(186, 204, 245, 0.36); /* Ultra-subtle cool ambient veil */
  --bg-ambient-warm: rgba(250, 211, 185, 0.34); /* Ultra-subtle warm ambient veil */

  --bg-surface: rgba(255, 255, 255, 0.68);      /* 30% Standard physical glass */
  --bg-surface-elevated: rgba(255, 255, 255, 0.86); /* Foreground glass */
  --bg-surface-recessed: rgba(20, 21, 24, 0.045);   /* Concave cavities / tracks */
  --bg-surface-warm: linear-gradient(145deg, rgba(254, 224, 203, 0.72), rgba(255, 248, 243, 0.84));
  --bg-overlay: rgba(244, 246, 250, 0.82);

  /* ==========================================================================
     1.2 Semantic Text Pairs (Bound to their backgrounds — WCAG AA/AAA)
     ========================================================================== */
  --text-primary: #141518;      /* Contrast > 14:1 on --bg-main */
  --text-secondary: #4e5768;    /* Contrast > 6.5:1 (Exceeds WCAG AA) */
  --text-tertiary: #626c7f;     /* Contrast > 4.6:1 for metadata */

  /* ==========================================================================
     1.3 Obsidian Interactive Anchor (10%) & Semantic Cobalt Accent
     ========================================================================== */
  --control-active-bg: #141518; /* Obsidian Pill Active: primary buttons and active tabs */
  --control-active-text: #ffffff;
  --accent: #2563eb;            /* Inline links, trend metrics, and accessible focus */
  --accent-hover: #1d4ed8;
  --accent-text: #ffffff;       /* Mandatory text color on --accent */
  --accent-surface: rgba(37, 99, 235, 0.10);

  /* Data & Capsule Visualization */
  --viz-bar-cool: #b9c7ee;
  --viz-bar-warm-start: #f7c3a1;
  --viz-bar-warm-end: #fcebe0;
  --success-solid: #15803d;
  --success-surface: rgba(21, 128, 61, 0.12);
  --danger-solid: #dc2626;
  --danger-surface: rgba(220, 38, 38, 0.10);

  /* ==========================================================================
     1.4 Single Light-Source Physics (Top-Left) & Hairline Borders
     ========================================================================== */
  --glass-blur: blur(22px) saturate(165%);
  --border-hairline: rgba(20, 21, 24, 0.075);
  --border-hairline-strong: rgba(20, 21, 24, 0.14);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 1px 0 0 rgba(255, 255, 255, 0.65);
  --shadow-convex: 0 2px 6px rgba(20, 21, 24, 0.04), 0 14px 32px rgba(20, 21, 24, 0.065);
  --shadow-floating: 0 4px 12px rgba(20, 21, 24, 0.06), 0 18px 40px rgba(20, 21, 24, 0.10);
  --shadow-concave: inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85);

  /* ==========================================================================
     1.5 Modular Spacing Rhythm (4px / 8px Base)
     ========================================================================== */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  /* ==========================================================================
     1.6 Mathematical Fluid Type Scale with clamp()
     ========================================================================== */
  --font-display: clamp(2.5rem, 5vw + 1rem, 4.25rem);      /* H1 */
  --font-h2:      clamp(1.875rem, 3vw + 0.75rem, 2.75rem); /* H2 */
  --font-h3:      clamp(1.375rem, 1.5vw + 0.75rem, 1.75rem); /* H3 */
  --font-lead:    clamp(1.1875rem, 0.8vw + 0.9rem, 1.375rem);
  --font-body:    clamp(1rem, 0.4vw + 0.9rem, 1.0625rem);
  --font-caption: 0.8125rem;

  /* ==========================================================================
     1.7 Concentric Radius Geometry (R_inner = max(4px, R_outer - pad))
     ========================================================================== */
  --radius-outer: 28px;
  --radius-card-pad: 10px;
  --radius-inner: calc(var(--radius-outer) - var(--radius-card-pad)); /* 18px */
  --radius-pill: 9999px;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg-main: #0b0d12;
    --bg-ambient-cool: rgba(130, 165, 235, 0.10);
    --bg-ambient-warm: rgba(243, 166, 120, 0.08);
    --bg-surface: rgba(24, 27, 34, 0.72);
    --bg-surface-elevated: rgba(34, 38, 48, 0.84);
    --bg-surface-recessed: rgba(0, 0, 0, 0.36);
    --bg-surface-warm: linear-gradient(145deg, rgba(243, 166, 120, 0.16), rgba(34, 38, 48, 0.82));
    --bg-overlay: rgba(11, 13, 18, 0.86);

    --text-primary: #f4f6fa;
    --text-secondary: #a7b0c0;
    --text-tertiary: #8792a5;

    --control-active-bg: #f4f6fa;
    --control-active-text: #141518;
    --accent: #60a5fa;
    --accent-hover: #93c5fd;
    --accent-text: #0b0d12;
    --accent-surface: rgba(96, 165, 250, 0.14);

    --border-hairline: rgba(244, 246, 250, 0.10);
    --border-hairline-strong: rgba(244, 246, 250, 0.18);
    --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08);
    --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.32), 0 18px 36px rgba(0, 0, 0, 0.42);
    --shadow-floating: 0 6px 16px rgba(0, 0, 0, 0.42), 0 22px 48px rgba(0, 0, 0, 0.56);
    --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.48), inset 0 -1px 0 rgba(255, 255, 255, 0.08);
  }
}

[data-theme="dark"] {
  --bg-main: #0b0d12;
  --bg-ambient-cool: rgba(130, 165, 235, 0.10);
  --bg-ambient-warm: rgba(243, 166, 120, 0.08);
  --bg-surface: rgba(24, 27, 34, 0.72);
  --bg-surface-elevated: rgba(34, 38, 48, 0.84);
  --bg-surface-recessed: rgba(0, 0, 0, 0.36);
  --bg-surface-warm: linear-gradient(145deg, rgba(243, 166, 120, 0.16), rgba(34, 38, 48, 0.82));
  --bg-overlay: rgba(11, 13, 18, 0.86);

  --text-primary: #f4f6fa;
  --text-secondary: #a7b0c0;
  --text-tertiary: #8792a5;

  --control-active-bg: #f4f6fa;
  --control-active-text: #141518;
  --accent: #60a5fa;
  --accent-hover: #93c5fd;
  --accent-text: #0b0d12;
  --accent-surface: rgba(96, 165, 250, 0.14);

  --border-hairline: rgba(244, 246, 250, 0.10);
  --border-hairline-strong: rgba(244, 246, 250, 0.18);
  --specular-rim: inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08);
  --shadow-convex: 0 4px 12px rgba(0, 0, 0, 0.32), 0 18px 36px rgba(0, 0, 0, 0.42);
  --shadow-floating: 0 6px 16px rgba(0, 0, 0, 0.42), 0 22px 48px rgba(0, 0, 0, 0.56);
  --shadow-concave: inset 1px 2px 5px rgba(0, 0, 0, 0.48), inset 0 -1px 0 rgba(255, 255, 255, 0.08);
}
```

---

## 2. Global 60-30-10 Color Rule

To guarantee that the site maintains a consistent personality from start to finish, the agent must apply the 60-30-10 rule on every page:

1. **60% Dominant (Ambient Canvas):** Alabaster/obsidian background (`--bg-main`), optionally enriched by two ultra-subtle atmospheric light veils (`--bg-ambient-cool` and `--bg-ambient-warm`, always `pointer-events: none` and low saturation).
2. **30% Secondary (Physical Glass & Relief):** Bento cards, floating headers, and containers using `--bg-surface`, `--bg-surface-elevated`, and `--bg-surface-recessed` with `--glass-blur`, `--specular-rim`, and `--shadow-convex`/`--shadow-concave`. At most **1 warm hero surface (`--bg-surface-warm`) per Bento grid** is permitted.
3. **10% Interactive Anchor & Accent:** Primary buttons and selected states use **Obsidian Pill Active** (`--control-active-bg` / `--control-active-text`); cobalt blue (`--accent`) is reserved strictly for inline links, trend metrics, and accessible focus rings. Using `--accent` as the background for entire sections is prohibited.

---

## 3. Law of Contrast & Ban on Hardcoded Colors

1. **Ban on Hardcoded Values:**
   Using raw hex codes (`color: #fff`, `background: #000`) directly inside component rules is strictly forbidden. Every element must consume the system's semantic tokens and support both `@media (prefers-color-scheme: dark)` and explicit `[data-theme="dark"]` / `[data-theme="light"]` overrides.
2. **WCAG 2.2 Level AA Compliance (Including Translucent Surfaces):**
   * Normal text: Minimum contrast ratio of **4.5:1** against its containing surface, verified against the worst-case backdrop behind `--bg-surface` and `--bg-surface-warm`.
   * Large text ($\ge 24\text{px}$ or $\ge 18.5\text{px}$ bold): Minimum contrast ratio of **3:1**.
   * Interactive controls and form borders: Minimum contrast ratio of **3:1** against the adjacent background.

---

## 4. Single Light-Source Physics, Optical Centering & Gestalt Lane Alignment

All components built with these tokens must follow the physical and optical rules detailed in `references/optical-craft-and-lighting.md`:

1. **Single Light Source (Top-Left):** Elevated (*convex*) surfaces combine `--specular-rim` with `--shadow-convex` or `--shadow-floating`; cavities and tracks (*concave*) use `--bg-surface-recessed` with `--shadow-concave`. Never mix light directions or emit saturated neon halos.
2. **Strict Concentric Radii:** Any child element inside a rounded container follows $R_{\text{inner}} = \max(4\text{px}, \, R_{\text{outer}} - \text{padding})$, expressed via `--radius-outer`, `--radius-card-pad`, and `--radius-inner`.
3. **Optical Centering of Asymmetric Icons:** Icons with greater visual mass on one side (*Play* triangle, directional arrows, chevrons inside circles or capsules) offset their position optically (`translateX(1px)` to `2px` or compensated `padding-left`) so they appear centered to the human eye.
4. **Lane Alignment & Gestalt Proximity:** Lists, tables, and control panels maintain consistent vertical lanes (icon, label, value, action), `gap_inner < gap_outer` (`8px–12px` vs. `20px–28px`), and strictly symmetrical padding across sibling controls.

---

## 5. Optical Centering & Balance Rule for Widescreen Displays (Ultra-Wide / 1440px+)

It is strictly forbidden to left-align narrow content blocks (`max-width: 800px`) without centering (`margin: 0 auto`), creating asymmetric voids or empty expanses that waste 50% of the screen on widescreen monitors.

1. **Mandatory Symmetric Centering:**
   * Every section with width-constrained content (forms, installation blocks, audit consoles, tables, and FAQs) must be optically centered with `margin-left: auto; margin-right: auto;`.
   * Section headings (`H2` + introductory paragraph) must be centered (`text-align: center; margin: 0 auto;`) whenever the content they introduce is symmetric or single-column.
2. **Footer Balance:**
   * The `footer` must implement a centered container (`max-width: 1280px; margin: 0 auto; width: 100%;`) that distributes credits and navigation links harmoniously, preventing content from being pinned into a corner.
