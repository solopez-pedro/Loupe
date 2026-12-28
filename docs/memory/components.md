# Inventario de Componentes y Módulos Reutilizables

| Componente / Módulo | Ruta | Variantes / Alcance | Uso |
| :--- | :--- | :--- | :--- |
| **Sistema de Tokens Optical Craft** | `styles/anti-ai-reset-and-tokens.css` | Claro, Oscuro (`prefers-color-scheme` + `data-theme`), `prefers-reduced-transparency` | Compartido por `index.html`, `showcase.html`, `news.html` |
| **Cabecera Flotante + Drawer Móvil** | `styles/landing.css`, `scripts/landing.js`, `scripts/showcase.js`, `scripts/news.js` | Desktop (`>= 1280px`) y Drawer `< 880px` con Liquid Glass | Navegación unificada en las 3 páginas del showcase |
| **Motor Auditor Anti-Slop v3.0 (DOM + HTML + CSS + Deriva)** | `scripts/anti-ai-dom-auditor.js` | Navegador ESM, Node CLI (`audit-files.js`), Antigravity `PostToolUse` hook; 28 huellas base + 6 checks v3.0 (`no-colored-left-border`, `no-layout-shift-media`, `no-nested-modals`, `badge-exception-only`, `full-row-clickable`, `plain-ui-copy`) | `index.html`, `showcase.html`, CI y hooks |
| **Motor WCAG 2.2 AA Alpha-Compositing** | `scripts/lib/wcag-contrast.js` | Pure ESM (navegador + Node CLI) | `scripts/showcase.js` (Lab 5) y `scripts/audit-wcag.js` |
| **Auditor CLI de Archivos HTML/CSS** | `scripts/audit-files.js` | Texto humano y `--json`, opcional `--no-drift` | `npm run audit:files`, CI y validación local |
| **Auditor CLI WCAG 2.2 AA** | `scripts/audit-wcag.js` | Tokens CSS + Temas Antigravity JSON, `--json` | `npm run audit:wcag` y CI |
| **Validador Antigravity Native** | `scripts/validate-antigravity.js` | Manifiestos, skills, rules, subagente, temas y smoke tests de hooks | `npm run validate:antigravity` y CI |
| **Instalador Multi-Agente** | `scripts/install.js` | `--target antigravity|claude|cursor|codex|pi|all`, `--scope global|project`, `--init-memory` | Instalación local y scaffolding de memoria |
| **Hooks de Ciclo de Vida Antigravity** | `hooks.json`, `scripts/hooks/{session-start,post-tool-use,stop-gate}.js` | `SessionStart`, `PostToolUse`, `Stop` (camelCase JSON) | Plugin nativo Antigravity |
| **Subagente Auditor Independiente** | `agents/webatelier-auditor.md` | Solo lectura (`read_file`, `run_command`, `send_message`) | Invocable vía `invoke_subagent` en Antigravity |
| **Temas Antigravity Optical Craft** | `themes/webatelier-optical-{light,dark}.json` | Polaridad adaptativa Claro / Oscuro (WCAG 2.2 AA) | `/theme` en Antigravity CLI y App |
| **Escenario 3D Studio Floor + Glass HUD** | `scripts/landing-3d.js`, `styles/landing.css`, `index.html` | Three.js `alpha: true` + `ShadowMaterial` sincronizado claro/oscuro, 2 callouts de vidrio y `dispose()` | Hero de `index.html` |
| **Laboratorio Spatial Studio Glass & Micro-Telemetry (Lab 6)** | `showcase.html#lab-telemetry`, `styles/showcase.css`, `scripts/showcase.js` | Horizon Dissolve + Contrast Scrim AA, arco SVG, espectro + glass thumb, barra fina, mini-mapa neutro concéntrico y docks Arquetipo A/B | Demostración viva v2.9.0 en `showcase.html` |
| **Demo Interactiva "UI Slop vs. Unslopped v3.0"** | `index.html#tab-unslop`, `styles/landing.css`, `scripts/landing.js` | Toggle slop vs. curado v3.0 (filas clickeables completas, chevron, divisores hairline y badge solo en excepción) | Playground interactivo en `index.html` |
| **Módulo de Referencia Spatial Studio Glass** | `references/spatial-studio-glass.md` | Patrones CSS/SVG cero-dependencias y checklist óptico | Cargado bajo demanda desde `SKILL.md` y `optical-craft-and-lighting.md` §8 |
