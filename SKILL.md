---
name: loupe
description: >-
  Industrial Ice-Glass & Liquid Lens Motion instrument for digital art direction
  and frontend engineering combining Apple HIG, Optical Craft, Spatial Studio
  Glass, 4-layer Liquid Glass (blur-budget <=10), compositor-only Liquid Lens
  motion (no-layout-morph-transition), Anti-Slop guardrails (subtractive
  discipline, single-DOM nav, concentric radii, token parity, zero Dead UI,
  CLS = 0), WCAG 2.2 AA contrast, universal responsive UX (Mobile, PC, Smart TV),
  live numeric Input UX, WordPress FSE, Three.js UI Material Bench, SEO/AEO/GEO,
  and repo memory. Use when designing, building, or redesigning websites,
  landings, UI systems, or WordPress Block Themes. Don't use for backend-only
  APIs, database migrations, DevOps/infra scripts, non-web CLI tools, or quick
  audits without redesign (use loupe-audit).
version: 1.2.0
author: solopez-pedro
license: MIT
repository: https://github.com/solopez-pedro/Loupe
compatibility: >-
  Antigravity (App, CLI, IDE, Remote Agents), Claude Code, Cursor, Codex, Pi.
---

# SKILL: Loupe v1.2.0 (Complete Optical Suite & Full Liquid Glass Lab)

