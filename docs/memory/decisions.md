# Architectural Decisions (Lightweight ADRs)

### ADR-001 · Optical Craft & Luminous Glass Archetype with Single Token Source
- **Date:** 2026-12-26
- **Status:** accepted
- **Context:** The showcase pages needed to faithfully reflect the single-light-source physical lighting philosophy, 4-layer Liquid Glass, and zero cross-page visual drift.
- **Decision:** Consolidate all light/dark tokens, concentric radii (`28px / 10px -> 18px`), and Anti-AI guardrails in a single canonical token sheet shared by `index.html`, `showcase.html`, and `news.html` (now `styles/loupe-tokens.css`).
- **Consequences:** Zero visual drift across pages; every chromatic adjustment propagates automatically and can be audited deterministically.
- **Alternatives discarded:** Duplicating CSS variables per page or introducing an external CSS preprocessor/framework.

### ADR-002 · `.antigravity-plugin/plugin.json` Manifest & Multi-Provider Coexistence
- **Date:** 2026-12-26
- **Status:** accepted
- **Context:** The project needed full Google Antigravity support (plugins, hooks, subagents, themes, Remote Agents) without breaking existing Claude Code, Cursor, Codex, or Pi installs that expect root `SKILL.md`.
- **Decision:** Use `.antigravity-plugin/plugin.json`, `.agents/skills.json`, and `.agents/agents.json` alongside modular `skills/` (`loupe`, `loupe-audit`, `loupe-mem`), while keeping an optimized `SKILL.md` at the repository root.
- **Consequences:** Zero collision with `.claude-plugin/` or `.cursor-plugin/`, native autodiscovery in Antigravity App/CLI/Remote Agents, and 100% backward compatibility for direct clones.
- **Alternatives discarded:** Moving `SKILL.md` out of the root (would break direct clones) or maintaining a separate repository for Antigravity (would cause drift).

### ADR-003 · Zero-Dependency Shared Static Engine for CLI, Browser & Hooks
- **Date:** 2026-12-26
- **Status:** accepted
- **Context:** The DOM auditor originally ran only in browser/mocks and WCAG math was duplicated inside `scripts/showcase.js`, preventing real file validation in CI and `PostToolUse` hooks.
- **Decision:** Extract alpha-compositing WCAG math to `scripts/lib/wcag-contrast.js` (pure ESM) and add `auditCssSource`, `auditHtmlSource`, and `auditCrossPageVisualDrift` to the shared auditor (`scripts/loupe-auditor.js`), consumed by `scripts/audit-files.js`, `scripts/audit-wcag.js`, `scripts/hooks/post-tool-use.js`, and `scripts/showcase.js`.
- **Consequences:** One zero-dependency source of truth; CI, browser live audits, and Antigravity hooks run identical rules in milliseconds.
- **Alternatives discarded:** Adding heavy dependencies like JSDOM/PostCSS/Stylelint that would complicate lightweight skill installs.

### ADR-004 · Dedicated `references/spatial-studio-glass.md` Module & Studio Floor 3D
- **Date:** 2026-12-28
- **Status:** accepted
- **Context:** v2.9.0 added four advanced spatial patterns (*Atmospheric Horizon Dissolve + Contrast Scrim*, *Zero-Dependency Micro-Telemetry*, *Floating Capsule Docks*, and *Media & Map Harmonization*) plus *Studio Floor 3D*. Inlining the full spec inside `SKILL.md` would inflate the token budget.
- **Decision:** Create `references/spatial-studio-glass.md` linked from `references/optical-craft-and-lighting.md` (§8) and `SKILL.md`, centralize the new tokens in the canonical token sheet audited by `scripts/audit-wcag.js`, and evolve `#hero-3d-stage` to `THREE.ShadowMaterial` over a studio floor with 2 floating glass HUD callouts.
- **Consequences:** On-demand modular loading, `SKILL.md` remains well under 16 KB, zero cross-page drift, and automated mathematical verification of the *Atmospheric Contrast Scrim* in CI.
- **Alternatives discarded:** Pulling in external charting libraries (`Chart.js`/`D3`) for micro-telemetry or hardcoding literal colors in `styles/showcase.css`.

