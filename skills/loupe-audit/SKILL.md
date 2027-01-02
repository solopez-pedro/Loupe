---
name: loupe-audit
description: >-
  Surgical Loupe v1.2.0 quality audit for existing websites and UI codebases.
  Checks the Anti-Slop catalog, single-DOM nav, inline drift, concentric radii
  (audit-concentric), blur-budget (<=10 blur surfaces), no-layout-morph-transition,
  token parity (audit:tokens), Industrial Ice-Glass & Optical Craft lighting,
  WCAG 2.2 AA alpha-composited contrast, Dead UI, visual drift, Input UX, and 18
  QA dimensions without brainstorming. Use when the user asks to audit, review,
  QA, or find Anti-AI / accessibility issues in an existing web project. Don't
  use for greenfield site design, visual brainstorming, or project memory setup
  (use loupe or loupe-mem).
version: 1.2.0
author: solopez-pedro
license: MIT
---

# SKILL: Loupe Audit (`/loupe-audit`)

Surgical, deterministic audit for existing web projects (**Loupe v1.2.0 — Complete Optical Suite & Full Liquid Glass Lab**). **Skips Phase 1 brainstorming** and proceeds straight to automated inspection, optical/semantic review, and an actionable report.

## 1. Run Deterministic Gates (First)

1. **Static HTML/CSS, Anti-Slop, concentric radii, blur, morph & cross-page drift audit:**
   * Inside the Loupe repository: `npm run audit:files`
   * **Incremental branch/PR audit (`--changed`):** `npm run audit:files -- --changed` (or `node <loupe-path>/scripts/audit-files.js --changed`) to audit only `.html`/`.css` files modified in `git diff` without slowing down large repositories.
   * On external projects: `node <loupe-path>/scripts/audit-files.js <files-or-directory>`
   * Automatically checks: gradients/`background-clip: text` on `H1–H6`, emojis in headings, `"AI-Powered"` badges, impossible neon glows, dead `href="#"` / `javascript:void(0)` links, nested cards, `input[type="number"]` on currency/quantities, destructive example `value`s, `100vh` without `100dvh`, `:hover` without `@media (hover: hover)`, motion without `prefers-reduced-motion`, cross-page token drift, **single-DOM navigation**, **zero inline `style="..."` attributes**, **`blur-budget`** (`<= 10` active `backdrop-filter: blur()` surfaces per view in CSS and live DOM), **`no-layout-morph-transition`** (zero `width`/`height` animations on menus, popovers, pills, drawers, or lenses), **concentric radii (`audit-concentric`)**, and automated **Anti-Slop rules**: `no-colored-left-border`, `no-layout-shift-media` (`CLS = 0`), `no-nested-modals`, `badge-exception-only`, `full-row-clickable`, and `plain-ui-copy`.
   * Explicit exclusions permitted only for educational specimens: `<!-- loupe-ignore -->`, `/* loupe-ignore-start */` … `/* loupe-ignore-end */`, and `data-loupe-ignore="true"`.
2. **Multi-Surface Token Parity (`npm run audit:tokens`):**
   * Run `npm run audit:tokens` (or `node <loupe-path>/scripts/audit-tokens.js`) to verify 100% synchronization across `styles/loupe-tokens.css`, `configs/theme.json`, and `themes/loupe-optical-{light,dark}.json`.
3. **Mathematical WCAG 2.2 AA Contrast (with alpha compositing):**
   * Run `npm run audit:wcag` or `node <loupe-path>/scripts/audit-wcag.js <tokens.css>` to certify light mode (*Glacial Optics*), dark mode (*Darkroom*), component pairs (`--lens-surface`, Morphing Glass Menu, Dynamic Pill `--pill-bg`/`--pill-text`, `--bg-surface-ice`, exception pills, `.is-copied`, `--text-tertiary`), and top/mid *Atmospheric Contrast Scrim* (`>= 4.5:1` text, `>= 3:1` UI).
4. **Multi-Viewport Visual Inspection + Loupe Mode (Dual Flow):**
   * **In Antigravity:** delegate to the **native Browser subagent** to open the URL or local preview at 4 viewports (`375px`, `414px`, `768px`, `1280px`), verify zero horizontal scroll, `>= 44×44px` touch targets, computed styles, and `:focus-visible` states, and enable **Loupe Mode** (`scripts/loupe-overlay.js`) to inspect concentric radii (`R_ext - pad = R_in`, `±2px`), touch hitboxes (`< 44×44px`), and Gestalt lanes visually.
   * **In CI or other agents:** run `node <loupe-path>/scripts/audit-screen.js <target>`.

## 2. Independent & Semantic Review (Subagent / Manual)

* In Antigravity, when changes span multiple screens, invoke the read-only `loupe-auditor` subagent for impartial verification without modifying files.
* Manually evaluate semantic Anti-Slop rules that cannot be reduced to regex:
  * **#2 Delete extra text & #5 Critique it, then delete more (2-Round Subtractive Pass):** catch obvious subtitles, redundant helper copy, filler greetings, vanity KPIs, and blocks that fail to justify their space.
  * **#9 Study real apps:** verify checkout, tables, inboxes, and settings honor proven conventions and user muscle memory (including `21ar/open-ui` invariants `1188853640` and `1379141033`).
  * **#10 Use one skeleton:** verify async loads never flash premature empty states and render one exact-geometry skeleton respecting `prefers-reduced-motion`.
* Consult detailed criteria on demand:
  * `../../references/anti-ai-design.md` (5-category Anti-Slop Catalog)
  * `../../references/optical-craft-and-lighting.md` (single light source, Industrial Ice-Glass, 4-layer Liquid Glass, concentric radii, optical padding compensation, calibrated physical easing, Gestalt lanes, optical centering)
  * `../../references/liquid-lens-motion.md` (Sliding Liquid Lens, Morphing Glass Menu FLIP/`clip-path`, Dynamic Pill `CLS = 0`, `blur-budget`, `no-layout-morph-transition`, and `scripts/liquid-lens.js` API)
  * `../../references/spatial-studio-glass.md` (Atmospheric Contrast Scrim `>= 4.5:1`, CSS/SVG Micro-Telemetry, Floating Capsule Docks, map harmonization)
  * `../../references/input-ux.md` (live thousands formatting, non-destructive placeholders)
  * `../../references/quality-assurance.md` (18-dimension rubric and `CRITICAL_REJECT`)

## 3. Audit Report Rules

* **Zero invented metrics:** explicitly separate *Verified Checks* (real commands and outputs) from *Pending Live Server/Browser Checks*.
* **Clear prioritization:** sort findings by severity (`CRITICAL_REJECT` → `HIGH` → `MEDIUM`), including `file:line`, violated rule, and root-cause remediation.
* **Do not edit files** unless the user explicitly asked to audit **and fix**.
