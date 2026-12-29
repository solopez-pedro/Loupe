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

### ADR-006 · Craft Revamp v3.1.0: Cabecera Single-DOM (`site-chrome.js`), Presupuesto de Blur `<= 10`, Auditores sin Puntos Ciegos y `view_file` en el Subagente
- **Fecha:** 2026-12-28
- **Estado:** aceptada
- **Contexto:** La auditoría integral de `v3.0.0` detectó 21 hallazgos de causa raíz: `<nav>` duplicado para móvil/escritorio sin `inert`, más de 10 superficies `backdrop-filter: blur()` simultáneas, estilos `style="..."` inline en HTML, pares de contraste WCAG AA sin cubrir en `audit-wcag.js` (`--text-tertiary`, `--danger-solid`, `.is-copied`, `--horizon-scrim-mid`), duplicación de lógica de tema/drawer entre las 3 páginas y la ausencia de `view_file` en las herramientas declaradas por `agents/webatelier-auditor.md`.
- **Decisión:**
  1. Centralizar la cabecera en un **único `<nav id="primary-nav">`** en el DOM con el módulo compartido `scripts/site-chrome.js` (`< 880px` drawer con `inert`, focus trap, `--header-height` dinámico y persistencia en `localStorage` de tema y tamaño de fuente).
  2. Imponer un presupuesto duro de **`<= 10` superficies `backdrop-filter: blur()`** por vista (migrando tarjetas planas, tablas y consolas a `--bg-surface-solid` / `--bg-surface-elevated`), cero `style="..."` inline y radios concéntricos estrictos.
  3. Cerrar los puntos ciegos de raíz en `scripts/audit-wcag.js` (verificando pares de componentes, pills de excepción, estados `.is-copied` y mid-scrim) y `scripts/anti-ai-dom-auditor.js` (detectando `<nav>` duplicados, estilos inline y deriva), además de añadir `sitemap.xml`.
  4. Habilitar `view_file` (manteniendo perfil estrictamente solo lectura) en `agents/webatelier-auditor.md` para compatibilidad completa con Google Antigravity.
- **Consecuencias:** Un único punto de mantenimiento para navegación, tema y accesibilidad en las 3 páginas; eliminación de falsos negativos en CI y hooks; reducción de sobrecarga GPU en móvil y paridad real entre la documentación de WebAtelier y su propio showcase.
- **Alternativas descartadas:** Mantener `<nav class="mobile-nav">` duplicado oculto con `display: none`, parchar colores individuales con `style="..."` inline o relajar los umbrales del auditor.

### ADR-007 · Rebrand a Loupe v1.0.0 ("Precision Optical Instrument") y Parche de Instrumento Óptico
- **Fecha:** 2026-12-29
- **Estado:** aceptada
- **Contexto:** Tras evolucionar de WebAtelier `v2.6.0` (origen `@BenjaminMurga`, preservando `LICENSE` intacta) hasta `v3.1.0`, el proyecto consolidó una identidad propia centrada en la inspección óptica de precisión, la disciplina sustractiva y las puertas deterministas multi-superficie. Mantener nombres de archivo heredados (`styles/anti-ai-reset-and-tokens.css`, `scripts/anti-ai-dom-auditor.js`, `scripts/site-chrome.js`), comandos largos (`/web-atelier*`) y paletas potencialmente desincronizadas entre CSS, `theme.json` y temas Antigravity introducía fricción de marca y riesgo de deriva.
- **Decisión:**
  1. Renombrar la identidad pública, paquete npm y plugin Antigravity a **Loupe `v1.0.0`** (`solopez-pedro/Loupe`, `loupe-design@1.0.0`, plugin `loupe`, comandos `/loupe`, `/loupe-audit`, `/loupe-mem`, subagente de solo lectura `agents/loupe-auditor.md` con `tools: [view_file, run_command, send_message]` y hooks `loupe-memory-check`, `loupe-edit-guard`, `loupe-stop-gate`).
  2. Unificar la nomenclatura de artefactos y contratos: `styles/loupe-tokens.css`, `styles/loupe-chrome.css`, `scripts/loupe-chrome.js`, `scripts/loupe-auditor.js`, `scripts/loupe-overlay.js`, `scripts/audit-tokens.js`, `favicon.svg`, exclusiones `<!-- loupe-ignore -->` / `/* loupe-ignore-start */` / `/* loupe-ignore-end */` / `data-loupe-ignore="true"` y claves `localStorage` `loupe-theme` / `loupe-font`.
  3. Incorporar el **Parche de Instrumento Óptico**: Modo Lupa interactivo (`scripts/loupe-overlay.js`), auditoría determinista de paridad de tokens (`npm run audit:tokens`) entre `styles/loupe-tokens.css`, `configs/theme.json` y `themes/loupe-optical-{light,dark}.json`, verificación de radios concéntricos (`audit-concentric`), bandera incremental `--changed` en `audit-files.js`, soporte `--clean-legacy` en `scripts/install.js`, y dos nuevas reglas en `references/optical-craft-and-lighting.md` (*Optical Padding Compensation* y *Calibrated Physical Easing* alineado con `21ar/open-ui`).
