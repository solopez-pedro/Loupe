# Loupe · Industrial Ice-Glass & Liquid Lens Motion (v1.1.0)

[![GitHub Pages Live](https://img.shields.io/badge/Live%20Showcase-GitHub%20Pages-101522.svg)](https://solopez-pedro.github.io/Loupe/)
[![Optical Craft Lab](https://img.shields.io/badge/Interactive%20Lab-Industrial%20Ice--Glass-1D5CE6.svg)](https://solopez-pedro.github.io/Loupe/showcase.html)
[![Quality Gate](https://github.com/solopez-pedro/Loupe/actions/workflows/loupe-quality-gate.yml/badge.svg)](https://github.com/solopez-pedro/Loupe/actions/workflows/loupe-quality-gate.yml)
[![Deploy GitHub Pages](https://github.com/solopez-pedro/Loupe/actions/workflows/pages.yml/badge.svg)](https://github.com/solopez-pedro/Loupe/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/Version-1.1.0-101522.svg)](https://solopez-pedro.github.io/Loupe/news.html)
[![Antigravity Native](https://img.shields.io/badge/Antigravity-Native%20Plugin-1D5CE6.svg)](#instalación-y-uso)
[![Accessibility: WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA%20%2F%20AAA-116932.svg)](https://solopez-pedro.github.io/Loupe/showcase.html#lab-wcag)
[![License: MIT](https://img.shields.io/badge/License-MIT-465164.svg)](LICENSE)

> **Sitio en vivo:** [https://solopez-pedro.github.io/Loupe/](https://solopez-pedro.github.io/Loupe/)  
> **Laboratorio Interactivo Industrial Ice-Glass & Liquid Lens:** [https://solopez-pedro.github.io/Loupe/showcase.html](https://solopez-pedro.github.io/Loupe/showcase.html)  
> **Historial de Versiones:** [https://solopez-pedro.github.io/Loupe/news.html](https://solopez-pedro.github.io/Loupe/news.html)  
> **Repositorio:** [https://github.com/solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe) · **Paquete npm:** `loupe-design@1.1.0`  
> **Compatibilidad:** **Google Antigravity (Plugin Nativo: App, CLI `agy`, IDE y Remote Agents)**, Claude Code, Cursor, Codex, Pi y agentes compatibles con Agent Skills.

**Loupe v1.1.0 ("Industrial Ice-Glass & Liquid Lens Motion")** es un instrumento óptico de precisión para dirección de arte digital e ingeniería frontend. Combina Apple HIG, Optical Craft, el 7.º arquetipo **Industrial Ice-Glass** (paleta glacial fría sin tintes cálidos ni neón), **Liquid Lens Motion** compositor-only (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`), **UI Material Bench 3D** y disciplina sustractiva Anti-Slop con puertas de calidad cero-dependencias: **Modo Lupa** en vivo (`scripts/loupe-overlay.js`), paridad triple de tokens (`npm run audit:tokens`), auditoría determinista de **`blur-budget` (`<= 10`)**, **`no-layout-morph-transition`**, radios concéntricos (`audit-concentric`) y diffs incrementales (`--changed`), navegación single-DOM (`scripts/loupe-chrome.js`) y verificación matemática WCAG 2.2 AA en modo claro y oscuro.

---

## Comandos Rápidos (`/loupe`, `/loupe-audit`, `/loupe-mem`)

Loupe se divide en **3 skills modulares** (optimizadas `< 16 KB` / `< 24 KB` con *negative triggers* explícitos) y un **subagente auditor independiente de solo lectura**:

| Comando / Agente | Archivo | Cuándo usarlo |
| :--- | :--- | :--- |
| **`/loupe`** | `SKILL.md` · `skills/loupe/SKILL.md` | Diseñar, construir o rediseñar sitios web, landings, sistemas UI o WordPress Block Themes siguiendo el flujo de 10 fases (incluidos **Industrial Ice-Glass** y **Liquid Lens Motion**) con **Hard Gate** (`DESIGN-SPEC.md` aprobado antes de codificar). |
| **`/loupe-audit`** | `skills/loupe-audit/SKILL.md` | Auditoría quirúrgica inmediata sobre proyectos existentes (Anti-Slop, `blur-budget`, `no-layout-morph-transition`, `audit-concentric`, `npm run audit:tokens`, WCAG 2.2 AA, Dead UI, Input UX y 18 dimensiones QA) sin entrar en brainstorming. |
| **`/loupe-mem`** | `skills/loupe-mem/SKILL.md` | Inicializar o actualizar memoria persistente (`AGENTS.md`, `HANDOFF.md` *append-only* de 6 campos, `DESIGN-SPEC.md`, `docs/memory/`) y emitir reportes finales en lenguaje simple. |
| **`loupe-auditor`** | `agents/loupe-auditor.md` | Subagente independiente estrictamente de **solo lectura** (`view_file`, `run_command`, `send_message`) para verificación imparcial antes de entregar. |

---

## Novedades de Loupe v1.1.0: Industrial Ice-Glass & Liquid Lens Motion

* **7.º Arquetipo Oficial — Industrial Ice-Glass (`styles/loupe-tokens.css`, `references/design-brainstorming.md`):** migración completa a **Óptica Glacial** (`#ECF1F6` lienzo, `#DCE7F2` bruma cenital fría, `#F7F9FC` aluminio mate, `#101522` obsidiana fría, `#1D5CE6` núcleo óptico único, cero tintes cálidos/durazno) y **Cámara Oscura** (`#090C12` lienzo, `#111622` superficie, `#F2F6FA` tinta, `#5EA0FF` acento), con micro-chips cóncavos monoespaciados `.tech-chip` y sincronización 100% en 3 vías (`npm run audit:tokens`).
* **Liquid Lens Motion (`references/liquid-lens-motion.md` + `scripts/liquid-lens.js`):** 3 arquetipos reutilizables cero-dependencias estrictamente en el hilo compositor (`transform`, `clip-path`, `opacity`) y calibrados con `--spring-snappy` / `--spring-fluid`:
  1. **Sliding Liquid Lens (Capsule Dock / Segmented Controls):** basado en `21ar/open-ui` `1188853640` (*Perplexity Plan Tab Switcher*) con *squash & stretch* acotado (`<= 1.08 / >= 0.94`), refracción SVG progresiva + fallback `--lens-blur` y micro-dispersión `--lens-dispersion-border` solo en el borde activo.
  2. **Morphing Glass Menu (Button → Popover/Menu):** basado en `21ar/open-ui` `1379141033` (*Linear Issue Actions Popup*) con transición FLIP + `clip-path`, filas clickeables `>= 44×44px`, cierre por `Escape`/clic exterior y restauración exacta de foco.
  3. **Dynamic Pill / Action Toast (`.loupe-dynamic-pill`):** cápsula de estado anclada con `aria-live="polite"` y `CLS = 0`.
* **Dos Nuevas Reglas Deterministas en el Auditor (`scripts/loupe-auditor.js`, `scripts/audit-wcag.js`):**
  * **`blur-budget` (`HIGH`):** exige `<= 10` superficies activas `backdrop-filter: blur()` por vista tanto en CSS como en DOM visible simultáneo.
  * **`no-layout-morph-transition` (`HIGH`):** prohíbe animar `width`/`height`/`min-*`/`max-*` en menús morphing, popovers, píldoras, lentes, drawers o toasts.
  * **Cobertura WCAG 2.2 AA ampliada:** valida `Liquid Lens Active Ink`, `Morphing Glass Menu Primary Ink`, `Dynamic Pill / Action Toast` y `--bg-surface-ice` en ambos temas.
* **UI Material Bench 3D (`references/motion-3d.md`, `scripts/landing-3d.js`):** lente óptica biconvexa + aro mecanizado sobre `THREE.ShadowMaterial`, 4 presets de material UI (*Cristal Óptico*, *Vidrio Glacial*, *Gel Fluido*, *Aluminio Frío*), controles compactos `IOR`, `Difusión` y `Luz`, fotograma estático bajo `prefers-reduced-motion: reduce` y `dispose()` determinista en `pagehide`.
* **Instrumento Óptico Consolidado (`v1.0.0` + `v1.1.0`):** **Modo Lupa** (`scripts/loupe-overlay.js`), cabecera single-DOM (`scripts/loupe-chrome.js`), `audit-concentric`, `--changed` incremental, `hooks.json` (`SessionStart`, `PostToolUse`, `Stop`) y exclusiones `loupe-ignore`.

---

## Filosofía Industrial Ice-Glass & Paleta Sincronizada (WCAG 2.2 AA)

Toda la arquitectura visual sigue [DESIGN-SPEC.md](DESIGN-SPEC.md), [references/optical-craft-and-lighting.md](references/optical-craft-and-lighting.md) y [references/liquid-lens-motion.md](references/liquid-lens-motion.md):

1. **Regla Cromática 60-30-10 Industrial Ice-Glass:** 60% lienzo glacial frío (`#ECF1F6`) / Cámara Oscura (`#090C12`) con bruma cenital fría `#DCE7F2` (cero tintes cálidos ni durazno); 30% **Liquid Glass físico de 4 capas** (`blur-budget <= 10`) y superficies sólidas mecanizadas (`#F7F9FC` / `#111622`); 10% **Ancla Obsidiana Fría** (`#101522` / `#F7F9FC`, `> 16:1`) y acento óptico único (`#1D5CE6` / `#5EA0FF`).
2. **Fuente de Luz Única (Arriba-Izquierda):** superficies convexas con `--specular-rim` + sombra multi-stop abajo-derecha; cavidades y `.tech-chip` cóncavos con `--shadow-concave`; prohibición determinista de glow neón imposible.
3. **Disciplina Sustractiva Anti-Slop ([references/anti-ai-design.md](references/anti-ai-design.md)):** 10 reglas de producto en 5 categorías (cero bordes laterales cromáticos, Pase Sustractivo en 2 rondas, cero modales anidados, copy llano, badges solo en excepciones, `CLS = 0`, fila clickeable completa, *Study real apps* y un único skeleton exacto).

| Rol | Token CSS (`styles/loupe-tokens.css`) | Modo Claro (*Óptica Glacial*) | Modo Oscuro (*Cámara Oscura*) | Verificación (`npm run audit:wcag`) |
| :--- | :--- | :--- | :--- | :---: |
| **Lienzo (60%)** | `--bg-main` | `#ecf1f6` | `#090c12` | Base |
| **Superficie sólida (30%)** | `--bg-surface-solid` | `#f7f9fc` | `#111622` | Superficie |
| **Vidrio físico (30%)** | `--bg-surface` | `rgba(248, 251, 255, 0.72)` | `rgba(20, 26, 38, 0.72)` | Compuesto alpha |
| **Tinta primaria** | `--text-primary` | `#101522` | `#f2f6fa` | WCAG AAA (`>= 14:1`) |
| **Tinta secundaria** | `--text-secondary` | `#465164` | `#a4b1c4` | WCAG AAA (`>= 7:1`) |
| **Tinta terciaria** | `--text-tertiary` | `#556277` | `#8b99af` | WCAG AA (`>= 4.5:1`) |
| **Ancla Obsidiana (10%)** | `--control-active-bg` / `-text` | `#101522` / `#f7f9fc` | `#f2f6fa` / `#101522` | WCAG AAA (`> 16:1`) |
| **Acento óptico único** | `--accent` / `--accent-text` | `#1d5ce6` / `#ffffff` | `#5ea0ff` / `#090c12` | WCAG AA / AAA |
| **Semánticos** | `--success-solid` / `--danger-solid` / `--warning-solid` | `#116932` / `#b91c1c` / `#9a4408` | `#4ade80` / `#f87171` / `#fbbf24` | Verificado AA/AAA |

---

## Instalación y Uso

### 1. Google Antigravity (Plugin Nativo + Skills + Hooks + Subagente + Temas)

```bash
# Opción A: Clonar e instalar directamente con el CLI de Antigravity
git clone https://github.com/solopez-pedro/Loupe.git
agy plugin validate --strict ./Loupe
agy plugin install ./Loupe

# Opción B: Instalador multi-agente cero-dependencias (incluye temas CLI en ~/.gemini/antigravity-cli/themes/)
node Loupe/scripts/install.js --target antigravity --scope global

# Opcional: instalar en un proyecto específico e inicializar memoria persistente
node Loupe/scripts/install.js --target antigravity --scope project --dest ./mi-proyecto --init-memory
```

Una vez activo en Antigravity, invoca `/loupe`, `/loupe-audit`, `/loupe-mem`, el subagente `loupe-auditor` o aplica los temas con `/theme` (`Loupe Optical Craft (Light)` / `Loupe Optical Craft (Dark)`).

### 2. Claude Code, Cursor, Codex, Pi y Ecosistemas Abiertos

```bash
# Claude Code (global)
git clone https://github.com/solopez-pedro/Loupe.git ~/.claude/skills/loupe

# Claude Code (local por proyecto)
git clone https://github.com/solopez-pedro/Loupe.git .claude/skills/loupe

# Pi, Codex, Cursor & Open Agent Skills (~/.agents/skills)
git clone https://github.com/solopez-pedro/Loupe.git ~/.agents/skills/loupe

# O instalar en todos los entornos compatibles de una sola vez
node Loupe/scripts/install.js --target all --scope global
```

### 3. Migración desde `web-atelier` (`--clean-legacy`)

Si tenías instalada una versión previa bajo el nombre `web-atelier`, el instalador incluye `--clean-legacy` para retirar de forma segura directorios, temas y enlaces heredados al instalar **Loupe v1.1.0**:

```bash
# Migración global limpia en Antigravity (retira rutas y temas previos web-atelier)
node Loupe/scripts/install.js --target antigravity --scope global --clean-legacy

# Migración limpia en todos los agentes instalados (Claude Code, Cursor, Codex, Pi, Antigravity)
node Loupe/scripts/install.js --target all --scope global --clean-legacy
```

* En tus proyectos existentes, actualiza las referencias opcionales de exclusión a `<!-- loupe-ignore -->`, `/* loupe-ignore-start */` / `/* loupe-ignore-end */` y `data-loupe-ignore="true"`, y tus claves de chrome a `loupe-theme` / `loupe-font`.

### 4. Desarrollo Local y Puertas de Calidad

```bash
npm test                        # Suite unitaria Anti-Slop, concéntricos, blur-budget, no-layout-morph-transition, Input UX, deriva y WCAG
npm run audit:files             # Auditoría completa de index.html, showcase.html, news.html y styles/*.css
npm run audit:files -- --changed # Auditoría incremental solo sobre archivos HTML/CSS modificados en git
npm run audit:tokens            # Paridad 100% entre styles/loupe-tokens.css, configs/theme.json y themes/
npm run audit:wcag              # Contraste matemático WCAG 2.2 AA (Óptica Glacial, Cámara Oscura, Liquid Lens y temas)
npm run validate:antigravity    # Valida plugin.json (1.1.0), .agents/*.json, skills, rules, subagente, temas y hooks
npm run audit:syntax            # Sintaxis JS de todos los scripts y hooks
npm run validate:theme-json     # Validez de configs/theme.json (WordPress FSE v3)
npm run audit:screen            # Auditoría multi-viewport (Playwright si está instalado, o fallback estático)
```

---

## Estructura del Repositorio

```text
Loupe/
├── .antigravity-plugin/
│   └── plugin.json                        # [v1.1.0] Manifiesto nativo multiproveedor Antigravity (loupe)
├── .agents/
│   ├── skills.json                        # Autodescubrimiento de skills en workspace y Remote Agents
│   └── agents.json                        # Autodescubrimiento del subagente auditor
├── agents/
│   └── loupe-auditor.md                   # [v1.1.0] Subagente independiente solo lectura (view_file, Anti-Slop + blur/morph + concéntricos)
├── docs/memory/                           # Dogfooding: ADRs (incl. ADR-008), componentes, glosario, preguntas, defectos
├── rules/
│   └── AGENTS.md                          # [v1.1.0] Guardarraíles portables activos del plugin (< 24 KB)
├── skills/
│   ├── loupe/SKILL.md                     # [v1.1.0] Flujo completo de 10 fases (/loupe)
│   ├── loupe-audit/SKILL.md               # [v1.1.0] Auditoría quirúrgica sin brainstorming (/loupe-audit)
│   └── loupe-mem/SKILL.md                 # [v1.1.0] Memoria persistente y reporte simple (/loupe-mem)
├── themes/
│   ├── loupe-optical-light.json           # Tema Antigravity Óptica Glacial Claro (WCAG AA)
│   └── loupe-optical-dark.json            # Tema Antigravity Cámara Oscura (WCAG AA)
├── scripts/
│   ├── lib/wcag-contrast.js               # Motor WCAG 2.2 AA compartido (CLI + navegador)
│   ├── hooks/{session-start,post-tool-use,stop-gate}.js  # Hooks nativos Antigravity
│   ├── liquid-lens.js                     # [v1.1.0] Motor Liquid Lens cero-dependencias (Dock, Morphing Menu, Dynamic Pill)
│   ├── loupe-chrome.js                    # Cabecera single-DOM (<nav>), drawer < 880px, inert y localStorage
│   ├── loupe-overlay.js                   # Modo Lupa: inspector óptico interactivo en vivo
│   ├── loupe-auditor.js                   # [v1.1.0] Motor compartido Anti-Slop + audit-concentric + blur-budget + no-layout-morph-transition
│   ├── audit-files.js                     # Auditor CLI real HTML/CSS (admite --changed)
│   ├── audit-tokens.js                    # Validador de paridad 100% de tokens Industrial Ice-Glass (CSS / theme.json / temas)
│   ├── audit-wcag.js                      # [v1.1.0] Auditor CLI WCAG 2.2 AA (tokens, Liquid Lens, Dynamic Pill y temas)
│   ├── validate-antigravity.js            # Validador integral de compatibilidad Antigravity
│   ├── install.js                         # Instalador multi-agente (--init-memory, --clean-legacy)
│   ├── test-auditor.js                    # Suite unitaria (npm test)
│   ├── audit-screen.js                    # Auditor visual multi-viewport (Playwright / estático)
│   └── update-skill.js                    # Actualizador local con puertas de calidad
├── references/                            # 19 módulos de referencia bajo divulgación progresiva (incl. liquid-lens-motion.md)
├── styles/
│   ├── loupe-tokens.css                   # Única fuente de tokens Industrial Ice-Glass claro/oscuro sincronizada
│   ├── loupe-chrome.css                   # Estilos de cabecera única, .tech-chip y .loupe-dynamic-pill
│   └── {landing,showcase,news}.css        # Estilos modulares del showcase (blur-budget <= 10, cero inline)
├── configs/theme.json                     # WordPress FSE v3 sincronizado con styles/loupe-tokens.css
├── hooks.json                             # Configuración de hooks (loupe-memory-check, loupe-edit-guard, loupe-stop-gate)
├── favicon.svg                            # Emblema óptico SVG de Loupe
├── AGENTS.md                              # Contrato operativo y comandos del repositorio
├── HANDOFF.md                             # Bitácora append-only con 6 campos fijos
├── DESIGN-SPEC.md                         # Especificación arquitectónica completa (hasta PARTE H · Loupe v1.1.0)
├── SKILL.md                               # Punto de entrada raíz (< 16 KB, retrocompatible Claude/Cursor/Codex/Pi)
├── llms.txt · robots.txt · sitemap.xml    # Descubrimiento SEO/AEO/GEO/LLMO
├── index.html · showcase.html · news.html # Web showcase y laboratorio interactivo en GitHub Pages
└── package.json                           # Manifiesto loupe-design@1.1.0 y scripts de calidad
```

---

## Origen, Atribución y Licencia

**Loupe v1.1.0** evoluciona directamente a partir de **WebAtelier v2.6.0**, creado originalmente por **[@BenjaminMurga](https://github.com/BenjaminMurga)**, y de sus iteraciones posteriores (`v2.7.0`–`v3.1.0` y `Loupe v1.0.0`) mantenidas por **[@solopez-pedro](https://github.com/solopez-pedro)**. El archivo [LICENSE](LICENSE) (MIT License) se conserva íntegro y sin alteraciones respetando plenamente el crédito original.

* **Mantenido por:** [@solopez-pedro](https://github.com/solopez-pedro)
* **Origen:** WebAtelier v2.6.0 por [@BenjaminMurga](https://github.com/BenjaminMurga)
* **Repositorio:** [solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe)
* **Licencia:** [MIT License](LICENSE)
