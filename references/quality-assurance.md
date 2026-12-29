# Sistema de Evaluación de Calidad (18 Dimensiones) y Rechazo Automático

## 1. Metodología de Validación Real vs. Virtual
Inspirado en el protocolo de control de calidad donde se contrasta el registro virtual contra la evidencia física real para detectar discrepancias:
* **Prohibición de Inventar Métricas:** Queda prohibido inventar puntuaciones de Lighthouse, tiempos de milisegundos o porcentajes de aprobación no medidos.
* **Separación de Estados:** La Skill debe clasificar sus resultados en dos columnas:
  1. *Validaciones Estáticas Comprobadas:* Sintaxis, reglas CSS, ausencia de degradados, DOM semántico, enlaces válidos, paridad de tokens (`npm run audit:tokens`), contraste matemático WCAG 2.2 AA (`npm run audit:wcag`), auditoría real de archivos HTML/CSS (`npm run audit:files`, incluyendo `audit-concentric`) y esquemas JSON-LD.
  2. *Mediciones Pendientes en Servidor Real:* LCP en red real, métricas con CDN activa y auditoría de rastreo en Google Search Console.

### 1.1 Flujo Dual de Inspección Visual y Auditoría (Fases 8–10)
Loupe adapta sus herramientas de verificación al entorno del agente sin rebajar criterios:
* **En Google Antigravity (App, CLI, IDE y Remote Agents):**
  * **Inspección visual multi-viewport y Modo Lupa:** delega en el **Browser subagent nativo** para abrir la vista previa en vivo, inspeccionar estilos computados (`getComputedStyle`), validar los 4 viewports (`375px`, `414px`, `768px`, `1280px`), comprobar targets `>= 44×44px`, activar **Modo Lupa** (`scripts/loupe-overlay.js`) y verificar foco `:focus-visible` sin requerir instalación local de Playwright.
  * **Auditoría independiente:** invoca el subagente de solo lectura `loupe-auditor` (o la skill `/loupe-audit`) antes de entregar, complementado por los hooks `PostToolUse` y `Stop` de `hooks.json`.
* **En CI (GitHub Actions) y otros agentes (Claude Code, Cursor, Codex, Pi):**
  * Ejecuta `npm run audit:files` (o `-- --changed`), `npm run audit:tokens`, `npm run audit:wcag`, `npm test` y `node scripts/audit-screen.js <objetivo>` (Playwright headless cuando está instalado, o fallback estático).

---

## 2. Rúbrica Detallada de las 18 Dimensiones

