# DESIGN-SPEC.md — Loupe v1.2.0 ("Complete Optical Suite & Full Liquid Glass Lab")

- **Active State:** `v1.2.0` ("Complete Optical Suite & Full Liquid Glass Lab") building on `v1.1.0` ("Industrial Ice-Glass & Liquid Lens Motion") + English-Primary Bilingual Localization (`EN / ES` top-header switcher) — see **PART H** through **PART K** below
- **Scope:** Architectural specification evolution (`v2.7.0 → v3.1.0 → Loupe v1.0.0 → Loupe v1.1.0 → Loupe v1.2.0`) incorporating the 7th official archetype **Industrial Ice-Glass**, the compositor-only **Liquid Lens Motion** system (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`), the **3D UI Material Bench**, deterministic `blur-budget` & `no-layout-morph-transition` rules, the English-primary web showcase & full English documentation with zero-dependency `EN / ES` switching (`scripts/loupe-i18n.js` + `scripts/i18n-es.js`), and the unified `1.2.0` Complete Optical Suite & Full Liquid Glass Lab.
- **Non-Negotiable Invariants:** Single `<nav>` in the DOM (`< 880px`), `blur-budget` (`<= 10` active `backdrop-filter: blur()` surfaces per view), `no-layout-morph-transition` (zero `width`/`height` animations on menus/popovers/pills/lenses), 100% parity across `styles/loupe-tokens.css`, `configs/theme.json`, and `themes/loupe-optical-{light,dark}.json`, WCAG 2.2 AA contrast (`>= 4.5:1`) across all states (including `--lens-surface`, `--pill-bg`/`--pill-text`, `--bg-surface-ice`, hover/copied, exception pills, and mid-scrim), `CLS = 0`, zero Dead UI, zero inline `style="..."`, and strict concentric radii.

---

## PART A — Skill Upgrade (`SKILL.md`, `references/`, `scripts/`)

### A.1 Reference Module: `references/optical-craft-and-lighting.md`
Defines 5 mandatory optical rules referenced from `SKILL.md` (Pillar 1, Phase 3, and Phase 5):

1. **Single Light Source Law (Physical Lighting):**
   - Every interface declares a single light direction (default: **top-left / soft zenith**).
   - **Prohibition of Impossible Neon Glow:** No opaque border or container may emit a diffuse outward chromatic halo contradicting material physics.
   - **Convex (elevated / buttons / cards / docks):** lit top-left rim (`inset 0 1px 0`) + multi-stop downward-right cast shadow.
   - **Concave (cavities / tracks / inputs / recessed dials):** inner top-left shadow (`inset`) + subtle bottom-right catch-light.

2. **Physical Liquid Glass (4 Mandatory Layers):**
   - Glass is never simulated by merely lowering `opacity`.
   - Every floating glass element combines:
     1. Translucent surface with `backdrop-filter: blur(20px–24px) saturate(165%)`.
     2. Top/left specular rim (`inset 0 1px 0 rgba(255,255,255,0.88)` light; `0.14` dark) + subtle external hairline.
     3. Subtle refraction / optical depth (directional internal veil or specular gradient conveying glass thickness).
     4. Soft multi-stop external elevation (`box-shadow`) separating the control from the canvas.
   - **Anti-AI Limit:** Reserved strictly for floating surfaces, key Bento cards, segmented controls, and docks; never applied indiscriminately without spatial hierarchy.

3. **Lane Alignment & Gestalt Grouping:**
   - Lists, tables, and settings panels enforce consistent vertical axes: icon lane, label lane, value lane, and action lane.
   - **Law of Proximity:** `inner_gap` (within a related group, e.g. `8px–12px`) must always be clearly smaller than `outer_gap` (between distinct groups, e.g. `20px–28px`).
   - **Spacing Symmetry:** Equal horizontal/vertical padding within a container and identical spacing between sibling controls and a centered action button.

4. **Optical Corrections (Visual Polish):**
   - **Strict Concentric Radii:** $R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - \text{padding})$. Applied rigorously across cards and sub-cards, floating bars and active tabs, modals and viewport edges.
   - **Entry Hierarchy:** Never flatten size and weight across title, primary datum, and metadata. The eye must identify the hero datum in `< 1` second.
   - **Optical Centering of Asymmetric Icons:** Icons whose visual mass leans to one side (*Play* triangle, directional arrows, chevrons inside circles) receive optical offset (`translateX(1px)` to `2px` or compensated padding) rather than raw bounding-box centering.

### A.2 Skill File Alignment
- **`references/design-brainstorming.md`:** Added the 5th archetype (**Luminous Atmospheric Glass**), 6th (**Spatial Studio Glass**), and 7th (**Industrial Ice-Glass**).
- **`references/anti-ai-design.md`:** Distinguishes artificial neon glow / flat opacity-only glass (forbidden) from directional physical relief and structured 4-layer Liquid Glass (approved).
- **`references/design-system.md` & `references/apple-design.md`:** Document convex/concave lighting tokens, *Obsidian Pill Active* contrast pairs, and optical centering rules.
- **`SKILL.md`:** Consolidates triggers and summaries for Optical Craft, Industrial Ice-Glass, and Liquid Lens Motion.
- **`scripts/loupe-auditor.js` & `scripts/test-auditor.js`:** Enforce deterministic neon-glow checks without false positives on neutral multi-stop ambient shadows.

---

## PART B — Showcase Baseline ("Luminous Atmospheric Glass + Obsidian Anchor", v2.7.0 Historical Baseline)

Established the 60-30-10 architectural canvas, 4-layer physical glass, solid high-contrast Obsidian Active Anchor (`#141518` / `#FFFFFF` in light mode; inverted in dark mode), single semantic accent, and concentric radii (`--radius-outer: 28px`, `--radius-card-pad: 10px`, `--radius-inner: 18px`). Later evolved in **PART H** (`v1.1.0`) to the cool glacial **Industrial Ice-Glass** palette (`#ECF1F6` / `#090C12`, zero warm/peach tints).

---

## PART C — Evolution v2.8.0 ("Antigravity Native & Automated Craft")

- **Compatibility:** Google Antigravity (App, CLI `agy`, IDE, Remote Agents) + 100% parity with Claude Code, Cursor, Codex, and Pi.
- **Components (migrated to the Loupe namespace):**
  1. **Multi-Provider Native Plugin & Autodiscovery:** `.antigravity-plugin/plugin.json`, `.agents/skills.json`, `.agents/agents.json`, `rules/AGENTS.md`, modular `skills/` (`loupe`, `loupe-audit`, `loupe-mem`), and root `SKILL.md` (`< 24 KB`, `description <= 1024` chars with negative triggers).
  2. **Lifecycle Hooks (`hooks.json`):** `SessionStart` (`scripts/hooks/session-start.js`), `PostToolUse` on `.html`/`.css` edits (`scripts/hooks/post-tool-use.js`), and loop-safe `Stop` (`scripts/hooks/stop-gate.js` with `continuationActive`).
  3. **Independent Auditor Subagent:** `agents/loupe-auditor.md` (`subagent: true`, strictly read-only profile).
  4. **Adaptive Official Themes (`/theme`):** `themes/loupe-optical-light.json` and `themes/loupe-optical-dark.json`, verified WCAG 2.2 AA.
  5. **Zero-Dependency CLI Auditors:** `scripts/audit-files.js`, `scripts/audit-wcag.js` + `scripts/lib/wcag-contrast.js`, `scripts/validate-antigravity.js`, and multi-agent installer `scripts/install.js`.
  6. **CSS Modern Baseline (2025/2026) & Memory Dogfooding:** Popover API, `<dialog>`, `@starting-style`, Anchor Positioning, Scroll-Driven Animations, `oklch()` with sRGB fallback, and live repo memory (`AGENTS.md`, `HANDOFF.md`, `docs/memory/`).

---

## PART D — Evolution v2.9.0 ("Spatial Studio Glass & Micro-Telemetry")

- **Dedicated Module `references/spatial-studio-glass.md`:**
  - **Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim:** fog-dissolved headers with `--horizon-scrim` guaranteeing WCAG 2.2 AA (`>= 4.5:1` text, `>= 3:1` controls).
  - **Zero-Dependency Micro-Telemetry (Native CSS/SVG):** dashed SVG trajectory arc with glass marker, continuous spectrum bar with glass thumb (`--thumb-pos`), high-contrast thin progress bar, and mixed number + unit typography (`tabular-nums`).
  - **Floating Capsule Docks & Icon Semantics:** Archetype A (*Capsule + Detached Circular FAB*) and Archetype B (*Elevated Center FAB Bar*), active solid fill vs. inactive `1.5px` stroke, `>= 44×44px` targets, single-DOM navigation.
  - **Media & Map Harmonization:** desaturated neutral map tokens (`--map-land`, `--map-water`, `--map-road`, `--map-pin`) with strict concentric radii.
- **Studio Floor 3D (`references/motion-3d.md`):** transparent WebGL stage (`alpha: true`) over `THREE.ShadowMaterial` with 2 floating Liquid Glass HUD callouts, `dispose()`, `IntersectionObserver`, and `prefers-reduced-motion`.
- **Interactive Lab (`showcase.html#lab-telemetry`):** live controls for AA scrim, SVG arc, spectral thumb, neutral map, and dock archetypes.

---

## PART E — Evolution v3.0.0 ("Unslop Edition — Product Craft & Subtractive Discipline")

### E.1 Anti-Slop Catalog (5 Categories — `references/anti-ai-design.md`)
Consolidates the 28 baseline AI fingerprints + 10 subtractive product-craft rules:
1. **Visual:** purple-blue gradients, `background-clip: text` on `H1–H6`, impossible neon glows, **#1 No colored left borders** (`border-left >= 3px` chromatic; `blockquote` and neutral `1px` timelines exempt), lone decorative serifs, emojis in headings, flat typography, opacity-only glass, and broken concentricity / `< 44px` targets.
2. **Copy & Density:** **#2 Delete extra text**, **#4 Write plain copy**, **#5 Critique it, then delete more** (2-round Subtractive Pass before Phase 9), **#6 Badges are for exceptions**, and em-dash overuse.
3. **Interaction & Flows:** **#3 Never nest modals**, **#8 Make the full row clickable** (forbid tiny `"View"`/`"Ver"` links), **#9 Study real apps** (honor proven conventions and muscle memory), zero cursor-chasing gimmicks, and zero Dead UI.
4. **Stability & Loading:** **#7 No layout shift (`CLS = 0`)** and **#10 Use one skeleton** (no premature empty-state flashes; one exact-geometry skeleton respecting `prefers-reduced-motion`).
5. **Architecture & Code:** no cloned 3-box rows, no `"AI-Powered"` badges above `H1`, no nested cards, no `<div>` soup, no clipped mobile headers (`< 880px`), zero cross-page drift, and zero builder residues.

### E.2 Automated Deterministic Rules (`scripts/loupe-auditor.js` + `scripts/test-auditor.js`)
`no-colored-left-border` (`HIGH`), `no-layout-shift-media` (`HIGH`), `no-nested-modals` (`CRITICAL_REJECT`), `badge-exception-only` (`HIGH`), `full-row-clickable` (`HIGH`), and `plain-ui-copy` (`HIGH` / `MEDIUM`).

---

## PART F — Evolution v3.1.0 ("Craft Revamp — 21 Root-Cause Audit Fixes")

### F.1 Canonical Single-`<nav>` Header (`< 880px` + `scripts/loupe-chrome.js`)
Grounded in `21ar/open-ui` `1379141033` (*Linear Issue Actions Popup*):
- **Single `<nav id="primary-nav" class="site-nav">` in the DOM** (zero duplicated `<nav class="mobile-nav">`).
- **6 top-level links in exact vertical DOM order:** `Architecture`, `Demos`, `Auditor`, `Quality`, `Lab`, `Changelog`.
- **Official `< 880px` breakpoint:** inline navigation on `>= 880px` with `EN | ES` language switcher, theme switcher (`Auto`/`Light`/`Dark`), text-size switcher (`A-`/`A`/`A+`), and `GitHub` CTA; dense accessible drawer (`--bg-drawer-surface`) positioned dynamically via `--header-height` on `< 880px`.
- **Accessibility & Persistence:** `nav.inert = true` + `aria-hidden="true"` when closed on mobile, real-DOM-order focus trap, `Escape`/outside-click/link-click dismissal with focus return to `#menu-toggle`, and `localStorage` persistence (`loupe-theme`, `loupe-font`, `loupe-lang`).

### F.2 Pruned 7-Section Landing Architecture (`index.html`)
1. **Hero + 3D UI Material Bench (`#hero`)**
2. **Architecture & Capabilities (`#architecture`)** — single asymmetric 8/4 + 4/8 Bento grid
3. **Interactive Demos (`#playground`)** — 2 WAI-ARIA tabs + Sliding Liquid Lens (`21ar/open-ui` `1188853640`)
4. **Live DOM Auditor (`#live-auditor`)** — SVG data URI slop simulation + live `document` audit (`0 Issues`)
5. **Technical Comparison & Verifiable Quality (`#quality`)** — comparison table, 3 CI-verified KPIs, `<details>` disclosure for all 18 QA dimensions, and 1 `AgentShield A+` badge
6. **Agent Prompt Cookbook (`#prompts`)** — 4 copy-ready prompts localized in EN/ES
7. **Quick Installation (`#install`)** — 4 copyable CLI blocks with `<p class="install-label">` and AA/AAA `.is-copied` feedback

### F.3 Strict Glass Budget, Concentric Radii & WCAG 2.2 AA
- **Hard `backdrop-filter: blur()` cap:** `<= 10` active floating surfaces per view.
- **Zero inline styles (`style="..."`):** 0 inline style attributes across `index.html`, `showcase.html`, and `news.html`.
- **Strict concentric radii (`R_inner = max(4px, R_outer - pad)`):** enforced deterministically via `audit-concentric`.

---

## PART G — Loupe v1.0.0 ("Precision Optical Instrument")

- **Canonical Identity:** **Loupe** (`solopez-pedro/Loupe`, `loupe-design`, plugin `loupe`, commands `/loupe`, `/loupe-audit`, `/loupe-mem`, read-only subagent `agents/loupe-auditor.md`, hooks `loupe-memory-check`, `loupe-edit-guard`, `loupe-stop-gate`).
- **Unified File Surface:** `styles/loupe-tokens.css`, `styles/loupe-chrome.css`, `scripts/loupe-chrome.js`, `scripts/loupe-auditor.js`, `scripts/loupe-overlay.js` (**Loupe Mode**), `scripts/audit-tokens.js`, `favicon.svg`, and unified `loupe-ignore` directives.
- **Capabilities:** live **Loupe Mode** overlay (`[data-loupe-toggle]` / `L`, `Esc` closes), 3-way token parity (`npm run audit:tokens`), deterministic `audit-concentric`, incremental `--changed` git-diff auditing, *Optical Padding Compensation*, *Calibrated Physical Easing*, and `--clean-legacy` migration cleanup.

---

## PART H — Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion")

- **Identity & Packages:** `loupe-design@1.1.0`, Antigravity plugin `loupe@1.1.0`, optimized `SKILL.md` (`< 16,000` bytes), `references/liquid-lens-motion.md`, and zero-dependency `scripts/liquid-lens.js`.
- **7th Official Archetype — Industrial Ice-Glass (Zero Warm or Peach Tints):**
  - **Light Mode (*Glacial Optics*):** canvas `#ECF1F6`, cool zenith mist `#DCE7F2` (`--bg-ambient-cool` + `--bg-ambient-frost`), matte machined aluminum `#F7F9FC`, glass `rgba(248, 251, 255, 0.72)`, hero glacial surface `--bg-surface-ice`, cold obsidian ink `#101522` / `#465164` / `#556277`, single optical accent `#1D5CE6`, semantics `#116932` (success), `#B91C1C` (danger), `#9A4408` (warning, `5.77:1` AA on `#ECF1F6`), concave monospace `.tech-chip` pills.
  - **Dark Mode (*Darkroom*):** canvas `#090C12`, solid surface `#111622`, smoked glass `rgba(20, 26, 38, 0.72)`, cool specular bezel `rgba(198, 222, 255, 0.16)`, ink `#F2F6FA` / `#A4B1C4` / `#8B99AF`, accent `#5EA0FF`.
  - **100% 3-Way Parity:** `styles/loupe-tokens.css` ↔ `configs/theme.json` ↔ `themes/loupe-optical-{light,dark}.json` verified by `npm run audit:tokens`.
- **Calibrated Motion & Lens Tokens:** `--spring-snappy`, `--spring-fluid`, `--duration-lens`, `--lens-blur`, `--lens-surface`, `--lens-specular`, `--lens-dispersion-border`, `--pill-bg`, `--pill-text`, with `@media (prefers-reduced-motion: reduce)` and `@media (prefers-reduced-transparency: reduce)` degradation.
- **Three Reusable *Liquid Lens Motion* Archetypes (`references/liquid-lens-motion.md`, `scripts/liquid-lens.js`):**
  1. **Sliding Liquid Lens** (`21ar/open-ui` `1188853640`): drag + keyboard, bounded *squash & stretch* (`<= 1.08 / >= 0.94`), progressive SVG refraction + `--lens-blur` fallback.
  2. **Morphing Glass Menu** (`21ar/open-ui` `1379141033`): FLIP + `clip-path` + `transform`, `>= 44×44px` full-row items, `Escape`/outside-click close with exact focus return.
  3. **Dynamic Pill / Action Toast** (`.loupe-dynamic-pill`): `transform` + `clip-path` + `opacity`, `aria-live="polite"`, `CLS = 0`.
- **3D *UI Material Bench* (`references/motion-3d.md`, `scripts/landing-3d.js`):** biconvex optical lens + machined ring on `THREE.ShadowMaterial`, 4 UI presets (*Optical Crystal*, *Glacial Glass*, *Fluid Gel*, *Cold Aluminum*), live `IOR`/`Diffusion`/`Light` controls, single static frame under reduced motion, and deterministic `dispose()` on `pagehide`.
- **New Deterministic Auditor Gates:** `blur-budget` (`<= 10` active blur surfaces) and `no-layout-morph-transition` (`width`/`height` transition ban), plus expanded WCAG 2.2 AA pairs in `scripts/audit-wcag.js`.

---

## PART I — English-Primary Bilingual Showcase & Complete English Documentation

- **Primary Language = English:**
  - All three showcase pages (`index.html`, `showcase.html`, `news.html`) are natively authored in English (`<html lang="en">`), including `<title>`, `<meta name="description">`, OpenGraph, Twitter Cards, Schema.org JSON-LD (`inLanguage: ["en", "es"]`), ARIA labels, section anchor IDs (`#architecture`, `#playground`, `#live-auditor`, `#quality`, `#prompts`, `#install`), prompts, and copy.
  - All repository documentation (`README.md`, `llms.txt`, `AGENTS.md`, `DESIGN-SPEC.md`, `HANDOFF.md`, `SKILL.md`, `skills/*/SKILL.md`, `.antigravity-plugin/plugin.json`, `docs/memory/*.md`, and all 19 `references/*.md` modules) is standardized in idiomatic technical English.
- **Top-Header `EN | ES` Toggle (`scripts/loupe-i18n.js` + `scripts/i18n-es.js`):**
  - Zero-dependency ESM i18n module mounted inside `scripts/loupe-chrome.js`.
  - Desktop/drawer concave segmented control (`.lang-switcher`, `EN | ES`) inside the single `<nav id="primary-nav">` + compact `44×44px` `#mobile-lang-btn` in `.header-actions-mobile` (`< 880px`), keeping zero DOM navigation duplication and zero horizontal overflow across `375px`, `880px`, `1120px`, and `1280px` in both languages.
  - Persists under `localStorage` key `loupe-lang` (with optional `?lang=en|es` query param override), captures original English DOM text losslessly via `WeakMap`, and dispatches `CustomEvent('loupe:langchange')` so all dynamic JS readouts, 3D captions/HUD, Live DOM Auditor output, all 8 Lab experiments, sliding Liquid Lens layout geometry, and Loupe Mode overlay update instantaneously with zero page reload and `CLS = 0`.

---

## PART J — Curated Animation Handbook Integration (208 MIT Techniques & Calibrated Primitives)

- **Source & Attribution:** Curated offline integration of [matinmonshizadeh/animation-handbook](https://github.com/matinmonshizadeh/animation-handbook) (**MIT License**, Matin Monshizadeh, 208 techniques across 7 categories) via `references/animation-handbook.md`, `scripts/animation-catalog.js`, and `scripts/loupe-motion.js` (zero external dependencies).
- **3-Tier Anti-Slop Classification (`scripts/animation-catalog.js`):**
  - **`approved` (`75` techniques):** Compositor-only, zero-slop, ready to adopt with `styles/loupe-tokens.css` and `prefers-reduced-motion: reduce` (`19` mapped directly to built-in Loupe JS primitives).
  - **`calibrate` (`109` techniques):** Permitted only after enforcing Loupe calibration rules (`no-layout-morph-transition`, `blur-budget <= 10`, `@media (hover: hover)`, `IntersectionObserver` off-screen pause, `dispose()` on `pagehide`, or AA contrast scrims).
  - **`blocked` (`24` techniques):** Rejected by default (`CRITICAL_REJECT`, Anti-Slop, WCAG 2.2/2.3.1), each linked to a non-blocked Loupe alternative and localized EN/ES prompt guidance.
- **Zero-Dependency Motion Primitives (`scripts/loupe-motion.js`):** `attachTactilePress` (`button-press-scale` with `pointercancel` & `blur` guards), `runFlipTransition` (`flip-technique` compositor-only WAAPI), `observeScrollReveal` (`stagger-reveal` capped delay), `animateCounter` (`counter-animation` with `tabular-nums`), `attachSwipeDismiss` (`swipe-to-dismiss` 1:1 Pointer Events + keyboard), `triggerErrorShake` (`error-shake` silenced on reduced motion), and `attachCopyMorph` (`copy-to-clipboard` with AA `.is-copied`).
- **Interactive Showcase Lab (`showcase.html#lab-handbook`):** Lab 8 provides a live calibrated primitives sandbox (Tactile Press, FLIP Reorder, Stagger Reveal, Counter, Swipe-to-Dismiss, Error Shake) plus an offline searchable/filterable explorer of all 208 techniques with EN/ES Loupe-calibrated prompt copy — built strictly on solid machined surfaces (0 new `backdrop-filter: blur()` rules to keep `blur-budget <= 10`).

---

## PART K — Loupe v1.2.0 ("Complete Optical Suite & Full Liquid Glass Lab")

- **Unified Release Identity:** Consolidates `package.json` (`loupe-design@1.2.0`), `.antigravity-plugin/plugin.json` (`loupe@1.2.0`), `scripts/validate-antigravity.js`, `AGENTS.md`, `rules/AGENTS.md`, all 4 `SKILL.md` surfaces, `agents/loupe-auditor.md`, `README.md`, `llms.txt`, and `DESIGN-SPEC.md` cleanly to `1.2.0` while preserving historical `v1.0.0` and `v1.1.0` lineage.
- **Complete Optical Suite & Full Liquid Glass Lab:** Expands the showcase lab and Liquid Lens motion engine on top of `v1.1.0` Industrial Ice-Glass tokens without breaking any existing non-negotiable invariant (`blur-budget <= 10`, `no-layout-morph-transition`, single-DOM `<nav>`, 100% 3-way token parity, WCAG 2.2 AA contrast in light & dark modes, `CLS = 0`, zero inline styles, and strict concentric radii).

