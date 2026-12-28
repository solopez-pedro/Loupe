# Decisiones Arquitectónicas (ADR Ligero)

### ADR-001 · Arquetipo Optical Craft & Luminous Glass con Única Fuente de Tokens
- **Fecha:** 2026-12-26
- **Estado:** aceptada
- **Contexto:** Las páginas del showcase necesitaban reflejar exactamente la filosofía de iluminación física de fuente única, Liquid Glass de 4 capas y cero deriva visual entre vistas.
- **Decisión:** Consolidar todos los tokens claro/oscuro, radios concéntricos (`28px / 10px -> 18px`) y guardarraíles Anti-AI en `styles/anti-ai-reset-and-tokens.css` compartido por `index.html`, `showcase.html` y `news.html`.
- **Consecuencias:** Cero deriva visual entre páginas; cualquier ajuste cromático se propaga automáticamente y puede auditarse de forma determinista.
- **Alternativas descartadas:** Duplicar variables CSS por página o introducir un preprocesador/framework externo.

### ADR-002 · Manifiesto `.antigravity-plugin/plugin.json` y Convivencia Multi-Proveedor
- **Fecha:** 2026-12-26
- **Estado:** aceptada
- **Contexto:** WebAtelier debía soportar el ecosistema completo de Google Antigravity (plugins, hooks, subagentes, temas, Remote Agents) sin romper instalaciones existentes de Claude Code, Cursor, Codex o Pi que esperan `SKILL.md` en la raíz.
- **Decisión:** Usar `.antigravity-plugin/plugin.json` + `.agents/skills.json` + `.agents/agents.json` junto con `skills/` (incluyendo `web-atelier`, `web-atelier-audit` y `web-atelier-memory`), manteniendo `SKILL.md` optimizado en la raíz del repositorio.
- **Consecuencias:** Cero colisión con `.claude-plugin/` o `.cursor-plugin/`, autodescubrimiento en Antigravity App/CLI/Remote Agents y 100% retrocompatibilidad en clones directos.
- **Alternativas descartadas:** Mover `SKILL.md` fuera de la raíz (rompería instalaciones de Claude Code y `~/.agents/skills/web-atelier`) o crear un segundo repositorio solo para Antigravity (generaría deriva).

### ADR-003 · Motor Estático Compartido Cero-Dependencias para CLI, Navegador y Hooks
- **Fecha:** 2026-12-26
- **Estado:** aceptada
- **Contexto:** El auditor DOM solo corría en navegador/mocks y la matemática WCAG vivía duplicada dentro de `scripts/showcase.js`, impidiendo validar archivos reales en CI y en hooks `PostToolUse`.
- **Decisión:** Extraer el motor WCAG con composición alpha a `scripts/lib/wcag-contrast.js` (ESM puro) y añadir `auditCssSource`, `auditHtmlSource` y `auditCrossPageVisualDrift` a `scripts/anti-ai-dom-auditor.js`, consumidos por `scripts/audit-files.js`, `scripts/audit-wcag.js`, `scripts/hooks/post-tool-use.js` y `scripts/showcase.js`.
- **Consecuencias:** Una sola fuente de verdad sin dependencias externas; tanto CI como los hooks de Antigravity ejecutan exactamente las mismas reglas en milisegundos.
- **Alternativas descartadas:** Añadir dependencias pesadas como JSDOM/PostCSS/Stylelint que complicarían instalaciones ligeras de la Skill.

### ADR-004 · Módulo Dedicado `references/spatial-studio-glass.md` y Studio Floor 3D
- **Fecha:** 2026-12-28
- **Estado:** aceptada
- **Contexto:** La v2.9.0 incorpora cuatro patrones espaciales avanzados (*Atmospheric Horizon Dissolve + Contrast Scrim*, *Zero-Dependency Micro-Telemetry*, *Floating Capsule Docks* y *Media & Map Harmonization*) más *Studio Floor 3D*. Insertar toda la especificación dentro de `SKILL.md` o inflar en exceso `references/optical-craft-and-lighting.md` degradaría el presupuesto de tokens.
- **Decisión:** Crear `references/spatial-studio-glass.md` enlazado desde `references/optical-craft-and-lighting.md` (§8) y `SKILL.md`, centralizar los nuevos tokens (`--studio-floor-*`, `--horizon-*`, `--spectrum-track`, `--glass-thumb-*`, `--progress-thin-*`, `--map-*`) en `styles/anti-ai-reset-and-tokens.css` auditados por `scripts/audit-wcag.js`, y evolucionar `#hero-3d-stage` a `THREE.ShadowMaterial` sobre piso de estudio con 2 callouts flotantes de vidrio.
- **Consecuencias:** Carga modular bajo demanda, `SKILL.md` se mantiene por debajo de 12 KB, cero deriva cromática entre páginas y verificación matemática automática del *Atmospheric Contrast Scrim* en CI.
- **Alternativas descartadas:** Incluir librerías externas de gráficos (`Chart.js`/`D3`) para micro-telemetría o duplicar colores literales dentro de `styles/showcase.css`.

### ADR-005 · Catálogo Anti-Slop v3.0 en 5 Categorías, 6 Reglas Deterministas y Dogfooding Real
- **Fecha:** 2026-12-28
- **Estado:** aceptada
- **Contexto:** Tras consolidar las 28 huellas visuales de IA y el lenguaje espacial, era necesario cubrir también el *slop* de diseño de producto (bordes laterales de colores, exceso de texto, modales anidados, badges en filas normales, layout shifts, filas no clickeables, copy publicitario, desconocimiento de convenciones reales y skeletons fragmentados) sin duplicar reglas ni introducir falsos positivos en `blockquote` o timelines neutros de `1px`.
- **Decisión:** Reorganizar `references/anti-ai-design.md` en 5 categorías (Visual, Copy y Densidad, Interacción y Flujos, Estabilidad y Carga, Arquitectura y Código), integrar *Study real apps* (Fase 1/4) y el Pase Sustractivo en dos rondas (Fase 8) en `SKILL.md` (`12,789` bytes), añadir 6 checks deterministas (`no-colored-left-border`, `no-layout-shift-media`, `no-nested-modals`, `badge-exception-only`, `full-row-clickable`, `plain-ui-copy`) con 6 nuevos bloques de pruebas unitarias (14/14 total) y aplicar dogfooding real en el showcase con la demo interactiva "UI Slop vs. Unslopped v3.0".
- **Consecuencias:** Los mismos controles corren en DOM en vivo, CLI (`npm run audit:files`), hook `PostToolUse` y GitHub Actions con cero dependencias externas y cero falsos positivos sobre el propio repositorio.
- **Alternativas descartadas:** Dejar las 10 nuevas reglas solo como prosa manual sin verificación determinista o añadir linters externos con dependencias npm.
