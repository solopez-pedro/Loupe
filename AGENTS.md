# AGENTS.md — Loupe Repository Contract

> **Repository:** `solopez-pedro/Loupe` · **npm Package:** `loupe-design` · **Active Version:** `1.2.0` ("Complete Optical Suite & Full Liquid Glass Lab")  
> **Compatibility:** Google Antigravity (App, CLI `agy`, IDE, Remote Agents), Claude Code, Cursor, Codex, and Pi.

---

## 1. Stack, Runtime & Package Manager
* **Runtime:** Node.js 20+ (ESM `"type": "module"`) and Bun-compatible (`bun.lock`).
* **Frontend Showcase:** Semantic HTML5 (`index.html`, `showcase.html`, `news.html`, `sitemap.xml`, `favicon.svg`) authored natively in **English** (`<html lang="en">`) with an interactive **EN / ES** top-header switcher, modular CSS without external frameworks (`styles/loupe-tokens.css` as the single source of truth for **Industrial Ice-Glass** tokens and `styles/loupe-chrome.css` for the shared header, `.tech-chip`, and `.loupe-dynamic-pill`), native JavaScript ES Modules (`scripts/`, including `scripts/loupe-chrome.js` for the single-`<nav>` header + `localStorage` persistence under `loupe-theme`, `loupe-font`, and `loupe-lang`, `scripts/loupe-i18n.js` + `scripts/i18n-es.js` for zero-dependency bilingual switching, `scripts/loupe-overlay.js` for interactive **Loupe Mode**, `scripts/liquid-lens.js` for the 3 *Liquid Lens* archetypes, `scripts/loupe-motion.js` for calibrated compositor-only primitives, and `scripts/animation-catalog.js` for the offline 208-technique MIT Animation Handbook catalog), and Three.js (ESM CDN in `scripts/landing-3d.js`, *UI Material Bench* pattern).
* **Dev Dependencies:** `playwright` only (optional for headless visual auditing and screenshots). All CLI auditors, hooks, `scripts/liquid-lens.js`, `scripts/loupe-motion.js`, `scripts/animation-catalog.js`, `scripts/loupe-i18n.js`, and the installer have **zero external dependencies**.

## 2. Mandatory Validation Commands
Always execute before declaring a unit of work complete or opening a PR:

```bash
npm test                     # Unit suite: Anti-Slop, concentric radii, blur-budget, no-layout-morph-transition, Input UX, drift & WCAG
npm run audit:files          # Real CLI audit of index.html, showcase.html, news.html, and styles/*.css (supports -- --changed)
npm run audit:tokens         # 100% parity across styles/loupe-tokens.css, configs/theme.json, and themes/loupe-optical-*.json
npm run audit:wcag           # Mathematical WCAG 2.2 AA/AAA verification with alpha compositing (Glacial Optics, Darkroom, Liquid Lens & themes)
npm run validate:antigravity # Validates plugin.json, .agents/*.json, skills (<24KB), rules, subagent, themes, and hooks
npm run audit:syntax         # JS syntax verification across all scripts and hooks
npm run validate:theme-json  # Validates configs/theme.json (WordPress FSE v3)
npm run audit:screen         # Multi-viewport audit (Playwright if installed, or static fallback)
```

## 3. Structure & Multi-Provider Compatibility Contracts
* **Preserve legacy compatibility:** root `SKILL.md` must remain fully functional for direct installs in Claude Code (`~/.claude/skills/loupe`), Cursor, Codex, and Pi (`~/.agents/skills/loupe`).
* **Native Antigravity Surface:**
  * `.antigravity-plugin/plugin.json` — multi-provider plugin manifest (`agy plugin install` / `agy plugin validate --strict`).
  * `.agents/skills.json` and `.agents/agents.json` — autodiscovery in workspaces and Remote Agents.
  * `skills/loupe/SKILL.md`, `skills/loupe-audit/SKILL.md`, `skills/loupe-mem/SKILL.md` — modular skills (`< 24,000` bytes each, `description <= 1,024` chars with negative triggers).
  * `agents/loupe-auditor.md` — strictly **read-only** independent auditor subagent.
  * `rules/AGENTS.md` — portable guardrails active when the plugin is enabled (`< 24,000` bytes).
  * `hooks.json` + `scripts/hooks/*.js` — `loupe-memory-check` (`SessionStart`), `loupe-edit-guard` (`PostToolUse`), and `loupe-stop-gate` (`Stop`) hooks under the strict camelCase JSON contract.
  * `themes/loupe-optical-{light,dark}.json` — adaptive light/dark themes 100% synced with `styles/loupe-tokens.css` and verified WCAG 2.2 AA.
* **Single Visual Source of Truth:** every color, radius, lighting, and typography token for the showcase lives in `styles/loupe-tokens.css`. Educational anti-pattern specimens (`.state-ai-bad`, `.mode-glow-bad`) must be explicitly delimited with `/* loupe-ignore-start */` and `/* loupe-ignore-end */` in CSS, and `<!-- loupe-ignore -->` or `data-loupe-ignore="true"` in HTML.

## 4. Protected Paths & Hygiene Rules
* Never commit credentials, tokens, temporary files, or `node_modules/`.
* Never duplicate WCAG contrast math outside `scripts/lib/wcag-contrast.js`.
* Never remove `.nojekyll` (required to serve files on GitHub Pages) or alter `LICENSE`.

## 5. Project Memory Protocol
Before writing code in this repository, read in fixed order:
1. `AGENTS.md`
2. Last 3 entries of `HANDOFF.md`
3. `DESIGN-SPEC.md`
4. `docs/memory/decisions.md`, `docs/memory/components.md`, `docs/memory/open-questions.md`, and `docs/memory/known-issues.md`

When closing each unit of work, append a new *append-only* entry with the 6 fixed fields in `HANDOFF.md` citing only commands actually executed.