### ADR-005 · 5-Category Anti-Slop Catalog, 6 Deterministic Rules & Real Showcase Dogfooding
- **Date:** 2026-12-28
- **Status:** accepted
- **Context:** Beyond the 28 visual AI fingerprints, product-craft slop (colored left borders, extra text, nested modals, normal-status badges on every row, layout shifts, non-clickable rows, promotional copy, ignoring real-app conventions, fragmented skeletons) needed deterministic enforcement without false positives on `blockquote` or neutral `1px` timelines.
- **Decision:** Reorganize `references/anti-ai-design.md` into 5 categories (Visual, Copy & Density, Interaction & Flows, Stability & Loading, Architecture & Code), integrate *Study real apps* and the 2-round Subtractive Pass into `SKILL.md`, add 6 deterministic checks (`no-colored-left-border`, `no-layout-shift-media`, `no-nested-modals`, `badge-exception-only`, `full-row-clickable`, `plain-ui-copy`) with unit tests, and apply real dogfooding to the showcase.
- **Consequences:** Identical checks run in live DOM, CLI (`npm run audit:files`), `PostToolUse` hook, and GitHub Actions with zero external dependencies and zero false positives on the repo itself.
- **Alternatives discarded:** Leaving the 10 rules as manual prose only or introducing external npm linters.

### ADR-006 · Craft Revamp v3.1.0: Single-DOM Chrome, `blur-budget <= 10`, Blindspot Closure & `view_file` Subagent Tool
- **Date:** 2026-12-28
- **Status:** accepted
- **Context:** A comprehensive audit uncovered 21 root-cause defects: duplicated desktop/mobile `<nav>` without `inert`, >10 simultaneous `backdrop-filter: blur()` surfaces, inline `style="..."` drift, uncovered WCAG AA component pairs, duplicated theme/drawer scripts across pages, and invalid `read_file` tool declaration in the auditor subagent.
- **Decision:**
  1. Centralize the header into a **single `<nav id="primary-nav">`** in the DOM via `scripts/loupe-chrome.js` (`< 880px` drawer with `inert`, real-DOM focus trap, dynamic `--header-height`, and `localStorage` persistence).
  2. Enforce a hard cap of **`<= 10` active `backdrop-filter: blur()` surfaces** per view, zero inline `style="..."`, and strict concentric radii.
  3. Close auditor blindspots in `scripts/audit-wcag.js` and `scripts/loupe-auditor.js` (`single-dom-nav`, `no-inline-literal-color`, `valid-label-for`), and add `sitemap.xml`.
  4. Enable native `view_file` (keeping a strictly read-only profile) in `agents/loupe-auditor.md`.
- **Consequences:** Single maintenance point for navigation, theme, and accessibility across all 3 pages; zero CI/hook false negatives; lower mobile GPU overhead.
- **Alternatives discarded:** Keeping a duplicated `<nav class="mobile-nav">` hidden via `display: none`, patching colors inline, or loosening auditor thresholds.

### ADR-007 · Rebrand to Loupe v1.0.0 ("Precision Optical Instrument") & Optical Patch
- **Date:** 2026-12-29
- **Status:** accepted
- **Context:** After evolving from WebAtelier `v2.6.0` (originally by `@BenjaminMurga`, preserving `LICENSE` intact) through `v3.1.0`, the project established a distinct optical-precision identity. Legacy filenames (`anti-ai-reset-and-tokens.css`, `anti-ai-dom-auditor.js`, `site-chrome.js`) and long slash commands (`/web-atelier*`) introduced brand friction and drift risk.
- **Decision:**
  1. Rebrand public identity, npm package, and Antigravity plugin to **Loupe `v1.0.0`** (`solopez-pedro/Loupe`, `loupe-design`, plugin `loupe`, commands `/loupe`, `/loupe-audit`, `/loupe-mem`, read-only subagent `agents/loupe-auditor.md`, and hooks `loupe-memory-check`, `loupe-edit-guard`, `loupe-stop-gate`).
  2. Unify file and contract naming: `styles/loupe-tokens.css`, `styles/loupe-chrome.css`, `scripts/loupe-chrome.js`, `scripts/loupe-auditor.js`, `scripts/loupe-overlay.js`, `scripts/audit-tokens.js`, `favicon.svg`, `loupe-ignore` directives, and `loupe-theme` / `loupe-font` keys.
  3. Ship the Optical Precision Patch: live **Loupe Mode** overlay, 3-way token parity gate (`npm run audit:tokens`), `audit-concentric`, incremental `--changed` auditing, `--clean-legacy` migration cleanup, *Optical Padding Compensation*, and *Calibrated Physical Easing*.
