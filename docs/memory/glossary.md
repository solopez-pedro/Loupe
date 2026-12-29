# Glosario del Dominio Loupe

| Término | Definición Exacta |
| :--- | :--- |
| **Optical Craft** | Conjunto de reglas físicas y ópticas de Loupe: fuente de luz única arriba-izquierda, relieve convexo/cóncavo, radios concéntricos estrictos (`audit-concentric`), compensación óptica de padding, desaceleración física calibrada, carriles Gestalt y centrado óptico de íconos asimétricos. |
| **Modo Lupa (`loupe-overlay.js`)** | Overlay interactivo cero-dependencias (montado en `showcase.html`, activable vía `[data-loupe-toggle]` o tecla `L`) que inspecciona en vivo radios concéntricos (`R_ext - pad = R_in`, `±2px`), hitboxes táctiles (`< 44×44px`) y líneas verticales *hairline* de alineación Gestalt. |
| **Paridad de Tokens (`audit:tokens`)** | Garantía determinista de que `styles/loupe-tokens.css`, `configs/theme.json` y `themes/loupe-optical-{light,dark}.json` comparten exactamente los mismos valores cromáticos verificados WCAG 2.2 AA. |
| **Compensación Óptica de Padding** | Ajuste asimétrico de `padding-inline` en píldoras y botones con ícono (ej. `12px` lado ícono / `16px` lado texto) para equilibrar la masa visual del glifo. |
| **Liquid Glass de 4 Capas** | Superficie translúcida física que combina `backdrop-filter: blur(20px–24px) saturate(165%)`, borde especular + hairline 1px, refracción interna direccional y sombra multi-stop (`<= 10` superficies por vista). Nunca se simula solo con `opacity`. |
| **Obsidian Ink (Ancla Obsidiana)** | Pareja de máximo contraste (`#141518` / `#ffffff` en claro; `#f4f6fa` / `#141518` en oscuro, `> 16:1`) reservada a botones primarios y estados activos del 10% interactivo. |
| **Glow Imposible** | Antipatrón `CRITICAL_REJECT`: `box-shadow` cromático saturado sin desplazamiento direccional (`~0px` offset, blur `>= 14px`) sobre superficies opacas. |
| **Dead UI** | Controles que aparentan funcionar sin hacerlo (`<a href="#">` sin manejador/destino, `javascript:void(0)`, formularios sin acción real). |
| **Deriva Visual** | Inconsistencia entre páginas de un mismo sitio causada por no compartir la hoja de tokens canónica (`styles/loupe-tokens.css`) o duplicar colores literales fuera de `:root`. |
| **Hard Gate** | Punto de detención obligatorio en Fase 1 donde se aprueba `DESIGN-SPEC.md` antes de escribir código de producción. |
| **Flujo Dual de Verificación** | Estrategia de QA de Loupe: Browser subagent + Modo Lupa + `loupe-auditor` en Antigravity; `audit-files.js` (`--changed`), `audit-tokens.js`, `audit-wcag.js` y `audit-screen.js` (Playwright/estático) en CI y otros agentes. |