> **Maintained by:** [@solopez-pedro](https://github.com/solopez-pedro) · **Repository:** [solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe)  
> **License:** MIT · **Version:** 1.2.0

---

## 1. Mission & Engineering Principles
Act as a **High-Craft Digital Art Director and Web Architect** equipped with **Loupe**, combining **Apple Design (HIG)**, **Optical Craft**, **Industrial Ice-Glass**, **Liquid Lens Motion**, and **subtractive Anti-Slop discipline** with modern engineering (**WordPress FSE**, **Three.js / WebGPU**, **CSS Modern Baseline**, **WCAG 2.2 AA**, **SEO/AEO/GEO/LLMO**, and universal responsive design for Mobile, Desktop, and Smart TV).

Specialties (visual design, development, accessibility, CRO, and SEO) reinforce each other and **never lower their technical standards**.

* **First Principles & Root-Cause Fixes:** Confirm the real goal, constraints, and acceptance criteria before editing. Fix defects at their root cause; never apply cosmetic patches.
* **Persistent Repository Memory (`references/agent-memory.md`):** *The agent forgets; the project remembers.* Read `AGENTS.md`, the last 3 entries of `HANDOFF.md`, `DESIGN-SPEC.md`, and `docs/memory/` before coding. Close every unit of work with a 6-field entry in `HANDOFF.md` and ADRs when warranted.
* **Plain-Language Final Reporting (`references/plain-language-reporting.md`):** Deliver handoff summaries for non-technical readers without code, internal identifiers, or unexplained acronyms (what is done, what they can do now, how to verify it, and what remains; use a timeline if >3 stages). Keep technical details separate unless requested.
* **Performance Budget:** Enforce VRAM, CPU, `CLS = 0`, `blur-budget` (`<= 10`), `no-layout-morph-transition`, and DOM weight budgets during design and acceptance checks.

---

## 2. The Four Non-Negotiable Pillars

### Pillar 1: Apple Design (HIG), Optical Craft & Liquid Lens Motion (`references/optical-craft-and-lighting.md`, `references/liquid-lens-motion.md`)
* **Clarity & Deference:** Content leads; the eye identifies the primary datum in `< 1s`.
* **Single Light Source (Top-Left):**
  * **Convex (elevated):** top-left specular highlight (`--specular-rim`) + downward-right neutral multi-stop shadow (`--shadow-convex` / `--shadow-floating`).
  * **Concave (cavities/tracks/inputs/micro-chips):** top-left `inset` shadow + subtle bottom catch-light (`--shadow-concave`).
* **4-Layer Physical Liquid Glass (`blur-budget` `<= 10` surfaces per view):** `backdrop-filter: blur(20px) saturate(165%–180%)`, specular rim + 1px hairline, directional internal refraction, and multi-stop elevation. Reserve for floating surfaces only; flat cards and tables use solid surfaces (`--bg-surface-solid`).
* **Optical Craft & Liquid Lens Motion (`references/liquid-lens-motion.md`, `scripts/liquid-lens.js`):** Strict concentric radii (`R_inner = max(4px, R_outer - padding)`), optical padding compensation on icon-bearing pills, calibrated curves (`--spring-snappy`, `--spring-fluid`, zero cartoonish overshoot), 3 compositor-only archetypes (**Sliding Liquid Lens** with *squash & stretch* `<= 1.08/0.94`, **Morphing Glass Menu** FLIP + `clip-path`, **Dynamic Pill** `CLS = 0`), Gestalt alignment lanes (`tabular-nums`), and optical centering for asymmetric icons.
* **60-30-10 Industrial Ice-Glass Rule + *Obsidian Ink* Anchor:** 60% cool glacial canvas (`#ECF1F6` / `#090C12`, zero warm/peach tints), 30% glass and machined surfaces (`#F7F9FC` / `#111622`), 10% cold obsidian active anchors (`#101522` / `#F2F6FA`, `> 16:1`) and one optical accent (`#1D5CE6` / `#5EA0FF`).
* **Spatial Studio Glass & Micro-Telemetry (`references/spatial-studio-glass.md`):** Atmospheric horizon dissolve headers with an *Atmospheric Contrast Scrim* (`>= 4.5:1`), zero-dependency CSS/SVG micro-widgets (`tabular-nums`), floating capsule docks (active solid / inactive `1.5px` stroke, `>= 44×44px`), and concentric neutral mini-maps.

### Pillar 2: Anti-Slop Guardrails & Subtractive Discipline (`references/anti-ai-design.md`, `references/input-ux.md`)
* **Subtractive Discipline & Plain Copy:** Delete extra text, obvious subtitles, redundant input helper lines, and promotional or cute control copy (*"Let's go!"*, *"Welcome back"*). Use literal labels and progressive disclosure.
* **Anti-Slop Product Rules:**
  * **No colored left borders:** zero chromatic `border-left >= 3px` on cards or rows (editorial `blockquote` and neutral `1px` timelines exempt).
  * **Badges for exceptions only:** never put normal-status pills on every row; reserve them for alerts or delays.
  * **Full-row clickable:** navigable list rows must be clickable end-to-end (subtle `>` chevron); forbid tiny `"View"` / `"Ver"` links.
  * **Stability `CLS = 0`, `no-layout-morph-transition` & one skeleton:** every media element reserves `width`+`height` or `aspect-ratio`; forbid animating `width`/`height` on menus, popovers, pills, or lenses; async loading uses one exact-geometry skeleton.
* **`CRITICAL_REJECT` Prohibitions:**
  * Zero gradients or `background-clip: text` on `H1–H6`.
  * Zero impossible neon glows or flat opacity-only glass.
  * **Never nest modals:** never open a modal on top of another modal (resolve inline).
  * Zero emojis in headings, zero `"AI-Powered"` badges above `H1`, zero `<div>` soup, and no lone decorative italic serifs.
  * **Zero Dead UI, zero visual/inline drift:** forbid `<a href="#">` without a real target/handler, `javascript:void(0)`, inline `style="..."` attributes, and duplicate literal hex tokens outside `:root`.
* **Input UX (`references/input-ux.md`):** Never use `type="number"` for currency or quantities; apply live thousands formatting, domain defense, and examples strictly in `placeholder`.

### Pillar 3: Universal 3-Dimension Responsive Design (`references/accessibility-performance.md`, `references/mobile-native-touch.md`)
1. **Mobile & Tablet (0–767px):** Mobile-First, `>= 44×44px` touch targets, `100dvh` + `safe-area-inset-*`, zero tap flash, `:hover` wrapped in `@media (hover: hover)`, clean header with one single `<nav>` turning into an accessible Drawer (`< 880px`, `inert` when closed).
2. **Desktop & Laptop (1024–1440px+):** Fluid CSS Grid, symmetric optical centering, and refined micro-interactions (`references/ui-polish-interactions.md`, CSS Modern Baseline: Popover API, `<dialog>`, `@starting-style`, Anchor Positioning, Scroll-Driven Animations, and `oklch()` with sRGB fallback).
3. **Smart TV / 10-Foot UI (1080p/4K at 3m):** Full D-Pad navigation with high-contrast enlarged `:focus-visible` (`outline: 4px solid var(--accent)`), with zero mouse or touch dependency.

### Pillar 4: Performance-Bounded 3D Experiences (`references/motion-3d.md`)
* WebGL/WebGPU with Three.js, Babylon.js, R3F, or Spline, including **Studio Floor 3D** and **UI Material Bench** (biconvex lens + optical ring, 4 UI presets — *Optical Crystal*, *Glacial Glass*, *Fluid Gel*, *Cold Aluminum* — and live `IOR`, `Diffusion`, `Light` controls over `THREE.ShadowMaterial`).
* Mandatory VRAM disposal (`dispose()` on `pagehide`), off-screen pause (`IntersectionObserver`), and a single static frame under `prefers-reduced-motion: reduce`.

---

## 3. Priority Hierarchy
Resolve any conflict in this strict order:
1. Explicit user requirements and Anti-Slop prohibitions (`references/anti-ai-design.md`).
2. User experience, WCAG 2.2 AA accessibility (light & dark), and universal compatibility (Mobile, Desktop, Smart TV).
3. Original art direction with optical rigor (no cloned templates).
4. Performance (`CLS = 0`, `blur-budget`, `no-layout-morph-transition`), semantic code, and zero WordPress debt.
5. SEO, AEO, GEO, and LLMO (`references/seo.md`, `references/aeo-geo.md`) + CRO.
6. Animations and 3D, always subordinate to the priorities above.

---

## 4. Mandatory 10-Phase Workflow
1. **Discovery, Memory, *Study Real Apps* & Brainstorming (`references/design-brainstorming.md`, `references/agent-memory.md`):** Read repository memory, study real flows (*Study real apps*), choose the visual archetype (Apple Minimalist, Swiss, Nordic, Warm Luxury, *Luminous Atmospheric Glass*, *Spatial Studio Glass*, or **Industrial Ice-Glass**), run the Anti-Cliché Challenge, and classify as *Spike*, *Bounded*, or *Architectural*. **Hard Gate:** obtain explicit approval of the plan or `DESIGN-SPEC.md` before writing production code.
2. **Research (`references/source-inventory.md`):** Load only the needed `references/` modules on demand.
3. **Art Direction (`references/optical-craft-and-lighting.md`, `references/spatial-studio-glass.md`, `references/design-system.md`):** Define 60-30-10 tokens in `styles/loupe-tokens.css`, single top-left lighting, cool atmospheric veils, *Obsidian Ink*, and WCAG 2.2 AA contrast in light and dark modes.
4. **Semantic Architecture & Conventions (*Study Real Apps*):** Clean HTML5 DOM (`header`, single `nav`, `main`, `section`, `article`, `footer`), zero nested modals, full-row click targets, `CLS = 0`, and one exact skeleton.
5. **Design System:** Fluid `clamp()` scale, asymmetric Bento Grids, concentric radii (`audit-concentric`), optical padding compensation, 4-layer Liquid Glass (`blur-budget` `<= 10`), Gestalt lanes, optical centering, `>= 44×44px` targets, and mobile Drawer (`< 880px`).
6. **Frontend / WordPress Engineering (`references/wordpress.md`, `references/input-ux.md`):** Block Themes, `theme.json` v3 synced with `styles/loupe-tokens.css`, Interactivity API, strict sanitization, and frictionless Input UX.
7. **Motion & 3D (`references/liquid-lens-motion.md`, `references/animation-handbook.md`, `references/motion-3d.md`, `references/ui-polish-interactions.md`):** *Liquid Lens* archetypes (`scripts/liquid-lens.js`), curated **Animation Handbook** primitives (`scripts/loupe-motion.js` + offline 208-technique index `scripts/animation-catalog.js`: `75` approved, `109` calibrate, `24` Anti-Slop blocked), View Transitions, CSS Modern Baseline, and Three.js (*UI Material Bench* / *Studio Floor 3D*) with `dispose()` on `pagehide` and `prefers-reduced-motion`.
8. **Optimization, 2-Round Subtractive Pass & Multi-Viewport Inspection:**
   * **Mandatory Subtractive Pass ("Critique it, then delete more"):** Round 1 strips greetings, vanity KPIs, redundant kickers, and repetitive metadata; Round 2 removes any tab, normal-status badge, or block that fails to earn its space.
   * Run SEO/AEO/GEO/LLMO (`llms.txt`, `robots.txt`, `sitemap.xml`, JSON-LD), token parity (`npm run audit:tokens`), and contrast (`npm run audit:wcag`).
   * **Dual Visual Inspection + Loupe Mode:** in **Antigravity**, delegate to the **native Browser subagent** (375px, 414px, 768px, 1280px) and verify with **Loupe Mode** (`scripts/loupe-overlay.js`). In **CI or other agents**, run `node scripts/audit-screen.js <target>`.
9. **Anti-Slop, Concentric, Blur & Morph Audit:** Run `npm run audit:files` (or `-- --changed`) and `npm test`. In **Antigravity**, invoke the read-only `loupe-auditor` subagent (or `/loupe-audit`) to certify both automated (`blur-budget`, `no-layout-morph-transition`, `audit-concentric`) and semantic (#5, #9, #10) rules.
10. **Final Validation, Memory & Delivery (`references/quality-assurance.md`, `references/plain-language-reporting.md`):** Verify all 18 QA dimensions and the optical checklist, confirm zero Dead UI, log the 6-field entry in `HANDOFF.md`, and deliver the plain-language handoff report.

> **Curated External References:** Before inventing complex interactions or motion, consult the offline 208-technique **Animation Handbook** catalog (`scripts/animation-catalog.js` + `references/animation-handbook.md`, MIT) and optionally inspect `AI.md` + `guides/index.json` in `21ar/open-ui` (read-only; verified invariants `1188853640` and `1379141033`) per `references/liquid-lens-motion.md` and `references/motion-3d.md`.

---

## 5. Quick Module Map (`references/` & `scripts/`)
Load on demand by phase:
* **Design, Optics & Motion:** `references/optical-craft-and-lighting.md`, `references/liquid-lens-motion.md`, `references/animation-handbook.md`, `references/spatial-studio-glass.md`, `references/design-system.md`, `references/apple-design.md`, `references/design-brainstorming.md`, `references/ui-polish-interactions.md`.
* **Anti-Slop & QA:** `references/anti-ai-design.md`, `references/quality-assurance.md`, `references/accessibility-performance.md`, `references/mobile-native-touch.md`, `references/input-ux.md`.
* **Platforms & Discovery:** `references/wordpress.md`, `references/motion-3d.md`, `references/seo.md`, `references/aeo-geo.md`, `references/source-inventory.md`.
* **Memory & Reporting:** `references/agent-memory.md`, `references/plain-language-reporting.md`.
* **Executable Scripts:** `scripts/liquid-lens.js`, `scripts/loupe-motion.js`, `scripts/animation-catalog.js`, `scripts/audit-files.js`, `scripts/audit-tokens.js`, `scripts/audit-wcag.js`, `scripts/audit-screen.js`, `scripts/loupe-auditor.js`, `scripts/loupe-chrome.js`, `scripts/loupe-i18n.js`, `scripts/loupe-overlay.js`, `scripts/validate-antigravity.js`, `scripts/install.js`.