- **Consequences:** Zero chromatic drift across web, WordPress FSE, and Antigravity themes; shorter slash commands; clean migration path; full MIT license and historical attribution preserved.
- **Alternatives discarded:** Maintaining dual branding permanently or duplicating skills under both prefixes.

### ADR-008 · Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion"): Glacial Palette, Liquid Lens Archetypes & `blur-budget` / `no-layout-morph-transition`
- **Date:** 2026-12-29
- **Status:** accepted
- **Context:** The `v1.0.0` palette still included warm/peach tints (`--bg-ambient-warm`, `--bg-surface-warm`) and lacked a reusable zero-dependency motion engine for optical micro-interactions or deterministic enforcement of GPU blur budgets and reflow-free morph transitions.
- **Decision:**
  1. **Industrial Ice-Glass Palette (7th official archetype, zero warm/peach tints):** migrate `styles/loupe-tokens.css`, `configs/theme.json`, and `themes/loupe-optical-{light,dark}.json` with 100% 3-way parity to **Glacial Optics** (`#ECF1F6` / `#F7F9FC` / `#101522` / `#1D5CE6`, `#9A4408` AA warning) and **Darkroom** (`#090C12` / `#111622` / `#F2F6FA` / `#5EA0FF`), adding calibrated motion and lens tokens (`--spring-snappy`, `--spring-fluid`, `--duration-lens`, `--lens-*`, `--pill-*`, `--bg-surface-ice`).
  2. **Liquid Lens Motion (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`):** ship a zero-dependency ESM module with 3 compositor-only archetypes aligned with `21ar/open-ui` (`1188853640` and `1379141033`): *Sliding Liquid Lens*, *Morphing Glass Menu*, and *Dynamic Pill / Action Toast*.
  3. **Two new deterministic auditor rules:** `blur-budget` (`<= 10` active blur surfaces) and `no-layout-morph-transition` (no `width`/`height` animations on morphing components), plus expanded WCAG 2.2 AA pairs in `scripts/audit-wcag.js`.
  4. **3D UI Material Bench (`references/motion-3d.md`):** biconvex lens + machined ring on `THREE.ShadowMaterial`, 4 UI presets (*Optical Crystal*, *Glacial Glass*, *Fluid Gel*, *Cold Aluminum*), `IOR`/`Diffusion`/`Light` controls, static reduced-motion frame, and `pagehide` VRAM disposal.
- **Consequences:** Coherent cool optical identity auditable across 3 surfaces; reusable 60 fps compositor-only micro-interactions; deterministic blocking of blur excess and layout-reflow morphs in CLI, hooks, and CI.
- **Alternatives discarded:** External animation libraries (`framer-motion`, `floating-ui`) or `width`/`height` CSS transitions.

### ADR-009 · English-Primary Website & Full English Documentation with Zero-Dependency `EN / ES` Switcher
- **Date:** 2026-12-30
- **Status:** accepted
- **Context:** Loupe (`loupe-design`) targets a global developer audience across Google Antigravity, Claude Code, Cursor, Codex, and Pi, while retaining Spanish-speaking users. Previously, the showcase HTML and almost all documentation (`README.md`, `SKILL.md`, `references/*.md`, `docs/memory/`) were written in Spanish.
- **Decision:**
  1. Author `index.html`, `showcase.html`, and `news.html` natively in **English** (`<html lang="en">`, English meta/OG/JSON-LD, clean English anchor IDs `#architecture`, `#playground`, `#live-auditor`, `#quality`, `#prompts`, `#install`) so search engines, LLMs, screen readers, and no-JS visitors receive English as the primary language.
  2. Add a zero-dependency client-side i18n engine (`scripts/loupe-i18n.js` + `scripts/i18n-es.js`) wired into `scripts/loupe-chrome.js` with a top-header `EN | ES` segmented toggle (`.lang-switcher` inside the single `<nav>` + compact `44×44px` `#mobile-lang-btn` on `< 880px`), persisting preference in `localStorage` (`loupe-lang`), capturing original English DOM values losslessly via `WeakMap`, and dispatching `loupe:langchange` so all interactive JS modules (`landing.js`, `landing-3d.js`, `showcase.js`, `loupe-overlay.js`) re-render dynamic readouts and recalibrate Sliding Liquid Lens layouts live with `CLS = 0`.
  3. Translate all repository documentation (`README.md`, `llms.txt`, `AGENTS.md`, `DESIGN-SPEC.md`, `HANDOFF.md`, `SKILL.md`, `skills/*/SKILL.md`, `.antigravity-plugin/plugin.json`, `docs/memory/*.md`, and all 19 `references/*.md` files) into idiomatic technical English while keeping `SKILL.md` under 16 KB and preserving every technical identifier, code block, and quality gate.
- **Consequences:** Single set of HTML files with zero cross-page visual drift, instant lossless EN/ES switching across all 3 pages, zero external dependencies, and 100% English documentation parity across all agent ecosystems.
- **Alternatives discarded:** Duplicating separate `/es/*.html` trees (doubles maintenance surface and introduces cross-page drift risk) or adopting an external i18n build framework (violates Loupe's zero-dependency architecture).

### ADR-010 · Curated Offline Animation Handbook Integration (208 MIT Techniques & Calibrated Primitives)
- **Date:** 2027-01-01
- **Status:** accepted
- **Context:** Integrating `matinmonshizadeh/animation-handbook` (MIT License, 208 vanilla HTML/CSS/JS animation techniques across 7 categories) directly by vendoring 208 raw demo HTML pages would bloat the plugin, break Loupe's static HTML/CSS auditors, and expose Anti-Slop techniques (neon glows, cursor followers, heading gradients, photosensitive flashes) without guardrails.
- **Decision:**
  1. Ship a zero-dependency, isomorphic ESM offline catalog (`scripts/animation-catalog.js`, usable in Node CLI via `npm run catalog` and in browser ES modules) indexing all **208 MIT techniques** with explicit attribution and classifying every slug into 3 Loupe tiers: **`approved` (`75`)**, **`calibrate` (`109`)**, and **`blocked` (`24`, each mapped to a non-blocked approved alternative)**, plus EN/ES calibrated prompt generation (`buildLoupeAnimationPrompt`).
  2. Document the lookup, Anti-Slop rejection table, and calibration checklist in `references/animation-handbook.md` (loaded on demand from `SKILL.md` and `skills/loupe/SKILL.md`, keeping both under the 16 KB budget) and validate presence in `scripts/validate-antigravity.js`.
  3. Ship 7 reusable zero-dependency compositor-only primitives in `scripts/loupe-motion.js` (`attachTactilePress`, `runFlipTransition`, `observeScrollReveal`, `animateCounter`, `attachSwipeDismiss`, `triggerErrorShake`, `attachCopyMorph`) covering 19 catalog techniques alongside `scripts/liquid-lens.js`, with `pointercancel`/`blur` guards, `aria-hidden`/`inert` dismissal, `prefers-reduced-motion` safety, and deterministic cleanup.
  4. Add **Lab 8 (`showcase.html#lab-handbook`)** on strictly solid machined surfaces (`0` new `backdrop-filter: blur()` rules to preserve `blur-budget <= 10`, flattened explorer inside `.lab-shell` to preserve strict concentric radii) with full EN/ES localization.
- **Consequences:** Agents and developers get offline-first access to all 208 MIT techniques filtered automatically by Loupe's Anti-Slop and WCAG rules, reusable 60 fps compositor-only primitives, zero external dependencies, and 100% passing CLI/WCAG/concentric/Antigravity gates.
- **Alternatives discarded:** Vendoring 208 raw HTML demo files into the repository or relying solely on online GitHub API lookups (would fail in offline environments).
