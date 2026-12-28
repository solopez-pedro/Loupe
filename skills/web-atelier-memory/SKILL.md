---
name: web-atelier-memory
description: >-
  Initializes and maintains WebAtelier persistent repository memory (AGENTS.md,
  append-only HANDOFF.md with 6 mandatory fields, DESIGN-SPEC.md, docs/memory/
  ADRs, component registry, glossary, open questions, known issues) and writes
  plain-language final handoff reports for non-technical stakeholders. Use when
  setting up project memory, closing a work unit, writing an ADR, or summarizing
  completed work clearly. Don't use for visual design, coding new UI, or running
  Anti-AI/WCAG audits (use web-atelier or web-atelier-audit).
version: 3.1.0
author: solopez-pedro
license: MIT
---

# SKILL: WebAtelier Memory & Plain-Language Handoff (`/web-atelier-memory`)

*El agente olvida; el proyecto recuerda.* Esta skill gestiona la memoria versionada del repositorio y el cierre en lenguaje simple según `../../references/agent-memory.md` y `../../references/plain-language-reporting.md`.

## 1. Inicialización de Memoria (Proyecto Nuevo o Incompleto)

Si faltan archivos de memoria, inicialízalos sin sobrescribir trabajo previo (puedes usar `node <ruta-webatelier>/scripts/install.js --init-memory --dest <repo>` o crearlos manualmente):

* `AGENTS.md` — stack, comandos de build/test/auditoría, convenciones y rutas protegidas.
* `HANDOFF.md` — bitácora *append-only* (ventana de 20 sesiones; archivar anteriores en `docs/memory/archive/handoff-YYYY.md`).
* `DESIGN-SPEC.md` — dirección de arte aprobada, tokens y decisiones de layout.
* `docs/memory/decisions.md` — ADRs ligeros para decisiones costosas de revertir.
* `docs/memory/components.md` — inventario de componentes reutilizables (ruta, variantes, uso; sin pegar código).
* `docs/memory/glossary.md` — términos exactos del dominio del cliente.
* `docs/memory/open-questions.md` — solo decisiones realmente pendientes (con responsable y fecha).
* `docs/memory/known-issues.md` — defectos abiertos con pasos de reproducción y severidad.

## 2. Protocolo de Cierre de Unidad de Trabajo

Antes de declarar una tarea completada:

1. **Añadir entrada *append-only* en `HANDOFF.md`** (nunca reescribir entradas pasadas) con los **6 campos fijos obligatorios** y fecha absoluta `YYYY-MM-DD`:
   * **Objetivo:** qué problema se resolvió.
   * **Cambios:** rutas relativas al repo.
   * **Decisiones:** acuerdos tomados o referencia a ADR.
   * **Verificación:** comandos realmente ejecutados y su resultado (prohibido escribir `✅` sin haberlo corrido).
   * **Pendiente:** próximos pasos concretos o `N/A`.
   * **Riesgo:** `none` o descripción breve con motivo.
2. **Actualizar `docs/memory/`:** registrar ADRs en `decisions.md`, componentes nuevos/modificados en `components.md`, cerrar preguntas resueltas en `open-questions.md` y actualizar `known-issues.md`.
3. **Higiene:** cero secretos, cero tokens, cero volcados de chat, cero copias de código generado.

## 3. Reporte Final en Lenguaje Simple (`../../references/plain-language-reporting.md`)

Al responder a la persona (salvo que pida detalle técnico explícito):
* Incluye los **4 bloques obligatorios**: (1) qué quedó listo, (2) qué puede hacer ahora, (3) cómo comprobarlo, (4) qué falta o sigue pendiente.
* Si hubo más de 3 etapas, preséntalo como **línea de tiempo** (*antes → ahora → después* o recorrido numerado con resultado visible).
* Sin bloques de código, sin nombres internos de archivos/funciones/librerías y sin siglas sin explicar en el cuerpo principal.
