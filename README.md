# WebAtelier · Optical Craft & Luminous Glass (v2.7.0)

[![GitHub Pages Live](https://img.shields.io/badge/Live%20Showcase-GitHub%20Pages-141518.svg)](https://solopez-pedro.github.io/WebAtelier/)
[![Optical Craft Lab](https://img.shields.io/badge/Interactive%20Lab-Optical%20Craft-2563EB.svg)](https://solopez-pedro.github.io/WebAtelier/showcase.html)
[![Anti-AI Quality Gate](https://github.com/solopez-pedro/WebAtelier/actions/workflows/anti-ai-quality-gate.yml/badge.svg)](https://github.com/solopez-pedro/WebAtelier/actions/workflows/anti-ai-quality-gate.yml)
[![Deploy GitHub Pages](https://github.com/solopez-pedro/WebAtelier/actions/workflows/pages.yml/badge.svg)](https://github.com/solopez-pedro/WebAtelier/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/Version-2.7.0-141518.svg)](https://solopez-pedro.github.io/WebAtelier/news.html)
[![Accessibility: WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA%20%2F%20AAA-15803D.svg)](https://solopez-pedro.github.io/WebAtelier/showcase.html#lab-wcag)
[![License: MIT](https://img.shields.io/badge/License-MIT-4E5768.svg)](LICENSE)

> **Sitio en vivo:** [https://solopez-pedro.github.io/WebAtelier/](https://solopez-pedro.github.io/WebAtelier/)  
> **Laboratorio Interactivo Optical Craft:** [https://solopez-pedro.github.io/WebAtelier/showcase.html](https://solopez-pedro.github.io/WebAtelier/showcase.html)  
> **Historial de Versiones:** [https://solopez-pedro.github.io/WebAtelier/news.html](https://solopez-pedro.github.io/WebAtelier/news.html)  
> **Repositorio:** [https://github.com/solopez-pedro/WebAtelier](https://github.com/solopez-pedro/WebAtelier)  
> **Compatibilidad:** Claude Code, Cursor, Codex, Pi y agentes compatibles con Agent Skills.

**WebAtelier v2.7.0** es una Skill de dirección de arte digital e ingeniería frontend construida alrededor de una filosofía estricta de **artesanía óptica, iluminación física coherente y cero huellas de IA**. En lugar de depender de plantillas clónicas, gradientes genéricos o estilos duplicados por pantalla, gobierna el diseño y el código mediante una **única fuente de tokens semánticos**, **17 módulos de referencia**, **28 reglas deterministas Anti-AI**, **18 dimensiones de QA** y un **laboratorio web interactivo** desplegado automáticamente en GitHub Pages.

---

## Filosofía v2.7.0: Optical Craft & Luminous Glass

Toda la arquitectura visual de este repositorio sigue la especificación aprobada en [DESIGN-SPEC.md](DESIGN-SPEC.md) y formalizada en [references/optical-craft-and-lighting.md](references/optical-craft-and-lighting.md) bajo el arquetipo **Luminous Atmospheric Glass + Obsidian Anchor**:

### 1. Regla Cromática 60-30-10 con Atmósfera Controlada
* **60% Lienzo ambiental:** base alabastro fría (`#F4F6FA`) en modo claro y obsidiana nocturna (`#0B0D12`) en modo oscuro, iluminada por dos velos atmosféricos fijos de bajísima saturación (`pointer-events: none`: bruma fría `--bg-ambient-cool` y calidez porcelana `--bg-ambient-warm`). Prohibidos los degradados morado-azul saturados.
* **30% Superficies de Liquid Glass físico (4 capas obligatorias):** el vidrio nunca se simula bajando solo `opacity`. Toda superficie flotante combina:
  1. `backdrop-filter: blur(22px) saturate(165%)` (`--glass-blur`).
  2. Borde especular superior-izquierdo (`--specular-rim`) + hairline externo (`--border-hairline`).
  3. Velo de refracción direccional interno.
  4. Elevación externa multi-stop (`--shadow-convex` / `--shadow-floating`).
  * Como máximo **una tarjeta protagonista por grilla Bento** usa el tinte cálido `--bg-surface-warm` para romper la monotonía sin saturar la vista.
* **10% Ancla interactiva Obsidiana + acento semántico:** botones primarios, pestañas seleccionadas y controles segmentados activos usan **negro obsidiana sólido (`#141518` con texto `#FFFFFF`)** en claro e invertido (**`#F4F6FA` con texto `#141518`**) en oscuro (contraste > `16:1`). El azul cobalto (`#2563EB` / `#60A5FA`) se reserva estrictamente para enlaces inline, métricas de tendencia y foco de accesibilidad.

### 2. Ley de Fuente de Luz Única (Arriba-Izquierda)
* **Superficies convexas (elevadas):** tarjetas, botones, docks y controles flotantes reciben luz en el borde superior-izquierdo (`inset 0 1px 0`, `inset 1px 0 0`) y proyectan sombra multi-stop hacia abajo-derecha.
* **Cavidades cóncavas (hundidas):** carriles segmentados, tracks de progreso y bloques de código reciben sombra interior arriba-izquierda (`--shadow-concave`) y un ligero *catch-light* en el borde inferior-derecho.
* **Prohibición determinista de Glow Imposible:** cualquier `box-shadow` cromático saturado sin desplazamiento direccional es rechazado automáticamente como `CRITICAL_REJECT` por [scripts/anti-ai-dom-auditor.js](scripts/anti-ai-dom-auditor.js).

### 3. Correcciones Ópticas, Carriles Gestalt y Cero Deriva Visual
* **Radios concéntricos estrictos:** todo contenedor anidado calcula su radio interior mediante $R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$ (estándar escritorio `28px` exterior, `10px` padding, `18px` interior; móvil `22px / 8px -> 14px`).
* **Centrado óptico de íconos asimétricos:** compensación explícita para formas con masa visual desplazada (`.optical-icon-play` `+1.5px`, `.optical-icon-arrow-ne` `+0.5px / -0.5px`, `.optical-icon-chevron-left/right` `±1px`).
* **Alineación por carriles y Ley de Proximidad Gestalt:** ejes verticales consistentes (ícono, etiqueta, barra/valor `tabular-nums`, acción) con `gap_interno` (`8px–12px`) estrictamente menor que `gap_externo` (`20px–28px`) y simetría exacta entre controles hermanos.
* **Única fuente de verdad de tokens:** [styles/anti-ai-reset-and-tokens.css](styles/anti-ai-reset-and-tokens.css) gobierna `index.html`, `showcase.html` y `news.html` con soporte sincronizado para `@media (prefers-color-scheme: dark)`, `[data-theme="dark"]` y `[data-theme="light"]`, garantizando **0 deriva visual entre páginas**.

### 4. Invariantes No Negociables de Ingeniería y Accesibilidad
* **WCAG 2.2 AA/AAA verificado matemáticamente** con composición alpha sobre superficies translúcidas en modo claro y oscuro (`>= 4.5:1` texto normal, `>= 3:1` UI).
* **Cero `background-clip: text` en encabezados** (`H1–H6` siempre en color sólido de alto contraste) y **cero emojis en `H1–H6`**.
* **Ergonomía universal en 3 pantallas:** targets táctiles `>= 44×44px`, `:hover` encapsulado en `@media (hover: hover) and (pointer: fine)`, altura `100dvh` + `safe-area-inset-*`, foco **Smart TV 10-foot UI** (`:focus-visible` con `outline: 4px solid var(--accent)`), `prefers-reduced-motion` y `prefers-reduced-transparency`.
* **Cero Dead UI:** cada botón, slider, pestaña, selector y enlace cumple una función real verificable.

---

## Sistema de Tokens y Contraste Verificado

| Rol | Token CSS | Modo Claro | Modo Oscuro | Contraste medido |
| :--- | :--- | :--- | :--- | :---: |
| **Lienzo (60%)** | `--bg-main` | `#f4f6fa` | `#0b0d12` | Base |
| **Vidrio elevado (30%)** | `--bg-surface-elevated` | `rgba(255, 255, 255, 0.86)` | `rgba(34, 38, 48, 0.84)` | Superficie |
| **Tinta primaria** | `--text-primary` | `#141518` | `#f4f6fa` | `18.06:1` / `14.70:1` (AAA) |
| **Tinta secundaria** | `--text-secondary` | `#4e5768` | `#a7b0c0` | `7.19:1` / `7.28:1` (AAA) |
| **Tinta terciaria** | `--text-tertiary` | `#626c7f` | `#8792a5` | `5.23:1` / `5.06:1` (AA) |
| **Ancla Obsidiana (10%)** | `--control-active-bg` / `-text` | `#141518` / `#ffffff` | `#f4f6fa` / `#141518` | `18.26:1` / `16.87:1` (AAA) |
| **Acento semántico** | `--accent` / `--accent-text` | `#2563eb` / `#ffffff` | `#60a5fa` / `#0b0d12` | `5.17:1` / `7.64:1` (AA/AAA) |
| **Radios concéntricos** | `--radius-outer` -> `--radius-inner` | `28px` -> `18px` (`pad: 10px`) | `28px` -> `18px` (`pad: 10px`) | Exacto |

---

## Web Showcase y Laboratorio Interactivo (GitHub Pages)

El sitio se despliega automáticamente en cada `push` a `main` mediante [.github/workflows/pages.yml](.github/workflows/pages.yml) y [.nojekyll](.nojekyll), con tres vistas coherentes que comparten cabecera, drawer móvil, selector de tema (`Auto / Claro / Oscuro`), tamaño de lectura y pie de página:

| Página | URL en vivo | Contenido y propósito |
| :--- | :--- | :--- |
| **Inicio** (`index.html`) | [solopez-pedro.github.io/WebAtelier/](https://solopez-pedro.github.io/WebAtelier/) | Arquitectura completa de la Skill: escenario 3D en tiempo real (Three.js con configurador de materiales y `dispose()`), Bento Grid asimétrico con tarjeta warm-glass protagonista, comparativa Anti-AI, Playground interactivo, Auditor DOM en vivo y guía de instalación. |
| **Laboratorio Optical Craft** (`showcase.html`) | [solopez-pedro.github.io/WebAtelier/showcase.html](https://solopez-pedro.github.io/WebAtelier/showcase.html) | Cinco experimentos interactivos reales: **(1)** inspector de las 4 capas de Liquid Glass + salida CSS en vivo, **(2)** selector Convexo / Cóncavo / Glow Imposible conectado al auditor DOM real, **(3)** calculadora con sliders de radios concéntricos, **(4)** comparador de centrado óptico con retícula y carriles Gestalt, y **(5)** medidor matemático de contraste WCAG 2.2 AA en tiempo real. |
| **Novedades** (`news.html`) | [solopez-pedro.github.io/WebAtelier/news.html](https://solopez-pedro.github.io/WebAtelier/news.html) | Historial versionado (`v2.3.0` a `v2.7.0`) en tarjetas de vidrio convexo con marcado Schema.org `ItemList`. |

---

## Estructura del Repositorio

```text
WebAtelier/
├── .github/
│   └── workflows/
│       ├── anti-ai-quality-gate.yml       # CI: integridad de módulos, sintaxis JS, theme.json y npm test
│       └── pages.yml                      # CD: despliegue automático del showcase en GitHub Pages
├── configs/
│   └── theme.json                         # Configuración WordPress FSE v3 (sin degradados en titulares)
├── references/                            # 17 módulos de referencia bajo divulgación progresiva
│   ├── optical-craft-and-lighting.md      # [v2.7.0] Luz única, Liquid Glass 4 capas, Gestalt, radios y óptica
│   ├── design-system.md                   # Tokens semánticos B.2, 60-30-10, ancla Obsidiana y contraste AA
│   ├── apple-design.md                    # HIG, Liquid Glass físico, curvatura continua y spring physics
│   ├── design-brainstorming.md            # 5 arquetipos (incl. Luminous Atmospheric Glass) y Hard Gate
│   ├── anti-ai-design.md                  # Catálogo de 28 huellas de IA, glow imposible y cero deriva
│   ├── ui-polish-interactions.md          # Pulido artesanal, sombras multi-stop, cápsulas y View Transitions
│   ├── accessibility-performance.md       # Responsive universal (Móvil 44px, PC, Smart TV 10-foot UI) y CWV
│   ├── mobile-native-touch.md             # 100dvh, safe-areas, cero tap flash, hover guard y zoom en inputs
│   ├── input-ux.md                        # Formato numérico en vivo, dominios numéricos y placeholders limpios
│   ├── motion-3d.md                       # Three.js WebGL/WebGPU, GSAP ScrollTrigger y descarte VRAM
│   ├── wordpress.md                       # Block Themes nativos, Interactivity API y saneamiento PHP
│   ├── seo.md                             # Jerarquía secuencial H1–H6, Schema.org JSON-LD e higiene URL
│   ├── aeo-geo.md                         # Citable-First, Wikidata sameAs, llms.txt y robots.txt para IA
│   ├── quality-assurance.md               # Rúbrica determinista de 18 dimensiones y criterios CRITICAL_REJECT
│   ├── agent-memory.md                    # Memoria persistente en repo (AGENTS.md, HANDOFF.md, DESIGN-SPEC.md)
│   ├── plain-language-reporting.md        # Reporte final sin tecnicismos + línea de tiempo para no técnicos
│   └── source-inventory.md                # Matriz empírica de trazabilidad de fuentes
├── scripts/
│   ├── anti-ai-dom-auditor.js             # Auditor DOM (clichés IA, glow neón CSS Color 4, Dead UI href="#")
│   ├── test-auditor.js                    # Suite unitaria de verificación del auditor (npm test)
│   ├── audit-screen.js                    # Auditor visual de desbordamiento en 4 viewports (Playwright/estático)
│   ├── landing.js                         # Interactividad de index.html (auditor en vivo, playground, drawer)
│   ├── landing-3d.js                      # Escenario 3D Three.js con configurador de materiales y dispose()
│   ├── showcase.js                        # Motor interactivo de los 5 laboratorios de showcase.html
│   ├── news.js                            # Tema y navegación móvil de news.html
│   ├── generate-screenshots.js            # Capturas automatizadas con Playwright
│   └── update-skill.js                    # Utilidad de actualización local de la Skill
├── styles/
│   ├── anti-ai-reset-and-tokens.css       # Única fuente de verdad de tokens v2.7.0 y guardarraíles globales
│   ├── landing.css                        # Arquitectura visual Luminous Glass + Obsidian Anchor compartida
│   ├── showcase.css                       # Estilos del laboratorio interactivo showcase.html
│   └── news.css                           # Estilos específicos del historial de versiones news.html
├── .nojekyll                              # Desactiva procesamiento Jekyll en GitHub Pages
├── DESIGN-SPEC.md                         # Especificación aprobada de WebAtelier v2.7.0
├── SKILL.md                               # Punto de entrada del agente y flujo operativo de 10 fases
├── index.html                             # Landing principal del showcase
├── showcase.html                          # Laboratorio interactivo Optical Craft & Luminous Glass
├── news.html                              # Registro de cambios hasta v2.7.0
├── llms.txt                               # Índice estructurado para motores generativos (GEO/LLMO)
├── robots.txt                             # Directivas de rastreo para buscadores y bots de IA
├── package.json                           # Manifiesto y scripts de validación (v2.7.0)
└── LICENSE                                # Licencia MIT
```

---

## Instalación y Uso

### 1. Instalar la Skill en tu entorno de agentes

**Claude Code (global para todos los proyectos):**
```bash
git clone https://github.com/solopez-pedro/WebAtelier.git ~/.claude/skills/web-atelier
```

**Claude Code (local por proyecto):**
```bash
git clone https://github.com/solopez-pedro/WebAtelier.git .claude/skills/web-atelier
```

**Pi, Codex, Cursor y ecosistemas abiertos (`~/.agents/skills`):**
```bash
git clone https://github.com/solopez-pedro/WebAtelier.git ~/.agents/skills/web-atelier
```

El agente descubrirá `SKILL.md` automáticamente y cargará los módulos de `references/` bajo demanda según la tarea.

### 2. Desarrollo local y puertas de calidad

```bash
# 1. Clonar el repositorio
git clone https://github.com/solopez-pedro/WebAtelier.git
cd WebAtelier

# 2. Ejecutar la suite unitaria del auditor Anti-AI (28 huellas, glow neón y Dead UI)
npm test

# 3. Verificar sintaxis de todos los scripts y validez de theme.json
npm run audit:syntax
node --check scripts/landing.js && node --check scripts/news.js && node --check scripts/showcase.js
npm run validate:theme-json

# 4. Auditar desbordamiento en las 3 páginas del showcase
npm run audit:screen
node scripts/audit-screen.js showcase.html
node scripts/audit-screen.js news.html

# 5. (Opcional) Activar auditoría visual real en Chromium headless (375px, 414px, 768px, 1280px)
npm install && npx playwright install chromium
```

---

## Auditoría Determinista (CI y Local)

El flujo de integración continua ([.github/workflows/anti-ai-quality-gate.yml](.github/workflows/anti-ai-quality-gate.yml)) bloquea regresiones automáticamente ejecutando:
1. Comprobación de presencia de todos los módulos obligatorios (incluyendo `references/optical-craft-and-lighting.md` y `showcase.html`).
2. Validación de sintaxis de `anti-ai-dom-auditor.js`, `landing.js`, `news.js`, `showcase.js` y `configs/theme.json`.
3. Suite `npm test` sobre [scripts/anti-ai-dom-auditor.js](scripts/anti-ai-dom-auditor.js), verificando:
   * Rechazo crítico (`CRITICAL_REJECT`) de titulares con `background-clip: text` o degradados, emojis en `H1–H6`, badges artificiales (*"AI-Powered"*), metaetiquetas de constructores automáticos y **halos neón / glow imposibles** (tanto en sintaxis clásica como CSS Color 4 con `/`).
   * **Cero falsos positivos** sobre sombras físicas multi-stop neutras (convexas y cóncavas) y sombras direccionales con desplazamiento.
   * Detección de enlaces muertos `href="#"` (*Dead UI*), `javascript:void(0)`, saltos de jerarquía `H1–H6`, tarjetas anidadas redundantes y residuos de plantilla sin localizar.

---

## Flujo Operativo de 10 Fases (con Hard Gate)

1. **Comprensión, Memoria y Brainstorming (`design-brainstorming.md`, `agent-memory.md`):** leer especificación y memoria del repositorio, calibrar el arquetipo visual (incluyendo *Luminous Atmospheric Glass*), aplicar el desafío anti-cliché y detenerse en el **Hard Gate** hasta aprobación explícita antes de escribir código.
2. **Investigación (`source-inventory.md`):** consultar los módulos de `references/` relevantes sin inventar métricas.
3. **Dirección de Arte (`optical-craft-and-lighting.md`, `design-system.md`):** fijar la regla 60-30-10, la fuente de luz única arriba-izquierda y los pares de contraste WCAG 2.2 AA en claro y oscuro.
4. **Arquitectura Semántica (`accessibility-performance.md`):** DOM HTML5 limpio (`header`, `nav`, `main`, `section`, `article`, `footer`) sin sopa de divs.
5. **Sistema de Diseño (`styles/anti-ai-reset-and-tokens.css`):** única fuente de tokens, escalas `clamp()`, grillas Bento asimétricas, radios concéntricos exactos, centrado óptico de íconos y targets `>= 44px`.
6. **Desarrollo Frontend / WordPress (`wordpress.md`, `input-ux.md`):** componentes reutilizables sin deriva entre páginas, `theme.json` v3, formato numérico en vivo y placeholders no destructivos.
7. **Motion & 3D (`motion-3d.md`, `ui-polish-interactions.md`):** física de resortes, View Transitions API y escenas Three.js con `dispose()` obligatorio y pausa fuera de pantalla.
8. **Optimización e Inspección de Pantalla (`seo.md`, `aeo-geo.md`, `audit-screen.js`):** Schema.org JSON-LD, `llms.txt`, `robots.txt` y cero desbordamiento en 4 factores de forma.
9. **Auditoría Anti-AI (`anti-ai-design.md`, `anti-ai-dom-auditor.js`):** verificación de las 28 huellas y cero *Dead UI*.
10. **Validación y Entrega (`quality-assurance.md`, `plain-language-reporting.md`):** evaluación contra las 18 dimensiones QA, actualización de memoria del proyecto y entrega clara verificable.

---

## Recetario de Prompts (v2.7.0)

* **Nueva landing con Optical Craft & Luminous Glass:**
  > *"Actúa bajo la Skill WebAtelier v2.7.0. Inicia con la Fase 1 y aplica el arquetipo Luminous Atmospheric Glass + Obsidian Anchor siguiendo `references/optical-craft-and-lighting.md`: luz única arriba-izquierda, Liquid Glass físico de 4 capas, radios concéntricos exactos y WCAG 2.2 AA en claro y oscuro. Preséntame el plan antes de editar archivos."*
* **Auditoría Anti-AI y limpieza de código:**
  > *"Usa WebAtelier para auditar este proyecto contra las 28 huellas de IA (incluyendo halos neón imposibles, enlaces muertos `href="#"`, deriva visual entre páginas y targets menores a 44px), corre `npm test` y `scripts/audit-screen.js` en 4 viewports y corrige los defectos de raíz."*
* **Bloques WordPress FSE sin deuda técnica:**
  > *"Bajo WebAtelier, crea un Block Pattern de Gutenberg para una grilla Bento asimétrica (8/4 columnas) usando `configs/theme.json` v3, radios concéntricos matemáticos y la Interactivity API sin recargar la página."*
* **Visibilidad GEO / LLMO:**
  > *"Aplica las reglas de `references/aeo-geo.md` a este sitio: genera `llms.txt`, configura `robots.txt` para rastreadores de IA, redacta bloques Citable-First y valida el JSON-LD."*

---

## Mantenimiento y Licencia

* **Mantenido por:** [@solopez-pedro](https://github.com/solopez-pedro)
* **Repositorio:** [solopez-pedro/WebAtelier](https://github.com/solopez-pedro/WebAtelier)
* **Licencia:** [MIT License](LICENSE)
