# AGENTS.md — Contrato del Repositorio Loupe

> **Repositorio:** `solopez-pedro/Loupe` · **Paquete npm:** `loupe-design` · **Versión activa:** `1.1.0` ("Industrial Ice-Glass & Liquid Lens Motion")  
> **Compatibilidad:** Google Antigravity (App, CLI `agy`, IDE, Remote Agents), Claude Code, Cursor, Codex y Pi.

---

## 1. Stack, Runtime y Gestor de Paquetes
* **Runtime:** Node.js 20+ (ESM `"type": "module"`) y Bun compatible (`bun.lock`).
* **Frontend Showcase:** HTML5 semántico (`index.html`, `showcase.html`, `news.html`, `sitemap.xml`, `favicon.svg`), CSS modular sin frameworks externos (`styles/loupe-tokens.css` como única fuente de tokens **Industrial Ice-Glass** y `styles/loupe-chrome.css` para la cabecera compartida, `.tech-chip` y `.loupe-dynamic-pill`), JavaScript ES Modules nativos (`scripts/`, incluido `scripts/loupe-chrome.js` para cabecera única `<nav>` + persistencia `localStorage` bajo `loupe-theme` y `loupe-font`, `scripts/loupe-overlay.js` para el Modo Lupa interactivo y `scripts/liquid-lens.js` para los 3 arquetipos *Liquid Lens*) y Three.js (CDN ESM en `scripts/landing-3d.js`, patrón *UI Material Bench*).
* **Dependencias de desarrollo:** únicamente `playwright` (opcional para auditoría visual headless y capturas). Todos los auditores CLI, hooks, `scripts/liquid-lens.js` y el instalador son **cero dependencias**.

## 2. Comandos Obligatorios de Validación
Ejecutar siempre antes de declarar una unidad de trabajo terminada o abrir un PR:

```bash
npm test                     # Suite unitaria Anti-Slop, concéntricos, blur-budget, no-layout-morph-transition, Input UX, deriva y WCAG
npm run audit:files          # Auditoría CLI real de index.html, showcase.html, news.html y styles/*.css (admite -- --changed)
npm run audit:tokens         # Paridad 100% entre styles/loupe-tokens.css, configs/theme.json y themes/loupe-optical-*.json
npm run audit:wcag           # Verificación matemática WCAG 2.2 AA/AAA con composición alpha (Óptica Glacial, Cámara Oscura, Liquid Lens y temas)
npm run validate:antigravity # Valida plugin.json, .agents/*.json, skills (<24KB), rules, subagente, temas y hooks
npm run audit:syntax         # Verificación de sintaxis JS de scripts y hooks
npm run validate:theme-json  # Valida configs/theme.json (WordPress FSE v3)
npm run audit:screen         # Auditoría multi-viewport (Playwright si está instalado, o fallback estático)
```

## 3. Estructura y Contratos de Compatibilidad Multi-Proveedor
* **No romper compatibilidad legacy:** `SKILL.md` en la raíz debe permanecer funcional para instalaciones directas de Claude Code (`~/.claude/skills/loupe`), Cursor, Codex y Pi (`~/.agents/skills/loupe`).
* **Superficie nativa de Antigravity:**
  * `.antigravity-plugin/plugin.json` — manifiesto multiproveedor del plugin (`agy plugin install` / `agy plugin validate --strict`).
  * `.agents/skills.json` y `.agents/agents.json` — autodescubrimiento en workspace y Remote Agents.
  * `skills/loupe/SKILL.md`, `skills/loupe-audit/SKILL.md`, `skills/loupe-mem/SKILL.md` — skills modulares (`< 24,000` bytes cada una, `description <= 1,024` caracteres con negative triggers).
  * `agents/loupe-auditor.md` — subagente auditor independiente estrictamente de **solo lectura**.
  * `rules/AGENTS.md` — guardarraíles portables activos cuando el plugin está habilitado (`< 24,000` bytes).
  * `hooks.json` + `scripts/hooks/*.js` — hooks `loupe-memory-check` (`SessionStart`), `loupe-edit-guard` (`PostToolUse`) y `loupe-stop-gate` (`Stop`) bajo contrato estricto camelCase JSON.
  * `themes/loupe-optical-{light,dark}.json` — temas adaptativos claro/oscuro sincronizados 100% con `styles/loupe-tokens.css` y verificados WCAG 2.2 AA.
* **Única fuente de verdad visual:** todo token de color, radio, iluminación y tipografía de la web showcase vive en `styles/loupe-tokens.css`. Los especímenes educativos de antipatrones (`.state-ai-bad`, `.mode-glow-bad`) deben quedar delimitados explícitamente con `/* loupe-ignore-start */` y `/* loupe-ignore-end */` en CSS, `<!-- loupe-ignore -->` o `data-loupe-ignore="true"` en HTML.

## 4. Rutas Protegidas y Reglas de Higiene
* No subir credenciales, tokens, archivos temporales ni `node_modules/`.
* No duplicar la matemática de contraste WCAG fuera de `scripts/lib/wcag-contrast.js`.
* No eliminar `.nojekyll` (necesario para servir archivos en GitHub Pages) ni alterar `LICENSE`.

## 5. Protocolo de Memoria del Proyecto
Antes de escribir código en este repositorio, leer en orden fijo:
1. `AGENTS.md`
2. Últimas 3 entradas de `HANDOFF.md`
3. `DESIGN-SPEC.md`
4. `docs/memory/decisions.md`, `docs/memory/components.md`, `docs/memory/open-questions.md` y `docs/memory/known-issues.md`

Al cerrar cada unidad de trabajo, registrar una nueva entrada *append-only* con los 6 campos fijos en `HANDOFF.md` citando solo comandos realmente ejecutados.
