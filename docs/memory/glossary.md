# Glosario del Dominio WebAtelier

| Término | Definición Exacta |
| :--- | :--- |
| **Optical Craft** | Conjunto de reglas físicas y ópticas de WebAtelier: fuente de luz única arriba-izquierda, relieve convexo/cóncavo, radios concéntricos estrictos, carriles Gestalt y centrado óptico de íconos asimétricos. |
| **Liquid Glass de 4 Capas** | Superficie translúcida física que combina `backdrop-filter: blur(20px–24px) saturate(165%)`, borde especular + hairline 1px, refracción interna direccional y sombra multi-stop. Nunca se simula solo con `opacity`. |
| **Obsidian Ink (Ancla Obsidiana)** | Pareja de máximo contraste (`#141518` / `#ffffff` en claro; `#f4f6fa` / `#141518` en oscuro, `> 16:1`) reservada a botones primarios y estados activos del 10% interactivo. |
| **Glow Imposible** | Antipatrón `CRITICAL_REJECT`: `box-shadow` cromático saturado sin desplazamiento direccional (`~0px` offset, blur `>= 14px`) sobre superficies opacas. |
| **Dead UI** | Controles que aparentan funcionar sin hacerlo (`<a href="#">` sin manejador/destino, `javascript:void(0)`, formularios sin acción real). |
| **Deriva Visual** | Inconsistencia entre páginas de un mismo sitio causada por no compartir la hoja de tokens canónica o duplicar colores literales fuera de `:root`. |
| **Hard Gate** | Punto de detención obligatorio en Fase 1 donde se aprueba `DESIGN-SPEC.md` antes de escribir código de producción. |
| **Flujo Dual de Verificación** | Estrategia de QA de v2.8.0: Browser subagent + `webatelier-auditor` en Antigravity; `audit-files.js`, `audit-wcag.js` y `audit-screen.js` (Playwright/estático) en CI y otros agentes. |
