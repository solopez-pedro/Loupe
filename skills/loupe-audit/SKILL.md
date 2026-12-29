---
name: loupe-audit
description: >-
  Surgical Loupe v1.1.0 quality audit for existing websites and UI codebases.
  Checks the Anti-Slop catalog, single-DOM nav, inline drift, concentric radii
  (audit-concentric), blur-budget (<=10 blur surfaces), no-layout-morph-transition,
  token parity (audit:tokens), Industrial Ice-Glass & Optical Craft lighting,
  WCAG 2.2 AA alpha-composited contrast, Dead UI, visual drift, Input UX, and 18
  QA dimensions without brainstorming. Use when the user asks to audit, review,
  QA, or find Anti-AI / accessibility issues in an existing web project. Don't
  use for greenfield site design, visual brainstorming, or project memory setup
  (use loupe or loupe-mem).
version: 1.1.0
author: solopez-pedro
license: MIT
---

# SKILL: Loupe Audit (`/loupe-audit`)

Auditoría quirúrgica y determinista sobre proyectos web existentes (**Loupe v1.1.0 — Industrial Ice-Glass & Liquid Lens Motion**). **Salta la Fase 1 de brainstorming** y va directo a inspección automatizada, revisión óptica/semántica y reporte accionable.

## 1. Ejecución de Puertas Deterministas (Primero)

1. **Auditoría estática de archivos HTML/CSS, Anti-Slop, concéntricos, blur, morph y deriva entre páginas:**
   * En el repositorio Loupe: `npm run audit:files`
   * **Auditoría incremental en ramas/PRs (`--changed`):** `npm run audit:files -- --changed` (o `node <ruta-loupe>/scripts/audit-files.js --changed`) para auditar únicamente los archivos `.html`/`.css` modificados en `git diff` sin perder velocidad en repositorios grandes.
   * En proyectos externos: `node <ruta-loupe>/scripts/audit-files.js <archivos-o-directorio>`
   * Verifica automáticamente: gradientes/`background-clip: text` en `H1–H6`, emojis en titulares, badges `"AI-Powered"`, halos neón imposibles, enlaces muertos `href="#"` / `javascript:void(0)`, tarjetas anidadas, `input[type="number"]` en montos/cantidades, `value` destructivo, `100vh` sin `100dvh`, `:hover` sin `@media (hover: hover)`, animaciones sin `prefers-reduced-motion`, deriva de tokens entre páginas, **navegación única en el DOM**, **cero estilos `style="..."` inline**, **`blur-budget`** (`<= 10` superficies activas `backdrop-filter: blur()` por vista en CSS y DOM), **`no-layout-morph-transition`** (cero animaciones de `width`/`height` en menús, popovers, píldoras, drawers o lentes), **radios concéntricos (`audit-concentric`)** y las **reglas automatizadas Anti-Slop**: `no-colored-left-border`, `no-layout-shift-media` (`CLS = 0`), `no-nested-modals`, `badge-exception-only`, `full-row-clickable` y `plain-ui-copy`.
   * Exclusiones explícitas permitidas solo en especímenes educativos: `<!-- loupe-ignore -->`, `/* loupe-ignore-start */` … `/* loupe-ignore-end */` y `data-loupe-ignore="true"`.
2. **Paridad de Tokens Multi-Superficie (`npm run audit:tokens`):**
   * Ejecuta `npm run audit:tokens` (o `node <ruta-loupe>/scripts/audit-tokens.js`) para certificar sincronización 100% entre `styles/loupe-tokens.css`, `configs/theme.json` y `themes/loupe-optical-{light,dark}.json`.
3. **Contraste Matemático WCAG 2.2 AA (con composición alpha):**
   * Ejecuta `npm run audit:wcag` o `node <ruta-loupe>/scripts/audit-wcag.js <hoja-tokens.css>` para certificar modo claro (*Óptica Glacial*), modo oscuro (*Cámara Oscura*), pares de componentes (lente activo `--lens-surface`, Morphing Glass Menu, Dynamic Pill `--pill-bg`/`--pill-text`, superficie glacial `--bg-surface-ice`, pills de excepción, `.is-copied`, `--text-tertiary`) y *Atmospheric Contrast Scrim* top/mid (`>= 4.5:1` texto, `>= 3:1` UI).
4. **Inspección Visual Multi-Viewport + Modo Lupa (Flujo Dual):**
   * **En Antigravity:** delega al **Browser subagent nativo** para abrir la URL o vista previa local en 4 viewports (`375px`, `414px`, `768px`, `1280px`), comprobar cero scroll horizontal, targets `>= 44×44px`, estilos computados y estados `:focus-visible`, y activa **Modo Lupa** (`scripts/loupe-overlay.js`) para verificar visualmente radios concéntricos (`R_ext - pad = R_in`, `±2px`), hitboxes táctiles (`< 44×44px`) y alineación Gestalt.
   * **En CI u otros agentes:** ejecuta `node <ruta-loupe>/scripts/audit-screen.js <objetivo>`.

## 2. Revisión Independiente y Semántica (Subagente / Manual)

* Si estás en Antigravity y el cambio afecta múltiples pantallas, invoca al subagente de solo lectura `loupe-auditor` para una verificación imparcial sin editar archivos.
* Evalúa manualmente las reglas semánticas Anti-Slop no reducibles a regex:
  * **#2 Delete extra text & #5 Critique it, then delete more (Pase Sustractivo en 2 rondas):** detectar subtítulos obvios, textos de ayuda redundantes, saludos de relleno, KPIs de vanidad y bloques que no justifican su espacio.
  * **#9 Study real apps:** comprobar que checkout, tablas, bandejas y ajustes respetan convenciones probadas y la memoria muscular del usuario (incluidos los invariantes `21ar/open-ui` `1188853640` y `1379141033`).
  * **#10 Use one skeleton:** comprobar que cargas asíncronas no flashean estados vacíos prematuros y usan un único skeleton con la geometría exacta del componente final (respetando `prefers-reduced-motion`).
* Consulta bajo demanda los criterios detallados en:
  * `../../references/anti-ai-design.md` (Catálogo Anti-Slop en 5 categorías)
  * `../../references/optical-craft-and-lighting.md` (luz única, Industrial Ice-Glass, Liquid Glass de 4 capas, radios concéntricos, compensación de padding óptico, desaceleración física calibrada, Gestalt, centrado óptico)
  * `../../references/liquid-lens-motion.md` (Sliding Liquid Lens, Morphing Glass Menu FLIP/`clip-path`, Dynamic Pill `CLS = 0`, `blur-budget`, `no-layout-morph-transition` y API `scripts/liquid-lens.js`)
  * `../../references/spatial-studio-glass.md` (Atmospheric Contrast Scrim `>= 4.5:1`, Micro-Telemetry CSS/SVG, Floating Capsule Docks, armonización de mapas)
  * `../../references/input-ux.md` (formato de miles en vivo, placeholders no destructivos)
  * `../../references/quality-assurance.md` (rúbrica de 18 dimensiones y `CRITICAL_REJECT`)

## 3. Reglas del Reporte de Auditoría

* **Cero métricas inventadas:** separa explícitamente *Validaciones Comprobadas* (comandos y resultados reales) de *Pendientes en Servidor/Navegador Real*.
* **Priorización clara:** ordena los hallazgos por severidad (`CRITICAL_REJECT` → `HIGH` → `MEDIUM`), indicando `archivo:línea`, regla violada y corrección de raíz.
* **No edites archivos** salvo que el usuario haya pedido explícitamente auditar **y corregir**.
