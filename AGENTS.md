# AGENTS.md — Contrato del Repositorio WebAtelier

> **Repositorio:** `solopez-pedro/WebAtelier` · **Versión activa:** `3.1.0` ("Craft Revamp — Verified Zero-Slop & Single-DOM Chrome")  
> **Compatibilidad:** Google Antigravity (App, CLI `agy`, IDE, Remote Agents), Claude Code, Cursor, Codex y Pi.

---

## 1. Stack, Runtime y Gestor de Paquetes
* **Runtime:** Node.js 20+ (ESM `"type": "module"`) y Bun compatible (`bun.lock`).
* **Frontend Showcase:** HTML5 semántico (`index.html`, `showcase.html`, `news.html`, `sitemap.xml`), CSS modular sin frameworks externos (`styles/anti-ai-reset-and-tokens.css` como única fuente de tokens), JavaScript ES Modules nativos (`scripts/`, incluido `scripts/site-chrome.js` para cabecera única `<nav>` + persistencia `localStorage`) y Three.js (CDN ESM en `scripts/landing-3d.js`).
* **Dependencias de desarrollo:** únicamente `playwright` (opcional para auditoría visual headless y capturas). Todos los auditores CLI, hooks y el instalador son **cero dependencias**.

## 2. Comandos Obligatorios de Validación
Ejecutar siempre antes de declarar una unidad de trabajo terminada o abrir un PR:

```bash
npm test                     # Suite unitaria del auditor Anti-AI, Input UX, CSS/HTML estático, deriva y WCAG
npm run audit:files          # Auditoría CLI real de index.html, showcase.html, news.html y styles/*.css
npm run audit:wcag           # Verificación matemática WCAG 2.2 AA/AAA con composición alpha (claro, oscuro y temas)
npm run validate:antigravity # Valida plugin.json, .agents/*.json, skills (<24KB), rules, subagente, temas y hooks
npm run audit:syntax         # Verificación de sintaxis JS de scripts y hooks
npm run validate:theme-json  # Valida configs/theme.json (WordPress FSE v3)
npm run audit:screen         # Auditoría multi-viewport (Playwright si está instalado, o fallback estático)
```

## 3. Estructura y Contratos de Compatibilidad Multi-Proveedor
* **No romper compatibilidad legacy:** `SKILL.md` en la raíz debe permanecer funcional para instalaciones directas de Claude Code (`~/.claude/skills/web-atelier`), Cursor, Codex y Pi (`~/.agents/skills/web-atelier`).
* **Superficie nativa de Antigravity:**
  * `.antigravity-plugin/plugin.json` — manifiesto multiproveedor del plugin (`agy plugin install` / `agy plugin validate --strict`).
  * `.agents/skills.json` y `.agents/agents.json` — autodescubrimiento en workspace y Remote Agents.
  * `skills/web-atelier/SKILL.md`, `skills/web-atelier-audit/SKILL.md`, `skills/web-atelier-memory/SKILL.md` — skills modulares (`< 24,000` bytes cada una, `description <= 1,024` caracteres con negative triggers).
  * `agents/webatelier-auditor.md` — subagente auditor independiente estrictamente de **solo lectura**.
  * `rules/AGENTS.md` — guardarraíles portables activos cuando el plugin está habilitado (`< 24,000` bytes).
  * `hooks.json` + `scripts/hooks/*.js` — hooks `SessionStart`, `PostToolUse` y `Stop` bajo contrato estricto camelCase JSON.
  * `themes/webatelier-optical-{light,dark}.json` — temas adaptativos claro/oscuro verificados WCAG 2.2 AA.
* **Única fuente de verdad visual:** todo token de color, radio, iluminación y tipografía de la web showcase vive en `styles/anti-ai-reset-and-tokens.css`. Los especímenes educativos de antipatrones (`.state-ai-bad`, `.mode-glow-bad`) deben quedar delimitados explícitamente con `/* webatelier-audit-ignore-start */` y `/* webatelier-audit-ignore-end */`.

## 4. Rutas Protegidas y Reglas de Higiene
* No subir credenciales, tokens, archivos temporales ni `node_modules/`.
* No duplicar la matemática de contraste WCAG fuera de `scripts/lib/wcag-contrast.js`.
* No eliminar `.nojekyll` (necesario para servir archivos en GitHub Pages).

## 5. Protocolo de Memoria del Proyecto
Antes de escribir código en este repositorio, leer en orden fijo:
1. `AGENTS.md`
2. Últimas 3 entradas de `HANDOFF.md`
3. `DESIGN-SPEC.md`
4. `docs/memory/decisions.md`, `docs/memory/components.md`, `docs/memory/open-questions.md` y `docs/memory/known-issues.md`

Al cerrar cada unidad de trabajo, registrar una nueva entrada *append-only* con los 6 campos fijos en `HANDOFF.md` citando solo comandos realmente ejecutados.