- **Consecuencias:** Cero deriva cromática entre web, WordPress FSE y temas Antigravity; invocaciones más cortas y coherentes (`/loupe`, `/loupe-audit`, `/loupe-mem`); ruta de migración limpia para usuarios previos (`--clean-legacy`); y preservación íntegra de la licencia MIT y la atribución histórica a WebAtelier v2.6.0 (`@BenjaminMurga`).
- **Alternativas descartadas:** Mantener doble marca permanente (`WebAtelier` + `Loupe`) o duplicar skills/temas bajo ambos prefijos (habría inflado el presupuesto de tokens y roto el autodescubrimiento limpio).

### ADR-008 · Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion"): Paleta Glacial, Arquetipos Liquid Lens y Reglas `blur-budget` / `no-layout-morph-transition`
- **Fecha:** 2026-12-29
- **Estado:** aceptada
- **Contexto:** La paleta `v1.0.0` conservaba velos y tarjetas con tinte cálido/durazno (`--bg-ambient-warm`, `--bg-surface-warm`) y no formalizaba un motor reutilizable para microinteracciones ópticas modernas (lentes deslizantes sobre docks, menús morphing FLIP y píldoras dinámicas) ni bloqueaba de forma determinista el exceso de `backdrop-filter: blur()` o las transiciones de layout (`width`/`height`) en menús/popovers.
- **Decisión:**
  1. **Paleta Industrial Ice-Glass (7.º arquetipo oficial, cero tintes cálidos/durazno):** migrar `styles/loupe-tokens.css`, `configs/theme.json` y `themes/loupe-optical-{light,dark}.json` con paridad 100% a **Óptica Glacial** (`#ECF1F6` lienzo, `#DCE7F2` bruma cenital fría, `#F7F9FC` aluminio mate, `#101522` obsidiana fría, `#1D5CE6` acento óptico único, `#9A4408` warning AA) y **Cámara Oscura** (`#090C12` lienzo, `#111622` superficie, `#F2F6FA` tinta, `#5EA0FF` acento), añadiendo tokens calibrados `--spring-snappy`, `--spring-fluid`, `--duration-lens`, `--lens-blur`, `--lens-surface`, `--lens-specular`, `--lens-dispersion-border`, `--pill-bg`/`--pill-text` y `--bg-surface-ice`.
  2. **Liquid Lens Motion (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`):** formalizar y distribuir un módulo ESM cero-dependencias con 3 arquetipos compositor-only fundamentados en `21ar/open-ui` (`1188853640` *Perplexity Plan Tab Switcher* y `1379141033` *Linear Issue Actions Popup*): *Sliding Liquid Lens* (*squash & stretch* acotado `<= 1.08/0.94`), *Morphing Glass Menu* (FLIP + `clip-path`, restauración exacta de foco) y *Dynamic Pill / Action Toast* (`CLS = 0`, `aria-live="polite"`).
  3. **Dos nuevas reglas deterministas en `scripts/loupe-auditor.js`:** `blur-budget` (`HIGH`, `<= 10` superficies activas `backdrop-filter: blur()` por vista en CSS y DOM visible) y `no-layout-morph-transition` (`HIGH`, prohíbe animar `width`/`height`/`min-*`/`max-*` en selectores de menús, popovers, píldoras, lentes, drawers o toasts), junto con nuevos pares WCAG 2.2 AA en `scripts/audit-wcag.js` para `--lens-surface`, Morphing Menu y Dynamic Pill.
  4. **Patrón 3D UI Material Bench (`references/motion-3d.md`):** lente óptica biconvexa con aro mecanizado sobre `THREE.ShadowMaterial`, 4 presets UI (*Cristal Óptico*, *Vidrio Glacial*, *Gel Fluido*, *Aluminio Frío*), controles compactos `IOR` / `Difusión` / `Luz`, fotograma único estático bajo `prefers-reduced-motion: reduce` y liberación VRAM en `pagehide`.
- **Consecuencias:** Identidad óptica fría, coherente y auditable en 3 vías; microinteracciones a 60 fps estrictamente en el hilo compositor reutilizables por cualquier proyecto que invoque `/loupe`; y detección automática en CLI, hooks y CI de excesos de blur y animaciones de reflow.
- **Alternativas descartadas:** Introducir librerías externas de física/animación (`framer-motion`, `floating-ui`) que romperían el contrato cero-dependencias de Loupe, o animar `width`/`height` con `transition` en menús morphing (causa reflow por frame).
