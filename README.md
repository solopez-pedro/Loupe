# Loupe · Complete Optical Suite & Full Liquid Glass Lab (v1.2.0)

[![GitHub Pages Live](https://img.shields.io/badge/Live%20Showcase-GitHub%20Pages-101522.svg)](https://solopez-pedro.github.io/Loupe/)
[![Optical Craft Lab](https://img.shields.io/badge/Interactive%20Lab-Industrial%20Ice--Glass-1D5CE6.svg)](https://solopez-pedro.github.io/Loupe/showcase.html)
[![Quality Gate](https://github.com/solopez-pedro/Loupe/actions/workflows/loupe-quality-gate.yml/badge.svg)](https://github.com/solopez-pedro/Loupe/actions/workflows/loupe-quality-gate.yml)
[![Deploy GitHub Pages](https://github.com/solopez-pedro/Loupe/actions/workflows/pages.yml/badge.svg)](https://github.com/solopez-pedro/Loupe/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/Version-1.2.0-101522.svg)](https://solopez-pedro.github.io/Loupe/news.html)
[![Antigravity Native](https://img.shields.io/badge/Antigravity-Native%20Plugin-1D5CE6.svg)](#installation-and-usage)
[![Accessibility: WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA%20%2F%20AAA-116932.svg)](https://solopez-pedro.github.io/Loupe/showcase.html#lab-wcag)
[![License: MIT](https://img.shields.io/badge/License-MIT-465164.svg)](LICENSE)

> **Live Website (EN primary · EN/ES toggle):** [https://solopez-pedro.github.io/Loupe/](https://solopez-pedro.github.io/Loupe/)  
> **Interactive Complete Optical Suite & Full Liquid Glass Lab:** [https://solopez-pedro.github.io/Loupe/showcase.html](https://solopez-pedro.github.io/Loupe/showcase.html)  
> **Release History:** [https://solopez-pedro.github.io/Loupe/news.html](https://solopez-pedro.github.io/Loupe/news.html)  
> **Repository:** [https://github.com/solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe) · **npm Package:** `loupe-design@1.2.0`  
> **Compatibility:** **Google Antigravity (Native Plugin: App, CLI `agy`, IDE, and Remote Agents)**, Claude Code, Cursor, Codex, Pi, and Agent Skills-compatible agents.

**Loupe v1.2.0 ("Complete Optical Suite & Full Liquid Glass Lab")** is a precision optical instrument for digital art direction and frontend engineering. It combines Apple HIG, Optical Craft, the 7th aesthetic archetype **Industrial Ice-Glass** (cool glacial palette with zero warm tints or neon), compositor-only **Liquid Lens Motion** (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`), a **3D UI Material Bench**, and Anti-Slop subtractive discipline backed by zero-dependency quality gates: live **Loupe Mode** (`scripts/loupe-overlay.js`), 3-way token parity (`npm run audit:tokens`), deterministic **`blur-budget` (`<= 10`)**, **`no-layout-morph-transition`**, concentric radii (`audit-concentric`) and incremental diff (`--changed`) auditing, single-DOM navigation (`scripts/loupe-chrome.js`), bilingual `EN / ES` showcase switching (`scripts/loupe-i18n.js`), and mathematical WCAG 2.2 AA contrast verification in light and dark modes.

---

## Quick Commands (`/loupe`, `/loupe-audit`, `/loupe-mem`)

Loupe is split into **3 modular skills** (each `< 16 KB` / `< 24 KB` with explicit *negative triggers*) and an **independent read-only auditor subagent**:

| Command / Agent | File | When to Use |
| :--- | :--- | :--- |
| **`/loupe`** | `SKILL.md` · `skills/loupe/SKILL.md` | Design, build, or redesign websites, landing pages, UI systems, or WordPress Block Themes following the 10-phase workflow (including **Industrial Ice-Glass** and **Liquid Lens Motion**) with a **Hard Gate** (`DESIGN-SPEC.md` approved before coding). |
| **`/loupe-audit`** | `skills/loupe-audit/SKILL.md` | Immediate surgical audit on existing projects (Anti-Slop, `blur-budget`, `no-layout-morph-transition`, `audit-concentric`, `npm run audit:tokens`, WCAG 2.2 AA, Dead UI, Input UX, and 18 QA dimensions) without brainstorming. |
| **`/loupe-mem`** | `skills/loupe-mem/SKILL.md` | Initialize or update persistent repository memory (`AGENTS.md`, append-only 6-field `HANDOFF.md`, `DESIGN-SPEC.md`, `docs/memory/`) and deliver plain-language final reports. |
| **`loupe-auditor`** | `agents/loupe-auditor.md` | Strictly **read-only** independent subagent (`view_file`, `run_command`, `send_message`) for impartial verification before delivery. |

---

## Capabilities in Loupe v1.2.0: Complete Optical Suite & Full Liquid Glass Lab

* **7th Official Archetype — Industrial Ice-Glass (`styles/loupe-tokens.css`, `references/design-brainstorming.md`):** complete migration to **Glacial Optics** (`#ECF1F6` canvas, `#DCE7F2` cool zenith mist, `#F7F9FC` matte aluminum, `#101522` cold obsidian, `#1D5CE6` single optical accent, zero warm/peach tints) and **Darkroom** (`#090C12` canvas, `#111622` surface, `#F2F6FA` ink, `#5EA0FF` accent), with concave monospace `.tech-chip` pills and 100% 3-way sync (`npm run audit:tokens`).
* **Liquid Lens Motion (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`):** 3 zero-dependency reusable archetypes strictly on the GPU compositor thread (`transform`, `clip-path`, `opacity`) calibrated with `--spring-snappy` / `--spring-fluid`:
  1. **Sliding Liquid Lens (Capsule Dock / Segmented Controls):** based on `21ar/open-ui` `1188853640` (*Perplexity Plan Tab Switcher*) with bounded *squash & stretch* (`<= 1.08 / >= 0.94`), progressive SVG refraction + `--lens-blur` fallback, and `--lens-dispersion-border` micro-dispersion strictly on the active rim.
  2. **Morphing Glass Menu (Button → Popover/Menu):** based on `21ar/open-ui` `1379141033` (*Linear Issue Actions Popup*) using FLIP + `clip-path`, `>= 44×44px` clickable rows, `Escape`/outside-click dismissal, and exact trigger focus restoration.
  3. **Dynamic Pill / Action Toast (`.loupe-dynamic-pill`):** anchored status capsule with `aria-live="polite"` and `CLS = 0`.
* **Two New Deterministic Auditor Rules (`scripts/loupe-auditor.js`, `scripts/audit-wcag.js`):**
  * **`blur-budget` (`HIGH`):** enforces `<= 10` active `backdrop-filter: blur()` surfaces per view across both CSS and live visible DOM.
  * **`no-layout-morph-transition` (`HIGH`):** forbids animating `width`/`height`/`min-*`/`max-*` on morphing menus, popovers, pills, lenses, drawers, or toasts.
  * **Expanded WCAG 2.2 AA Coverage:** verifies `Liquid Lens Active Ink`, `Morphing Glass Menu Primary Ink`, `Dynamic Pill / Action Toast`, and `--bg-surface-ice` in both modes.
* **3D UI Material Bench (`references/motion-3d.md`, `scripts/landing-3d.js`):** biconvex optical lens + machined bezel over `THREE.ShadowMaterial`, 4 UI-relevant material presets (*Optical Crystal*, *Glacial Glass*, *Fluid Gel*, *Cold Aluminum*), compact `IOR`, `Diffusion`, and `Light` controls, single static frame under `prefers-reduced-motion: reduce`, and deterministic `dispose()` on `pagehide`.
* **Curated Animation Handbook Library (`references/animation-handbook.md`, `scripts/animation-catalog.js`, `scripts/loupe-motion.js`):** offline zero-dependency index of all **208 MIT techniques** from [matinmonshizadeh/animation-handbook](https://github.com/matinmonshizadeh/animation-handbook) classified against Loupe rules (`75` approved, `109` calibrate, `24` Anti-Slop/WCAG blocked with approved alternatives) plus 7 compositor-only motion primitives (`attachTactilePress`, `runFlipTransition`, `observeScrollReveal`, `animateCounter`, `attachSwipeDismiss`, `triggerErrorShake`, `attachCopyMorph`) and an interactive explorer in `showcase.html#lab-handbook`.
* **English-Primary Bilingual Showcase (`scripts/loupe-i18n.js`, `scripts/i18n-es.js`):** English is the primary language across the website (`<html lang="en">`) and all documentation, with a top-header `EN | ES` toggle persisted in `localStorage` (`loupe-lang`) across `index.html`, `showcase.html`, and `news.html`.
* **Consolidated Optical Instrument (`v1.0.0` → `v1.1.0` → `v1.2.0`):** **Loupe Mode** (`scripts/loupe-overlay.js`), single-DOM chrome (`scripts/loupe-chrome.js`), `audit-concentric`, `--changed` incremental auditing, `hooks.json` (`SessionStart`, `PostToolUse`, `Stop`), and `loupe-ignore` exclusions.

---

## Industrial Ice-Glass Philosophy & Synced Palette (WCAG 2.2 AA)

All visual architecture follows [DESIGN-SPEC.md](DESIGN-SPEC.md), [references/optical-craft-and-lighting.md](references/optical-craft-and-lighting.md), and [references/liquid-lens-motion.md](references/liquid-lens-motion.md):

1. **60-30-10 Industrial Ice-Glass Color Rule:** 60% cool glacial canvas (`#ECF1F6`) / Darkroom (`#090C12`) with cool zenith mist `#DCE7F2` (zero warm or peach tints); 30% **4-layer physical Liquid Glass** (`blur-budget <= 10`) and solid machined surfaces (`#F7F9FC` / `#111622`); 10% **Cold Obsidian Anchor** (`#101522` / `#F7F9FC`, `> 16:1`) and single optical accent (`#1D5CE6` / `#5EA0FF`).
2. **Single Light Source (Top-Left):** convex surfaces use `--specular-rim` + downward-right multi-stop shadow; concave cavities and `.tech-chip` pills use `--shadow-concave`; impossible neon glows are deterministically blocked.
3. **Anti-Slop Subtractive Discipline ([references/anti-ai-design.md](references/anti-ai-design.md)):** 10 product rules across 5 categories (no colored left borders, 2-round Subtractive Pass, zero nested modals, plain copy, badges for exceptions only, `CLS = 0`, full-row clickable targets, *Study real apps*, and one exact skeleton).

| Role | CSS Token (`styles/loupe-tokens.css`) | Light Mode (*Glacial Optics*) | Dark Mode (*Darkroom*) | Verification (`npm run audit:wcag`) |
| :--- | :--- | :--- | :--- | :---: |
| **Canvas (60%)** | `--bg-main` | `#ecf1f6` | `#090c12` | Base |
| **Solid surface (30%)** | `--bg-surface-solid` | `#f7f9fc` | `#111622` | Surface |
| **Physical glass (30%)** | `--bg-surface` | `rgba(248, 251, 255, 0.72)` | `rgba(20, 26, 38, 0.72)` | Alpha-composited |
| **Primary ink** | `--text-primary` | `#101522` | `#f2f6fa` | WCAG AAA (`>= 14:1`) |
| **Secondary ink** | `--text-secondary` | `#465164` | `#a4b1c4` | WCAG AAA (`>= 7:1`) |
| **Tertiary ink** | `--text-tertiary` | `#556277` | `#8b99af` | WCAG AA (`>= 4.5:1`) |
| **Obsidian anchor (10%)** | `--control-active-bg` / `-text` | `#101522` / `#f7f9fc` | `#f2f6fa` / `#101522` | WCAG AAA (`> 16:1`) |
| **Single optical accent** | `--accent` / `--accent-text` | `#1d5ce6` / `#ffffff` | `#5ea0ff` / `#090c12` | WCAG AA / AAA |
| **Semantics** | `--success-solid` / `--danger-solid` / `--warning-solid` | `#116932` / `#b91c1c` / `#9a4408` | `#4ade80` / `#f87171` / `#fbbf24` | Verified AA/AAA |

---

## Installation and Usage

### 1. Google Antigravity (Native Plugin + Skills + Hooks + Subagent + Themes)

```bash
# Option A: Clone and install directly with the Antigravity CLI
git clone https://github.com/solopez-pedro/Loupe.git
agy plugin validate --strict ./Loupe
agy plugin install ./Loupe

# Option B: Zero-dependency multi-agent installer (includes CLI themes in ~/.gemini/antigravity-cli/themes/)
node Loupe/scripts/install.js --target antigravity --scope global

# Optional: install into a specific project and initialize persistent memory
node Loupe/scripts/install.js --target antigravity --scope project --dest ./my-project --init-memory
```

Once active in Antigravity, invoke `/loupe`, `/loupe-audit`, `/loupe-mem`, the `loupe-auditor` subagent, or apply the themes via `/theme` (`Loupe Optical Craft (Light)` / `Loupe Optical Craft (Dark)`).

### 2. Claude Code, Cursor, Codex, Pi & Open Ecosystems

```bash
# Claude Code (global)
git clone https://github.com/solopez-pedro/Loupe.git ~/.claude/skills/loupe

# Claude Code (project-local)
git clone https://github.com/solopez-pedro/Loupe.git .claude/skills/loupe

# Pi, Codex, Cursor & Open Agent Skills (~/.agents/skills)
git clone https://github.com/solopez-pedro/Loupe.git ~/.agents/skills/loupe

# Or install across all compatible environments at once
node Loupe/scripts/install.js --target all --scope global
```

### 3. Migrating from `web-atelier` (`--clean-legacy`)

If you previously installed an older version under the `web-atelier` name, the installer provides `--clean-legacy` to safely remove legacy directories, themes, and links when installing **Loupe v1.2.0**:

```bash
# Clean global migration in Antigravity (removes prior web-atelier paths and themes)
node Loupe/scripts/install.js --target antigravity --scope global --clean-legacy

# Clean migration across all installed agents (Claude Code, Cursor, Codex, Pi, Antigravity)
node Loupe/scripts/install.js --target all --scope global --clean-legacy
```

* In existing projects, update optional ignore directives to `<!-- loupe-ignore -->`, `/* loupe-ignore-start */` / `/* loupe-ignore-end */`, and `data-loupe-ignore="true"`, and chrome storage keys to `loupe-theme`, `loupe-font`, and `loupe-lang`.

### 4. Local Development & Quality Gates

```bash
npm test                         # Unit suite: Anti-Slop, concentric radii, blur-budget, no-layout-morph-transition, Input UX, drift & WCAG
npm run audit:files              # Full static audit of index.html, showcase.html, news.html, and styles/*.css
npm run audit:files -- --changed # Incremental audit on git-modified HTML/CSS files only
npm run audit:tokens             # 100% 3-way parity check across styles/loupe-tokens.css, configs/theme.json, and themes/
npm run audit:wcag               # Mathematical WCAG 2.2 AA contrast verification (Glacial Optics, Darkroom, Liquid Lens & themes)
npm run validate:antigravity     # Validates plugin.json (1.2.0), .agents/*.json, skills, rules, subagent, themes, and hooks
npm run audit:syntax             # JS syntax check across all scripts and hooks
npm run validate:theme-json      # Validates configs/theme.json (WordPress FSE v3)
npm run audit:screen             # Multi-viewport screen audit (Playwright if installed, or static fallback)
```

---

## Repository Structure

```text
Loupe/
├── .antigravity-plugin/
│   └── plugin.json                        # [v1.2.0] Native multi-provider Antigravity manifest (loupe)
├── .agents/
│   ├── skills.json                        # Workspace & Remote Agents skill autodiscovery
│   └── agents.json                        # Auditor subagent autodiscovery
├── agents/
│   └── loupe-auditor.md                   # [v1.2.0] Read-only independent subagent (view_file, Anti-Slop + blur/morph + concentric)
├── docs/memory/                           # Dogfooding: ADRs (incl. ADR-009), components, glossary, open questions, known issues
├── rules/
│   └── AGENTS.md                          # [v1.2.0] Active portable plugin guardrails (< 24 KB)
├── skills/
│   ├── loupe/SKILL.md                     # [v1.2.0] Full 10-phase workflow (/loupe)
│   ├── loupe-audit/SKILL.md               # [v1.2.0] Surgical audit without brainstorming (/loupe-audit)
│   └── loupe-mem/SKILL.md                 # [v1.2.0] Persistent memory & plain-language handoff (/loupe-mem)
├── themes/
│   ├── loupe-optical-light.json           # Antigravity Glacial Optics Light theme (WCAG AA)
│   └── loupe-optical-dark.json            # Antigravity Darkroom Dark theme (WCAG AA)
├── scripts/
│   ├── lib/wcag-contrast.js               # Shared WCAG 2.2 AA alpha-compositing engine (CLI + browser)
│   ├── hooks/{session-start,post-tool-use,stop-gate}.js  # Native Antigravity lifecycle hooks
│   ├── liquid-lens.js                     # [v1.1.0+] Zero-dependency Liquid Lens engine (Dock, Morphing Menu, Dynamic Pill)
│   ├── loupe-motion.js                    # [v1.1.0+] Zero-dependency calibrated motion primitives (Tactile Press, FLIP, Stagger, Counter, Swipe, Shake, Copy)
│   ├── animation-catalog.js               # [v1.1.0+] Offline 208-technique MIT Animation Handbook catalog (75 approved / 109 calibrate / 24 blocked)
│   ├── loupe-chrome.js                    # Single-DOM (<nav>) header, < 880px drawer, inert & localStorage
│   ├── loupe-i18n.js · i18n-es.js         # Zero-dependency EN-primary / ES-toggle bilingual i18n engine
│   ├── loupe-overlay.js                   # Loupe Mode: live interactive optical inspector overlay
│   ├── loupe-auditor.js                   # [v1.1.0+] Shared Anti-Slop + audit-concentric + blur-budget + no-layout-morph-transition engine
│   ├── audit-files.js                     # Static CLI HTML/CSS auditor (supports --changed)
│   ├── audit-tokens.js                    # 100% 3-way Industrial Ice-Glass token parity validator
│   ├── audit-wcag.js                      # [v1.1.0+] CLI WCAG 2.2 AA auditor (tokens, Liquid Lens, Dynamic Pill & themes)
│   ├── validate-antigravity.js            # Comprehensive Antigravity Native compatibility validator (1.2.0)
│   ├── install.js                         # Multi-agent installer (--init-memory, --clean-legacy)
│   ├── test-auditor.js                    # Unit test suite (npm test)
│   ├── audit-screen.js                    # Multi-viewport visual auditor (Playwright / static)
│   └── update-skill.js                    # Local updater with quality gates
├── references/                            # 20 progressive-disclosure English reference modules (incl. liquid-lens-motion.md & animation-handbook.md)
├── styles/
│   ├── loupe-tokens.css                   # Single source of truth for synced Industrial Ice-Glass light/dark tokens
│   ├── loupe-chrome.css                   # Shared single-DOM header, EN/ES toggle, .tech-chip & .loupe-dynamic-pill
│   └── {landing,showcase,news}.css        # Modular showcase styles (blur-budget <= 10, zero inline)
├── configs/theme.json                     # WordPress FSE v3 synced with styles/loupe-tokens.css
├── hooks.json                             # Hook configuration (loupe-memory-check, loupe-edit-guard, loupe-stop-gate)
├── favicon.svg                            # Vector optical emblem for Loupe
├── AGENTS.md                              # Operational repository contract & validation commands
├── HANDOFF.md                             # Append-only session log with 6 fixed fields
├── DESIGN-SPEC.md                         # Complete architectural specification (through PART K)
├── SKILL.md                               # Root entry point (< 16 KB, backward-compatible with Claude/Cursor/Codex/Pi)
├── llms.txt · robots.txt · sitemap.xml    # SEO/AEO/GEO/LLMO discovery files
├── index.html · showcase.html · news.html # English-primary showcase & interactive lab (EN/ES toggle) on GitHub Pages
└── package.json                           # loupe-design@1.2.0 manifest and quality scripts
```

---

## Origin, Attribution & License

**Loupe v1.2.0** evolves directly from **WebAtelier v2.6.0**, originally created by **[@BenjaminMurga](https://github.com/BenjaminMurga)**, and subsequent iterations (`v2.7.0`–`v3.1.0`, `Loupe v1.0.0`, and `Loupe v1.1.0`) maintained by **[@solopez-pedro](https://github.com/solopez-pedro)**. Its curated offline 208-technique motion catalog and calibrated primitives integrate concepts from **[Animation Handbook](https://github.com/matinmonshizadeh/animation-handbook)** by **[@matinmonshizadeh](https://github.com/matinmonshizadeh)** (MIT License). The [LICENSE](LICENSE) file (MIT License) is preserved intact and unaltered in full respect of original attribution.

* **Maintained by:** [@solopez-pedro](https://github.com/solopez-pedro)
* **Origin:** WebAtelier v2.6.0 by [@BenjaminMurga](https://github.com/BenjaminMurga)
* **Curated Motion Reference:** [Animation Handbook](https://github.com/matinmonshizadeh/animation-handbook) by [@matinmonshizadeh](https://github.com/matinmonshizadeh) (MIT License)
* **Repository:** [solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe)
* **License:** [MIT License](LICENSE)