| Dimensión | Criterio de Aprobación | Nivel de Riesgo si Falla |
| :--- | :--- | :---: |
| **1. Calidad Estética** | Espacio negativo calibrado, cero bordes laterales gruesos de color (`border-left >= 3px` cromáticos), fuente de luz única coherente (arriba-izquierda, convexo vs. cóncavo), radios concéntricos estrictos ($R_{\text{interno}} = \max(4\text{px}, R_{\text{externo}} - \text{padding})$), compensación óptica de padding, alineación por carriles Gestalt y centrado óptico de íconos asimétricos (`references/optical-craft-and-lighting.md`). | MEDIO |
| **2. Originalidad de Marca** | Identidad visual única; no parece clon de otra empresa o plantilla comercial. | ALTO |
| **3. Cumplimiento Anti-Slop** | Cero degradados en H1–H6, cero neón/glow imposible, cero modales anidados, cero bordes laterales cromáticos decorativos, cero vidrio plano solo-`opacity`, cero emojis en titulares, badges reservados solo a excepciones, copy llano y funcional (*Write plain copy*) y Pase Sustractivo en 2 rondas ejecutado (*Critique it, then delete more*). | **CRITICAL_REJECT** |
| **4. Tipografía y Jerarquía** | Escala fluida con `clamp()`, colores sólidos y legibilidad editorial impecable. | ALTO |
| **5. Usabilidad (UX)** | Flujos alineados a convenciones probadas (*Study real apps*), filas navegables clickeables completas (prohibido enlace chico `"Ver"`), divulgación progresiva sin texto extra, un único skeleton de geometría exacta (sin flash de estado vacío), targets táctiles $\ge 44\times44\text{px}$ y localización consistente. | ALTO |
| **6. Diseño Responsive** | Cero scroll horizontal no deseado y menú único sin duplicar listas en el DOM. | ALTO |
| **7. Calidad de Animaciones** | Movimiento fluido a 60fps y respeto irrenunciable a `prefers-reduced-motion` (incluyendo skeletons). | ALTO |
| **8. Integración 3D** | Liberación de memoria VRAM implementada (`dispose`), pausa fuera de pantalla y fallback estático. | ALTO |
| **9. Rendimiento y Estabilidad (`CLS = 0`)** | `CLS = 0` verificado (`width`+`height` o `aspect-ratio` explícito en todo `<img>`, `<video>`, `<iframe>`, mapa o bloque asíncrono), cero iframes rotos, fachadas (*facade pattern*) y compresión WebP/AVIF. | ALTO |
| **10. Accesibilidad** | Cumplimiento WCAG 2.2 AA verificado incluso sobre superficies translúcidas / *Luminous Glass* y *Atmospheric Contrast Scrim* ($\ge 4.5:1$ en texto, $\ge 3:1$ en controles), objetivos táctiles $\ge 44\times44\text{px}$, foco `:focus-visible` nítido (incluida 10-Foot UI), enlace de salto `skip-link` y cero enlaces `javascript:void(0)`. | **CRITICAL_REJECT** |
| **11. SEO Semántico** | Jerarquía secuencial H1–H6 sin saltos, URLs canónicas y metadatos completos. | ALTO |
| **12. AEO** | Encabezados en formato de pregunta, resumen ejecutivo verificado y tablas comparativas. | MEDIO |
| **13. GEO** | Entidades enlazadas con Wikidata (`sameAs`), bibliografía con enlaces oficiales y autoría clara. | MEDIO |
| **14. Conversiones (CRO)** | Memoria muscular respetada (ej. total directamente sobre CTA de compra), formularios sin texto redundante y ausencia de popups agresivos o modales anidados. | MEDIO |
| **15. Seguridad** | Rutas `/wp-login.php` ocultas en enlaces públicos y sanitización de salidas. | ALTO |
| **16. Mantenibilidad** | Código limpio, cero tokens PHP sin procesar (`%d`) y cero líneas de `ads.txt` en el DOM. | ALTO |
| **17. Compatibilidad WordPress** | Bloques compatibles con FSE, `theme.json` v3 y componentes desacoplados. | ALTO |
| **18. Coherencia con Requisitos & Estilo de Trabajo** | Cumplimiento estricto de directivas del usuario, análisis desde principios fundamentales, corrección de raíz, Pase Sustractivo aplicado, registro en `HANDOFF.md` y presupuesto de rendimiento en producción. | **CRITICAL_REJECT** |

---

## 3. Criterios Bloqueantes de Rechazo Automático (CRITICAL_REJECT)

Cualquier entrega que incurra en uno de los siguientes fallos **no será aprobada ni entregada** hasta su corrección total:
1. **Presencia de Degradados en Titulares:** Uso de `background-clip: text` o gradientes cromáticos en `H1`, `H2`, `H3`, `H4`, `H5` o `H6`.
2. **Uso de Emojis como Iconografía:** Reemplazar iconos vectoriales por emojis (`📊`, `🚀`, `✨`) en titulares o tarjetas principales.
3. **Modales Anidados (*Never Nest Modals*):** Abrir un modal/diálogo encima de otro modal activo en lugar de usar controles o confirmaciones inline.
4. **Bloqueo de Accesibilidad:** Carencia de navegación por teclado, ausencia de foco visible o uso de enlaces vacíos `javascript:void(0)`.
5. **Residuos Críticos de Plantilla:** Menús duplicados en el DOM, cadenas de idioma mezcladas o tokens de formateo PHP impresos en pantalla.
6. **Desbordamiento o Cabecera Cortada en Móviles:** Cualquier diseño cuya barra superior se corte horizontalmente en pantallas móviles (< 880px) por falta de un menú de hamburguesa con panel drawer accesible.
7. **Parches Sintomáticos o Rediseño Invasivo Injustificado:** Aplicar parches superficiales que ocultan los síntomas en vez de resolver la causa raíz, o alterar pantallas preexistentes completas cuando solo se requería modificar una sección de forma coherente y contenida.
