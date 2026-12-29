# Loupe · Precision Optical Instrument (v1.0.0)

[![GitHub Pages Live](https://img.shields.io/badge/Live%20Showcase-GitHub%20Pages-141518.svg)](https://solopez-pedro.github.io/Loupe/)
[![Optical Craft Lab](https://img.shields.io/badge/Interactive%20Lab-Optical%20Craft-2563EB.svg)](https://solopez-pedro.github.io/Loupe/showcase.html)
[![Quality Gate](https://github.com/solopez-pedro/Loupe/actions/workflows/loupe-quality-gate.yml/badge.svg)](https://github.com/solopez-pedro/Loupe/actions/workflows/loupe-quality-gate.yml)
[![Deploy GitHub Pages](https://github.com/solopez-pedro/Loupe/actions/workflows/pages.yml/badge.svg)](https://github.com/solopez-pedro/Loupe/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/Version-1.0.0-141518.svg)](https://solopez-pedro.github.io/Loupe/news.html)
[![Antigravity Native](https://img.shields.io/badge/Antigravity-Native%20Plugin-2563EB.svg)](#instalación-y-uso)
[![Accessibility: WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA%20%2F%20AAA-116932.svg)](https://solopez-pedro.github.io/Loupe/showcase.html#lab-wcag)
[![License: MIT](https://img.shields.io/badge/License-MIT-475061.svg)](LICENSE)

> **Sitio en vivo:** [https://solopez-pedro.github.io/Loupe/](https://solopez-pedro.github.io/Loupe/)  
> **Laboratorio Interactivo Optical Craft & Spatial Studio Glass:** [https://solopez-pedro.github.io/Loupe/showcase.html](https://solopez-pedro.github.io/Loupe/showcase.html)  
> **Historial de Versiones:** [https://solopez-pedro.github.io/Loupe/news.html](https://solopez-pedro.github.io/Loupe/news.html)  
> **Repositorio:** [https://github.com/solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe) · **Paquete npm:** `loupe-design@1.0.0`  
> **Compatibilidad:** **Google Antigravity (Plugin Nativo: App, CLI `agy`, IDE y Remote Agents)**, Claude Code, Cursor, Codex, Pi y agentes compatibles con Agent Skills.

**Loupe v1.0.0 ("Precision Optical Instrument")** es un instrumento óptico de precisión para dirección de arte digital e ingeniería frontend. Combina Apple HIG, Optical Craft, Spatial Studio Glass y disciplina sustractiva Anti-Slop con puertas de calidad cero-dependencias: **Modo Lupa** en vivo (`scripts/loupe-overlay.js`), paridad determinista de tokens (`npm run audit:tokens`), auditoría de radios concéntricos (`audit-concentric`) y diffs incrementales (`--changed`), navegación single-DOM (`scripts/loupe-chrome.js`), presupuesto `<= 10` superficies `backdrop-filter: blur()` y verificación matemática WCAG 2.2 AA en modo claro y oscuro.

---

## Comandos Rápidos (`/loupe`, `/loupe-audit`, `/loupe-mem`)

Loupe se divide en **3 skills modulares** (optimizadas `< 24 KB` con *negative triggers* explícitos) y un **subagente auditor independiente de solo lectura**:

| Comando / Agente | Archivo | Cuándo usarlo |
| :--- | :--- | :--- |
| **`/loupe`** | `SKILL.md` · `skills/loupe/SKILL.md` | Diseñar, construir o rediseñar sitios web, landings, sistemas UI o WordPress Block Themes siguiendo el flujo de 10 fases con **Hard Gate** (`DESIGN-SPEC.md` aprobado antes de codificar). |
| **`/loupe-audit`** | `skills/loupe-audit/SKILL.md` | Auditoría quirúrgica inmediata sobre proyectos existentes (Anti-Slop, `audit-concentric`, `npm run audit:tokens`, WCAG 2.2 AA, Dead UI, Input UX y 18 dimensiones QA) sin entrar en brainstorming. |
| **`/loupe-mem`** | `skills/loupe-mem/SKILL.md` | Inicializar o actualizar memoria persistente (`AGENTS.md`, `HANDOFF.md` *append-only* de 6 campos, `DESIGN-SPEC.md`, `docs/memory/`) y emitir reportes finales en lenguaje simple. |
| **`loupe-auditor`** | `agents/loupe-auditor.md` | Subagente independiente estrictamente de **solo lectura** (`view_file`, `run_command`, `send_message`) para verificación imparcial antes de entregar. |

---

## Novedades de Loupe v1.0.0: Precision Optical Instrument

* **Modo Lupa (`scripts/loupe-overlay.js`):** overlay óptico interactivo sin dependencias (montado en `showcase.html`, activable con `[data-loupe-toggle]` o tecla `L`) que inspecciona en vivo radios concéntricos (`R_ext - pad = R_in`, tolerancia `±2px`), hitboxes táctiles (`< 44×44px`) y líneas verticales *hairline* de alineación Gestalt.
* **Paridad Multi-Superficie de Tokens (`npm run audit:tokens`):** `scripts/audit-tokens.js` valida sincronización 100% entre `styles/loupe-tokens.css`, `configs/theme.json` (WordPress FSE v3) y `themes/loupe-optical-{light,dark}.json`.
* **Radios Concéntricos (`audit-concentric`) y Auditoría Incremental (`--changed`):** `scripts/loupe-auditor.js` verifica la fórmula $R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$ y `npm run audit:files -- --changed` audita exclusivamente los archivos HTML/CSS modificados en `git diff`.
* **Cabecera Canónica Single-DOM (`scripts/loupe-chrome.js` + `styles/loupe-chrome.css`):** un único `<nav id="primary-nav">` compartido en `index.html`, `showcase.html` y `news.html` (`< 880px` drawer denso con `inert`, focus trap, `--header-height` dinámico y persistencia en `localStorage` bajo `loupe-theme` y `loupe-font`).
* **Reglas Ópticas Refinadas (`references/optical-craft-and-lighting.md`):**
  * **Optical Padding Compensation (§4.4):** píldoras y botones con ícono inicial o final compensan el *padding* del lado del glifo (`12px` lado ícono / `16px` lado texto) para equilibrar masa visual.
  * **Calibrated Physical Easing (§6.5):** curvas físicas de desaceleración calibradas sin rebote caricaturesco, alineadas con los invariantes de `21ar/open-ui`.
* **Hooks Nativo-Antigravity (`hooks.json`):** `loupe-memory-check` (`SessionStart`), `loupe-edit-guard` (`PostToolUse`) y `loupe-stop-gate` (`Stop` con guardia anti-bucle `continuationActive`), junto a exclusiones explícitas `<!-- loupe-ignore -->`, `/* loupe-ignore-start */` / `/* loupe-ignore-end */` y `data-loupe-ignore="true"`.

---

## Filosofía Optical Craft & Paleta Sincronizada (WCAG 2.2 AA)

Toda la arquitectura visual sigue [DESIGN-SPEC.md](DESIGN-SPEC.md) y [references/optical-craft-and-lighting.md](references/optical-craft-and-lighting.md):

1. **Regla Cromática 60-30-10:** 60% lienzo alabastro (`#F4F6FA`) / obsidiana nocturna (`#0B0D12`) con velos ambientales tenues; 30% **Liquid Glass físico de 4 capas** (`<= 10` superficies por vista) y superficies sólidas de lectura; 10% **Ancla Obsidiana** (`#141518` / `#FFFFFF`, `> 16:1`) y acento cobalto (`#2563EB` / `#60A5FA`).
2. **Fuente de Luz Única (Arriba-Izquierda):** superficies convexas con `--specular-rim` + sombra multi-stop abajo-derecha; cavidades cóncavas con `--shadow-concave`; prohibición determinista de glow neón imposible.
3. **Disciplina Sustractiva Anti-Slop ([references/anti-ai-design.md](references/anti-ai-design.md)):** 10 reglas de producto en 5 categorías (cero bordes laterales cromáticos, Pase Sustractivo en 2 rondas, cero modales anidados, copy llano, badges solo en excepciones, `CLS = 0`, fila clickeable completa, *Study real apps* y un único skeleton exacto).

| Rol | Token CSS (`styles/loupe-tokens.css`) | Modo Claro | Modo Oscuro | Contraste (`npm run audit:wcag`) |
| :--- | :--- | :--- | :--- | :---: |
| **Lienzo (60%)** | `--bg-main` | `#f4f6fa` | `#0b0d12` | Base |
| **Vidrio elevado (30%)** | `--bg-surface-elevated` | `rgba(255, 255, 255, 0.88)` | `rgba(34, 38, 48, 0.86)` | Superficie |
| **Tinta primaria** | `--text-primary` | `#141518` | `#f4f6fa` | `18.09:1` / `14.61:1` (AAA) |
| **Tinta secundaria** | `--text-secondary` | `#475061` | `#a7b0c0` | `8.04:1` / `7.24:1` (AAA) |
| **Tinta terciaria** | `--text-tertiary` | `#505a6c` | `#8e99ad` | `6.89:1` / `5.50:1` (AA) |
| **Ancla Obsidiana (10%)** | `--control-active-bg` / `-text` | `#141518` / `#ffffff` | `#f4f6fa` / `#141518` | `18.26:1` / `16.87:1` (AAA) |
| **Acento semántico** | `--accent` / `--accent-text` | `#2563eb` / `#ffffff` | `#60a5fa` / `#0b0d12` | `5.17:1` / `7.64:1` (AA/AAA) |
| **Éxito / Peligro** | `--success-solid` / `--danger-solid` | `#116932` / `#b91c1c` | `#4ade80` / `#f87171` | Verificado AA/AAA |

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

Si tenías instalada una versión previa bajo el nombre `web-atelier`, el instalador incluye `--clean-legacy` para retirar de forma segura directorios, temas y enlaces heredados al instalar **Loupe v1.0.0**:

```bash
# Migración global limpia en Antigravity (retira rutas y temas previos web-atelier)
node Loupe/scripts/install.js --target antigravity --scope global --clean-legacy

# Migración limpia en todos los agentes instalados (Claude Code, Cursor, Codex, Pi, Antigravity)
node Loupe/scripts/install.js --target all --scope global --clean-legacy
```

* En tus proyectos existentes, actualiza las referencias opcionales de exclusión a `<!-- loupe-ignore -->`, `/* loupe-ignore-start */` / `/* loupe-ignore-end */` y `data-loupe-ignore="true"`, y tus claves de chrome a `loupe-theme` / `loupe-font`.

### 4. Desarrollo Local y Puertas de Calidad

```bash
npm test                        # Suite unitaria Anti-Slop, concéntricos, Input UX, CSS/HTML, deriva y WCAG
npm run audit:files             # Auditoría completa de index.html, showcase.html, news.html y styles/*.css
npm run audit:files -- --changed # Auditoría incremental solo sobre archivos HTML/CSS modificados en git
npm run audit:tokens            # Paridad 100% entre styles/loupe-tokens.css, configs/theme.json y themes/
npm run audit:wcag              # Contraste matemático WCAG 2.2 AA (claro, oscuro, componentes y temas)
npm run validate:antigravity    # Valida plugin.json, .agents/*.json, skills, rules, subagente, temas y hooks
npm run audit:syntax            # Sintaxis JS de todos los scripts y hooks
npm run validate:theme-json     # Validez de configs/theme.json (WordPress FSE v3)
npm run audit:screen            # Auditoría multi-viewport (Playwright si está instalado, o fallback estático)
```

---

## Estructura del Repositorio

```text
Loupe/
├── .antigravity-plugin/
│   └── plugin.json                        # [v1.0.0] Manifiesto nativo multiproveedor Antigravity (loupe)
├── .agents/
│   ├── skills.json                        # Autodescubrimiento de skills en workspace y Remote Agents
│   └── agents.json                        # Autodescubrimiento del subagente auditor
├── agents/
│   └── loupe-auditor.md                   # [v1.0.0] Subagente independiente solo lectura (view_file, Anti-Slop + tokens + concéntricos)
├── docs/memory/                           # Dogfooding: ADRs (incl. ADR-007), componentes, glosario, preguntas, defectos
├── rules/
│   └── AGENTS.md                          # [v1.0.0] Guardarraíles portables activos del plugin (< 24 KB)
├── skills/
│   ├── loupe/SKILL.md                     # [v1.0.0] Flujo completo de 10 fases (/loupe)
│   ├── loupe-audit/SKILL.md               # [v1.0.0] Auditoría quirúrgica sin brainstorming (/loupe-audit)
│   └── loupe-mem/SKILL.md                 # [v1.0.0] Memoria persistente y reporte simple (/loupe-mem)
├── themes/
│   ├── loupe-optical-light.json           # Tema Antigravity Loupe Optical Craft Claro (WCAG AA)
│   └── loupe-optical-dark.json            # Tema Antigravity Loupe Optical Craft Oscuro (WCAG AA)
├── scripts/
│   ├── lib/wcag-contrast.js               # Motor WCAG 2.2 AA compartido (CLI + navegador)
│   ├── hooks/{session-start,post-tool-use,stop-gate}.js  # Hooks nativos Antigravity
│   ├── loupe-chrome.js                    # [v1.0.0] Cabecera single-DOM (<nav>), drawer < 880px, inert y localStorage
│   ├── loupe-overlay.js                   # [v1.0.0] Modo Lupa: inspector óptico interactivo en vivo
│   ├── loupe-auditor.js                   # [v1.0.0] Motor compartido DOM + Input UX + CSS/HTML + Anti-Slop + audit-concentric
│   ├── audit-files.js                     # [v1.0.0] Auditor CLI real HTML/CSS (admite --changed)
│   ├── audit-tokens.js                    # [v1.0.0] Validador de paridad 100% de tokens CSS / theme.json / temas
│   ├── audit-wcag.js                      # Auditor CLI de contraste WCAG 2.2 AA (tokens, componentes y temas)
│   ├── validate-antigravity.js            # Validador integral de compatibilidad Antigravity
│   ├── install.js                         # Instalador multi-agente (--init-memory, --clean-legacy)
│   ├── test-auditor.js                    # Suite unitaria (npm test)
│   ├── audit-screen.js                    # Auditor visual multi-viewport (Playwright / estático)
│   └── update-skill.js                    # Actualizador local con puertas de calidad
├── references/                            # 18 módulos de referencia bajo divulgación progresiva (incl. Apple HIG y Spatial Studio Glass)
├── styles/
│   ├── loupe-tokens.css                   # Única fuente de tokens claro/oscuro sincronizada
│   ├── loupe-chrome.css                   # Estilos de cabecera única y drawer compartido
│   └── {landing,showcase,news}.css        # Estilos modulares del showcase (<= 10 blur, cero inline)
├── configs/theme.json                     # WordPress FSE v3 sincronizado con styles/loupe-tokens.css
├── hooks.json                             # Configuración de hooks (loupe-memory-check, loupe-edit-guard, loupe-stop-gate)
├── favicon.svg                            # Emblema óptico SVG de Loupe
├── AGENTS.md                              # Contrato operativo y comandos del repositorio
├── HANDOFF.md                             # Bitácora append-only con 6 campos fijos
├── DESIGN-SPEC.md                         # Especificación arquitectónica completa (hasta PARTE G · Loupe v1.0.0)
├── SKILL.md                               # Punto de entrada raíz (retrocompatible Claude/Cursor/Codex/Pi)
├── llms.txt · robots.txt · sitemap.xml    # Descubrimiento SEO/AEO/GEO/LLMO
├── index.html · showcase.html · news.html # Web showcase y laboratorio interactivo en GitHub Pages
└── package.json                           # Manifiesto loupe-design@1.0.0 y scripts de calidad
```

---

## Origen, Atribución y Licencia

**Loupe v1.0.0** evoluciona directamente a partir de **WebAtelier v2.6.0**, creado originalmente por **[@BenjaminMurga](https://github.com/BenjaminMurga)**, y de sus iteraciones posteriores (`v2.7.0`–`v3.1.0`) mantenidas por **[@solopez-pedro](https://github.com/solopez-pedro)**. El archivo [LICENSE](LICENSE) (MIT License) se conserva íntegro y sin alteraciones respetando plenamente el crédito original.

* **Mantenido por:** [@solopez-pedro](https://github.com/solopez-pedro)
* **Origen:** WebAtelier v2.6.0 por [@BenjaminMurga](https://github.com/BenjaminMurga)
* **Repositorio:** [solopez-pedro/Loupe](https://github.com/solopez-pedro/Loupe)
* **Licencia:** [MIT License](LICENSE)
