# Inventario de Componentes y Módulos Reutilizables

| Componente / Módulo | Ruta | Variantes / Alcance | Uso |
| :--- | :--- | :--- | :--- |
| **Sistema de Tokens Optical Craft** | `styles/anti-ai-reset-and-tokens.css` | Claro, Oscuro (`prefers-color-scheme` + `data-theme`), `prefers-reduced-transparency` | Compartido por `index.html`, `showcase.html`, `news.html` |
| **Cabecera Flotante + Drawer Móvil** | `styles/landing.css`, `scripts/landing.js`, `scripts/showcase.js`, `scripts/news.js` | Desktop (`>= 1280px`) y Drawer `< 880px` con Liquid Glass | Navegación unificada en las 3 páginas del showcase |
| **Motor Auditor Anti-AI (DOM + HTML + CSS + Deriva)** | `scripts/anti-ai-dom-auditor.js` | Navegador ESM, Node CLI (`audit-files.js`), Antigravity `PostToolUse` hook | `index.html`, `showcase.html`, CI y hooks |
| **Motor WCAG 2.2 AA Alpha-Compositing** | `scripts/lib/wcag-contrast.js` | Pure ESM (navegador + Node CLI) | `scripts/showcase.js` (Lab 5) y `scripts/audit-wcag.js` |
| **Auditor CLI de Archivos HTML/CSS** | `scripts/audit-files.js` | Texto humano y `--json`, opcional `--no-drift` | `npm run audit:files`, CI y validación local |
| **Auditor CLI WCAG 2.2 AA** | `scripts/audit-wcag.js` | Tokens CSS + Temas Antigravity JSON, `--json` | `npm run audit:wcag` y CI |
| **Validador Antigravity Native** | `scripts/validate-antigravity.js` | Manifiestos, skills, rules, subagente, temas y smoke tests de hooks | `npm run validate:antigravity` y CI |
| **Instalador Multi-Agente** | `scripts/install.js` | `--target antigravity|claude|cursor|codex|pi|all`, `--scope global|project`, `--init-memory` | Instalación local y scaffolding de memoria |
| **Hooks de Ciclo de Vida Antigravity** | `hooks.json`, `scripts/hooks/{session-start,post-tool-use,stop-gate}.js` | `SessionStart`, `PostToolUse`, `Stop` (camelCase JSON) | Plugin nativo Antigravity |
| **Subagente Auditor Independiente** | `agents/webatelier-auditor.md` | Solo lectura (`read_file`, `run_command`, `send_message`) | Invocable vía `invoke_subagent` en Antigravity |
| **Temas Antigravity Optical Craft** | `themes/webatelier-optical-{light,dark}.json` | Polaridad adaptativa Claro / Oscuro (WCAG 2.2 AA) | `/theme` en Antigravity CLI y App |
| **Escenario 3D Interactivo** | `scripts/landing-3d.js` | Three.js con selector de materiales y `dispose()` | Hero de `index.html` |
