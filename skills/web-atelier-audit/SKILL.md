---
name: web-atelier-audit
description: >-
  Surgical WebAtelier quality audit for existing websites and UI codebases.
  Checks the 28 Anti-AI fingerprints, Optical Craft physical lighting, 4-layer
  Liquid Glass, WCAG 2.2 AA alpha-composited contrast, Dead UI, cross-page visual
  drift, Input UX, and 18 QA dimensions without entering brainstorming. Use when
  the user asks to audit, review, QA, or find Anti-AI / accessibility issues in
  an existing web project. Don't use for greenfield site design, visual
  brainstorming, or project memory setup (use web-atelier or web-atelier-memory).
version: 2.9.0
author: solopez-pedro
license: MIT
---

# SKILL: WebAtelier Audit (`/web-atelier-audit`)

Auditoría quirúrgica y determinista sobre proyectos web existentes. **Salta la Fase 1 de brainstorming** y va directo a inspección automatizada, revisión óptica y reporte accionable.

## 1. Ejecución de Puertas Deterministas (Primero)

1. **Auditoría estática de archivos HTML/CSS y deriva entre páginas:**
   * En el repositorio WebAtelier: `npm run audit:files`
   * En proyectos externos: `node <ruta-webatelier>/scripts/audit-files.js <archivos-o-directorio>`
   * Verifica: gradientes/`background-clip: text` en `H1–H6`, emojis en titulares, badges `"AI-Powered"`, halos neón imposibles, enlaces muertos `href="#"` / `javascript:void(0)`, tarjetas anidadas, `input[type="number"]` en montos/cantidades, `value` destructivo, `100vh` sin `100dvh`, `:hover` sin `@media (hover: hover)`, animaciones sin `prefers-reduced-motion` y deriva de tokens entre páginas.
2. **Contraste Matemático WCAG 2.2 AA (con composición alpha):**
   * Ejecuta `npm run audit:wcag` o `node <ruta-webatelier>/scripts/audit-wcag.js <hoja-tokens.css>` para certificar modo claro y modo oscuro (`>= 4.5:1` texto, `>= 3:1` UI).
3. **Inspección Visual Multi-Viewport (Flujo Dual):**
   * **En Antigravity:** delega al **Browser subagent nativo** para abrir la URL o vista previa local en 4 viewports (`375px`, `414px`, `768px`, `1280px`), comprobar cero scroll horizontal, targets `>= 44×44px`, estilos computados y estados `:focus-visible` sin requerir Playwright local.
   * **En CI u otros agentes:** ejecuta `node <ruta-webatelier>/scripts/audit-screen.js <objetivo>`.

## 2. Revisión Independiente (Subagente / Manual)

* Si estás en Antigravity y el cambio afecta múltiples pantallas, invoca al subagente de solo lectura `webatelier-auditor` para una verificación imparcial sin editar archivos.
* Consulta bajo demanda los criterios detallados en:
  * `../../references/anti-ai-design.md` (28 huellas Anti-AI)
  * `../../references/optical-craft-and-lighting.md` (luz única, Liquid Glass de 4 capas, radios concéntricos, Gestalt, centrado óptico)
  * `../../references/spatial-studio-glass.md` (Atmospheric Contrast Scrim `>= 4.5:1`, Micro-Telemetry CSS/SVG, Floating Capsule Docks, armonización de mapas)
  * `../../references/input-ux.md` (formato de miles en vivo, placeholders no destructivos)
  * `../../references/quality-assurance.md` (rúbrica de 18 dimensiones y `CRITICAL_REJECT`)

## 3. Reglas del Reporte de Auditoría

* **Cero métricas inventadas:** separa explícitamente *Validaciones Comprobadas* (comandos y resultados reales) de *Pendientes en Servidor/Navegador Real*.
* **Priorización clara:** ordena los hallazgos por severidad (`CRITICAL_REJECT` → `HIGH` → `MEDIUM`), indicando `archivo:línea`, regla violada y corrección de raíz.
* **No edites archivos** salvo que el usuario haya pedido explícitamente auditar **y corregir**.
