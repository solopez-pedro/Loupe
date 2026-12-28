# WebAtelier · Craft Revamp — Product Craft & Subtractive Discipline (v3.1.0)

[![GitHub Pages Live](https://img.shields.io/badge/Live%20Showcase-GitHub%20Pages-141518.svg)](https://solopez-pedro.github.io/WebAtelier/)
[![Optical Craft Lab](https://img.shields.io/badge/Interactive%20Lab-Optical%20Craft-2563EB.svg)](https://solopez-pedro.github.io/WebAtelier/showcase.html)
[![Anti-AI Quality Gate](https://github.com/solopez-pedro/WebAtelier/actions/workflows/anti-ai-quality-gate.yml/badge.svg)](https://github.com/solopez-pedro/WebAtelier/actions/workflows/anti-ai-quality-gate.yml)
[![Deploy GitHub Pages](https://github.com/solopez-pedro/WebAtelier/actions/workflows/pages.yml/badge.svg)](https://github.com/solopez-pedro/WebAtelier/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/Version-3.1.0-141518.svg)](https://solopez-pedro.github.io/WebAtelier/news.html)
[![Antigravity Native](https://img.shields.io/badge/Antigravity-Native%20Plugin-2563EB.svg)](#instalación-y-uso)
[![Accessibility: WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA%20%2F%20AAA-116932.svg)](https://solopez-pedro.github.io/WebAtelier/showcase.html#lab-wcag)
[![License: MIT](https://img.shields.io/badge/License-MIT-475061.svg)](LICENSE)

> **Sitio en vivo:** [https://solopez-pedro.github.io/WebAtelier/](https://solopez-pedro.github.io/WebAtelier/)  
> **Laboratorio Interactivo Optical Craft & Spatial Studio Glass:** [https://solopez-pedro.github.io/WebAtelier/showcase.html](https://solopez-pedro.github.io/WebAtelier/showcase.html)  
> **Historial de Versiones:** [https://solopez-pedro.github.io/WebAtelier/news.html](https://solopez-pedro.github.io/WebAtelier/news.html)  
> **Repositorio:** [https://github.com/solopez-pedro/WebAtelier](https://github.com/solopez-pedro/WebAtelier)  
> **Compatibilidad:** **Google Antigravity (Plugin Nativo: App, CLI `agy`, IDE y Remote Agents)**, Claude Code, Cursor, Codex, Pi y agentes compatibles con Agent Skills.

**WebAtelier v3.1.0 ("Craft Revamp — Verified Zero-Slop & Single-DOM Chrome")** combina dirección de arte, disciplina sustractiva y puertas de calidad deterministas: **10 reglas Anti-Slop** en 5 categorías, **navegación única en el DOM** (`< 880px`) gestionada por `scripts/site-chrome.js`, presupuesto estricto de `<= 10` superficies con `backdrop-filter: blur()`, auditorías CLI/DOM/Hook sin estilos `style="..."` inline y verificación matemática WCAG 2.2 AA en todos los estados y pares de componentes.

---

## Novedades de v3.1.0: Craft Revamp — 21 Hallazgos Resueltos de Raíz

* **Cabecera Canónica Single-DOM (`scripts/site-chrome.js`):** un único `<nav id="primary-nav">` en el DOM compartido por `index.html`, `showcase.html` y `news.html`, que opera en línea en `>= 880px` y como drawer denso (`--bg-drawer-surface`) en `< 880px` con `inert`, focus trap, `--header-height` dinámico y persistencia en `localStorage` de tema (`webatelier:theme`) y escala tipográfica (`webatelier:font`).
* **Presupuesto de Vidrio (`<= 10` Blur), Cero Estilos Inline y Pase Sustractivo Real:** `index.html` depurado de 13 a **7 secciones enfocadas** sin duplicar `showcase.html`, cero atributos `style="..."` inline en las 3 páginas, radios concéntricos estrictos y 2 tabs limpios en `#playground` con navegación por teclado completa.
* **WCAG 2.2 AA Verificado de Raíz y Auditores sin Puntos Ciegos:** tokens calibrados (`--text-secondary`, `--text-tertiary`, `--danger-solid`, `--success-solid`, `--success-contrast-text`, `--horizon-scrim-mid`), detección determinista de `<nav>` duplicados y estilos inline en `scripts/audit-files.js`, `sitemap.xml` para SEO/GEO, protocolo opcional `21ar/open-ui` (*Study real apps*) y soporte `view_file` en el subagente `agents/webatelier-auditor.md`.

---

## Novedades de v3.0.0: Unslop Edition — Product Craft & Subtractive Discipline

* **Catálogo Anti-Slop en 5 categorías ([`references/anti-ai-design.md`](references/anti-ai-design.md)):** Visual, Copy y Densidad, Interacción y Flujos, Estabilidad y Carga, y Arquitectura y Código — integrando las **10 reglas** de disciplina sustractiva sin duplicidades:
  1. **No colored left borders** (`border-left >= 3px` cromáticos prohibidos en tarjetas/filas; exentos `blockquote` y rieles neutros `1px`).
  2. **Delete extra text** (eliminar párrafos obvios en modales/secciones, ayudas redundantes bajo inputs autoexplicativos y disclaimers innecesarios bajo CTAs).
  3. **Never nest modals** (`CRITICAL_REJECT`; resolver sub-flujos inline).
  4. **Write plain copy** (cero saludos de relleno ni copy publicitario en controles UI).
  5. **Critique it, then delete more** (Pase Sustractivo obligatorio en 2 rondas antes de QA).
  6. **Badges are for exceptions** (nunca pills de estado normal en todas las filas).
  7. **No layout shift (`CLS = 0`)** (`width`+`height` o `aspect-ratio` explícito en todo medio/embed).
  8. **Make the full row clickable** (chevron discreto en toda la fila; prohibido enlace chico `"Ver"`/`"View"`).
  9. **Study real apps** (respetar convenciones probadas y memoria muscular en Fase 1 y Fase 4, apoyado opcionalmente en `21ar/open-ui`).
  10. **Use one skeleton** (único skeleton de geometría exacta sin flashear estado vacío y respetando `prefers-reduced-motion`).
* **Validaciones automatizadas en `npm test`:** activas en `npm run audit:files`, el hook `PostToolUse` de Antigravity y GitHub Actions.
* **Dogfooding + Demo interactiva "UI Slop vs. Unslopped v3.0" en [`index.html#playground`](https://solopez-pedro.github.io/WebAtelier/#playground):** `CLS = 0` en todas las imágenes del sitio, hero y secciones depuradas con Pase Sustractivo y comparador interactivo en vivo.

---

## Novedades de v2.9.0: Spatial Studio Glass & Micro-Telemetry

* **Nuevo módulo dedicado [`references/spatial-studio-glass.md`](references/spatial-studio-glass.md)** (enlazado desde `references/optical-craft-and-lighting.md` §8 y `SKILL.md`):
  * **Atmospheric Horizon Dissolve + Atmospheric Contrast Scrim:** disolución en niebla con `mask-image` hacia la placa de vidrio inferior y velo direccional obligatorio verificado `>= 4.5:1` en `npm run audit:wcag`.
  * **Zero-Dependency Micro-Telemetry:** arco de trayectoria SVG con marcador de vidrio, barra de espectro continuo con *glass thumb* translúcido, barra fina de alto contraste y métricas bicolores (`valor` en tinta primaria + `unidad` atenuada con `tabular-nums`).
  * **Floating Capsule Docks & Icon Semantics:** Arquetipo A (cápsula + FAB circular separado) y Arquetipo B (barra con FAB central elevado), con ícono activo en relleno sólido e inactivo en trazo `1.5px`, targets `>= 44×44px` y navegación única en el DOM.
  * **Media & Map Harmonization:** mini-mapas y previews en paleta neutra con radios concéntricos estrictos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{pad})$).
* **Studio Floor 3D + Glass HUD Callouts (`references/motion-3d.md` §7 y `scripts/landing-3d.js`):** escenario Three.js transparente (`alpha: true`) apoyado sobre el piso luminoso del estudio con `THREE.ShadowMaterial` (sombra de contacto real adaptada a claro/oscuro) y 2 callouts flotantes de vidrio sincronizados con los materiales, conservando `dispose()`, `IntersectionObserver` y `prefers-reduced-motion`.
* **6.º Arquetipo Estético Oficial (`references/design-brainstorming.md`):** *Spatial Studio Glass* para dashboards, telemetría, IoT, movilidad y configuradores 3D.
* **Laboratorio 6 en Vivo ([`showcase.html#lab-telemetry`](https://solopez-pedro.github.io/WebAtelier/showcase.html#lab-telemetry)):** prueba interactiva de *Atmospheric Contrast Scrim*, trayectoria SVG, *glass thumb* espectral, barra fina, mini-mapa neutro concéntrico y docks flotantes Arquetipo A/B.

---

## Novedades de v2.8.0: Antigravity Native & Automated Craft

### 1. Compatibilidad Nativa Total con Google Antigravity
* **Plugin Multiproveedor sin colisiones (`.antigravity-plugin/plugin.json`):** preparado para `agy plugin install` y `agy plugin validate --strict`, conviviendo con `SKILL.md` en la raíz (100% retrocompatible con Claude Code, Cursor, Codex y Pi).
* **Autodescubrimiento automático (`.agents/skills.json` y `.agents/agents.json`):** funciona al instante al abrir o adjuntar el repositorio en Antigravity App, CLI y **Remote Agents**.
* **3 Skills Modulares optimizadas para el presupuesto de 20,000 tokens** (todas `< 24 KB` y con *negative triggers* explícitos):
  * `/web-atelier` — flujo completo de 10 fases con Hard Gate (`SKILL.md` / `skills/web-atelier/SKILL.md`).
  * `/web-atelier-audit` — auditoría quirúrgica (Anti-AI, Optical Craft, WCAG, Dead UI e Input UX) sin brainstorming.
  * `/web-atelier-memory` — inicialización y mantenimiento de `AGENTS.md`, `HANDOFF.md`, ADRs y reporte en lenguaje simple.
* **Hooks de Ciclo de Vida (`hooks.json`):**
  * `SessionStart` (`scripts/hooks/session-start.js`): verifica memoria del repo e inyecta el protocolo de lectura.
  * `PostToolUse` (`scripts/hooks/post-tool-use.js`): audita `.html`/`.css` al instante tras cada edición y alerta si detecta `CRITICAL_REJECT` o `HIGH`.
  * `Stop` (`scripts/hooks/stop-gate.js`): recuerda auditar y actualizar `HANDOFF.md` tras cambios de UI, con guardia `continuationActive` anti-bucle.
* **Subagente Auditor de Solo Lectura (`agents/webatelier-auditor.md`):** evalúa proyectos de forma independiente sin editar archivos ni contaminar el contexto principal.
* **Flujo Dual de Inspección Visual (Fases 8–10):** usa el **Browser subagent nativo de Antigravity** para revisar 4 viewports y estilos computados en vivo sin exigir Playwright local, manteniendo `scripts/audit-screen.js` para CI y otros agentes.
* **Temas Adaptativos Oficiales (`/theme`):** `themes/webatelier-optical-light.json` (`#F4F6FA` / `#141518` / `#2563EB`) y `themes/webatelier-optical-dark.json` (`#0B0D12` / `#F4F6FA` / `#60A5FA`), verificados matemáticamente WCAG 2.2 AA.

### 2. Auditores CLI Cero-Dependencias, CSS Modern Baseline y Memoria Real
* **`npm run audit:files` (`scripts/audit-files.js`):** audita archivos `.html` y `.css` reales (incluyendo `index.html`, `showcase.html`, `news.html` y `styles/*.css` en CI): gradientes/emojis en `H1–H6`, halos neón imposibles, Dead UI `href="#"`, `input[type="number"]` monetario, `value` destructivo, `100vh` sin `100dvh`, `:hover` sin `@media (hover: hover)`, animaciones sin `prefers-reduced-motion` y **deriva visual entre páginas**.
* **`npm run audit:wcag` (`scripts/audit-wcag.js` + `scripts/lib/wcag-contrast.js`):** motor compartido de contraste WCAG 2.2 AA/AAA con composición alpha sobre superficies translúcidas (claro, oscuro y temas Antigravity).
* **`npm run validate:antigravity` (`scripts/validate-antigravity.js`):** valida manifiestos, límites de tamaño `< 24 KB`, subagente solo lectura, temas y pruebas en vivo de los 3 hooks.
* **Instalador Multi-Agente (`scripts/install.js`):** instala global o por proyecto en Antigravity, Claude Code, Cursor, Codex y Pi, e inicializa memoria con `--init-memory`.
* **CSS Modern Baseline (2025/2026) (`references/optical-craft-and-lighting.md` §6):** Popover API + `<dialog>` + `@starting-style`, CSS Anchor Positioning, Scroll-Driven Animations (`animation-timeline: view()`) con `prefers-reduced-motion`, y `oklch()` con respaldo sRGB.
* **Dogfooding de Memoria Persistente:** `AGENTS.md`, `HANDOFF.md` y `docs/memory/` activos y versionados en este mismo repositorio.

---

## Filosofía Optical Craft & Luminous Glass

Toda la arquitectura visual sigue [DESIGN-SPEC.md](DESIGN-SPEC.md) y [references/optical-craft-and-lighting.md](references/optical-craft-and-lighting.md):

1. **Regla Cromática 60-30-10:** 60% lienzo alabastro (`#F4F6FA`) / obsidiana nocturna (`#0B0D12`) con velos ambientales tenues; 30% **Liquid Glass físico de 4 capas** (`backdrop-filter: blur(22px) saturate(165%)`, borde especular + hairline 1px, refracción interna y elevación multi-stop); 10% **Ancla Obsidiana** (`#141518` / `#FFFFFF`, contraste `> 16:1`) y acento cobalto (`#2563EB` / `#60A5FA`).
2. **Fuente de Luz Única (Arriba-Izquierda):** superficies convexas con `--specular-rim` + sombra multi-stop abajo-derecha; cavidades cóncavas con `--shadow-concave`; prohibición determinista de glow neón imposible.
3. **Correcciones Ópticas y Cero Deriva:** radios concéntricos exactos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$), centrado óptico de íconos asimétricos, carriles Gestalt y única hoja de tokens ([styles/anti-ai-reset-and-tokens.css](styles/anti-ai-reset-and-tokens.css)).

| Rol | Token CSS | Modo Claro | Modo Oscuro | Contraste medido (`npm run audit:wcag`) |
| :--- | :--- | :--- | :--- | :---: |
| **Lienzo (60%)** | `--bg-main` | `#f4f6fa` | `#0b0d12` | Base |
| **Vidrio elevado (30%)** | `--bg-surface-elevated` | `rgba(255, 255, 255, 0.88)` | `rgba(34, 38, 48, 0.86)` | Superficie |
| **Tinta primaria** | `--text-primary` | `#141518` | `#f4f6fa` | `18.09:1` / `14.61:1` (AAA) |
| **Tinta secundaria** | `--text-secondary` | `#475061` | `#a7b0c0` | `8.04:1` / `7.24:1` (AAA) |
| **Tinta terciaria** | `--text-tertiary` | `#505a6c` | `#8e99ad` | `6.89:1` / `5.50:1` (AA) |
| **Ancla Obsidiana (10%)** | `--control-active-bg` / `-text` | `#141518` / `#ffffff` | `#f4f6fa` / `#141518` | `18.26:1` / `16.87:1` (AAA) |
| **Acento semántico** | `--accent` / `--accent-text` | `#2563eb` / `#ffffff` | `#60a5fa` / `#0b0d12` | `5.17:1` / `7.64:1` (AA/AAA) |

---

## Instalación y Uso

### 1. Google Antigravity (Plugin Nativo + Skills + Hooks + Subagente + Temas)

```bash
# Opción A: Clonar e instalar directamente con el CLI de Antigravity
git clone https://github.com/solopez-pedro/WebAtelier.git
agy plugin validate --strict ./WebAtelier
agy plugin install ./WebAtelier

# Opción B: Instalador multi-agente cero-dependencias (incluye temas CLI en ~/.gemini/antigravity-cli/themes/)
node WebAtelier/scripts/install.js --target antigravity --scope global

# Opcional: instalar en un proyecto específico e inicializar memoria persistente
node WebAtelier/scripts/install.js --target antigravity --scope project --dest ./mi-proyecto --init-memory
```

Una vez activo en Antigravity, usa `/web-atelier`, `/web-atelier-audit`, `/web-atelier-memory`, el subagente `webatelier-auditor` o aplica los temas con `/theme`.

### 2. Claude Code, Cursor, Codex, Pi y Ecosistemas Abiertos

```bash
# Claude Code (global)
git clone https://github.com/solopez-pedro/WebAtelier.git ~/.claude/skills/web-atelier

# Claude Code (local por proyecto)
git clone https://github.com/solopez-pedro/WebAtelier.git .claude/skills/web-atelier

# Pi, Codex, Cursor & Open Agent Skills (~/.agents/skills)
git clone https://github.com/solopez-pedro/WebAtelier.git ~/.agents/skills/web-atelier

# O instalar en todos los entornos compatibles de una sola vez
node WebAtelier/scripts/install.js --target all --scope global
```

### 3. Desarrollo Local y Puertas de Calidad

```bash
npm test                     # Suite unitaria Anti-Slop, Input UX, CSS/HTML estático, deriva y WCAG
npm run audit:files          # Auditoría real de index.html, showcase.html, news.html y styles/*.css
npm run audit:wcag           # Contraste matemático WCAG 2.2 AA (claro, oscuro, componentes y temas)
npm run validate:antigravity # Valida plugin.json, .agents/*.json, skills, rules, subagente, temas y hooks
npm run audit:syntax         # Sintaxis JS de todos los scripts y hooks
npm run validate:theme-json  # Validez de configs/theme.json (WordPress FSE v3)
npm run audit:screen         # Auditoría multi-viewport (Playwright si está instalado, o fallback estático)
```

---

## Estructura del Repositorio

```text
WebAtelier/
├── .antigravity-plugin/
│   └── plugin.json                        # [v3.1.0] Manifiesto nativo multiproveedor Antigravity
├── .agents/
│   ├── skills.json                        # Autodescubrimiento de skills en workspace y Remote Agents
│   └── agents.json                        # Autodescubrimiento del subagente auditor
├── agents/
│   └── webatelier-auditor.md              # [v3.1.0] Subagente independiente solo lectura (view_file, Anti-Slop + QA)
├── docs/memory/                           # Dogfooding: ADRs (incl. ADR-006), componentes, glosario, preguntas, defectos
├── rules/
│   └── AGENTS.md                          # [v3.1.0] Guardarraíles portables activos del plugin (< 24 KB)
├── skills/
│   ├── web-atelier/SKILL.md               # [v3.1.0] Flujo completo de 10 fases (/web-atelier)
│   ├── web-atelier-audit/SKILL.md         # [v3.1.0] Auditoría quirúrgica sin brainstorming (/web-atelier-audit)
│   └── web-atelier-memory/SKILL.md        # [v3.1.0] Memoria persistente y reporte simple (/web-atelier-memory)
├── themes/
│   ├── webatelier-optical-light.json      # Tema Antigravity Optical Craft Claro (WCAG AA)
│   └── webatelier-optical-dark.json       # Tema Antigravity Optical Craft Oscuro (WCAG AA)
├── scripts/
│   ├── lib/wcag-contrast.js               # Motor WCAG 2.2 AA compartido (CLI + navegador)
│   ├── hooks/{session-start,post-tool-use,stop-gate}.js  # Hooks nativos Antigravity
│   ├── site-chrome.js                     # [v3.1.0] Cabecera single-DOM (<nav>), drawer < 880px, inert y localStorage
│   ├── audit-files.js                     # [v3.1.0] Auditor CLI real HTML/CSS, single-DOM nav, inline drift y deriva
│   ├── audit-wcag.js                      # [v3.1.0] Auditor CLI de contraste WCAG 2.2 AA (tokens, componentes y temas)
│   ├── validate-antigravity.js            # Validador integral de compatibilidad Antigravity
│   ├── install.js                         # Instalador multi-agente y scaffolder de memoria
│   ├── anti-ai-dom-auditor.js             # Motor compartido DOM + Input UX + CSS/HTML + Anti-Slop v3.1 + deriva
│   ├── test-auditor.js                    # Suite unitaria (npm test)
│   ├── audit-screen.js                    # Auditor visual multi-viewport (Playwright / estático)
│   └── update-skill.js                    # Actualizador local con puertas de calidad
├── references/                            # 18 módulos de referencia bajo divulgación progresiva (incl. Spatial Studio Glass y CSS Modern Baseline)
├── styles/                                # Única fuente de tokens + estilos del showcase (<= 10 blur, cero inline)
├── hooks.json                             # Configuración de hooks en raíz del plugin
├── AGENTS.md                              # [v3.1.0] Contrato operativo y comandos del repositorio
├── HANDOFF.md                             # Bitácora append-only con 6 campos fijos
├── DESIGN-SPEC.md                         # Especificación arquitectónica v2.7.0 → v3.1.0 (Craft Revamp)
├── SKILL.md                               # [v3.1.0] Punto de entrada raíz (retrocompatible Claude/Cursor/Codex/Pi)
├── llms.txt · robots.txt · sitemap.xml    # [v3.1.0] Descubrimiento SEO/AEO/GEO/LLMO
├── index.html · showcase.html · news.html # Web showcase y laboratorio interactivo en GitHub Pages
└── package.json                           # Manifiesto v3.1.0 y scripts de calidad
```

---

## Mantenimiento y Licencia

* **Mantenido por:** [@solopez-pedro](https://github.com/solopez-pedro)
* **Repositorio:** [solopez-pedro/WebAtelier](https://github.com/solopez-pedro/WebAtelier)
* **Licencia:** [MIT License](LICENSE)
