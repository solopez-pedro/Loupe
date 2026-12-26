# Filosofía Visual: Principios de Apple Design (HIG) Aplicados a la Web

## 1. Los Tres Pilares Filosóficos de Apple (HIG)

Apple basa la arquitectura de sus interfaces en tres principios rectores:
1. **Claridad (Clarity):** El texto es nítido y legible en cualquier resolución, la iconografía es inequívoca y cada elemento en pantalla tiene un propósito funcional o narrativo definido. La decoración superflua se elimina para dirigir la atención hacia el mensaje.
2. **Deferencia (Deference):** La interfaz es sutil, silenciosa y se retira al fondo para que el contenido sea el protagonista absoluto. La interfaz existe para servir a la tarea del usuario, no para presumir capacidad gráfica.
3. **Profundidad (Depth):** Uso de planos Z coherentes, materiales translúcidos y movimiento físico que ayudan a comprender la posición jerárquica dentro del sistema digital.

---

## 2. Anatomía de la Sensación de "Limpieza"

* **Espacio Negativo Intencionado:** La simplicidad no es un lienzo vacío; es una organización rigurosa donde cada elemento se gana su posición. El espacio alrededor de los módulos evita la fatiga cognitiva y aporta aire editorial.
* **Jerarquía Tipográfica Estricta:** La tipografía lleva el peso visual de la interfaz. Se emplean escalas matemáticas precisas con contrastes limpios de peso (Regular vs. Semibold) y tracking negativo para grandes tamaños:
  * `H1`: `-0.035em`
  * `H2`: `-0.025em`
  * `H3`: `-0.015em`
  * `Cuerpo`: `0em` a `+0.01em`
* **Redacción Concisa y Directiva:** Microcopy breve, directo y estructurado en torno a acciones que el usuario comprende de inmediato, empleando verbos claros y evitando oraciones subordinadas innecesarias.
* **El Diseño Habla por Sí Solo (Cero Etiquetas Secundarias):** Evita las etiquetas secundarias y las descripciones innecesarias. Deja que el diseño y la distribución de los elementos hablen por sí solos. La tipografía, el espaciado y la composición espacial deben bastar para comunicar la intención. Cada elemento debe cumplir una función clara para el usuario: erradica eslóganes vacíos, tarjetas anidadas, elementos decorativos superfluos e información repetida.
* **Divulgación Progresiva (*Progressive Disclosure*):** Muestra explicaciones y advertencias solo para situaciones anormales o acciones obligatorias. Coloca los detalles secundarios detrás de mecanismos de divulgación progresiva, haciéndolos visibles únicamente cuando el usuario los requiera.
* **Coherencia y Contención Visual:** Mantén la coherencia con las pantallas existentes. Prioriza eliminar o simplificar elementos antes que agregar otros nuevos. No rediseñes toda la página para modificar una sola parte.

---

## 3. Anatomía de la Sensación "Premium" (*Liquid Glass* Físico y Luz Única)

* **Fórmula de *Liquid Glass* Físico en 4 Capas:** El vidrio de alta gama nunca se logra bajando `opacity` de forma plana. Todo panel flotante, barra de navegación, tarjeta Bento clave o control segmentado combina cuatro capas físicas obligatorias (ver `references/optical-craft-and-lighting.md`):
  1. **Superficie translúcida con vibrancy:** `--bg-surface` junto a `backdrop-filter: var(--glass-blur)` (`blur(20px–24px) saturate(165%)`).
  2. **Borde especular superior-izquierdo + hairline externo:** `--specular-rim` (`inset 0 1px 0` y `inset 1px 0 0`) combinado con `1px solid var(--border-hairline)`.
  3. **Refracción y espesor óptico interno:** Velo direccional sutil (`linear-gradient(145deg, ...)`) o tinte cálido contenido (`--bg-surface-warm`, máximo 1 tarjeta protagonista por grilla Bento).
  4. **Elevación multi-stop externa:** Sombra ambiental suave proyectada abajo-derecha (`--shadow-convex` o `--shadow-floating`) que separa el cristal del lienzo sin halos artificiales.

  ```css
  .apple-liquid-glass {
    background: var(--bg-surface);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border: 1px solid var(--border-hairline);
    box-shadow: var(--specular-rim), var(--shadow-convex);
  }

  .apple-recessed-track {
    background: var(--bg-surface-recessed);
    border: 1px solid var(--border-hairline);
    box-shadow: var(--shadow-concave);
  }
  ```
* **Ley de Fuente de Luz Única (Arriba-Izquierda — Convexo vs. Cóncavo):** Toda la interfaz obedece a una única luz cenital arriba-izquierda. Los elementos **convexos** (botones, tarjetas, docks) capturan el brillo especular en su arista superior-izquierda y proyectan sombra neutra hacia abajo-derecha (`--shadow-convex`); las cavidades **cóncavas** (tracks de barras segmentadas, campos hundidos, diales) reciben sombra interior arriba-izquierda y un leve catch-light inferior-derecho (`--shadow-concave`). Queda prohibido cualquier glow neón que contradiga esta física.
* **Ancla Interactiva *Obsidian Pill Active* y Acento Semántico:** Las acciones primarias y pestañas activas de controles segmentados utilizan negro obsidiana sólido con tinta blanca (`--control-active-bg` / `--control-active-text`, invertido a fondo `#f4f6fa` con texto `#141518` en modo oscuro) para anclar la mirada con máxima autoridad. El azul cobalto (`--accent`) se reserva a enlaces inline, métricas de tendencia y estados `:focus-visible`.
* **Adaptabilidad Total (Light & Dark Mode):** Todos los tokens responden tanto a `@media (prefers-color-scheme: dark)` como a overrides manuales (`[data-theme="dark"]` / `[data-theme="light"]`), recalculando bordes especulares, sombras y contraste WCAG 2.2 AA sobre superficies translúcidas.

---

## 4. Rapidez, Fluidez y Artesanía del Detalle (*Craft*)

* **Movimiento con Propósito y Física de Resortes (*Spring Physics*):** El movimiento responde a la acción del usuario con transiciones basadas en masa, rigidez y amortiguación:
  * *Microinteracciones / Botones:* Rigidez 500, Amortiguación 35, Masa 0.8 $\rightarrow$ `cubic-bezier(0.2, 0, 0, 1)`.
  * *Módulos Bento / Despliegues:* Rigidez 300, Amortiguación 30, Masa 1.0 $\rightarrow$ `cubic-bezier(0.16, 1, 0.3, 1)`.
* **Retroalimentación Inmediata a 60/120 fps:** Respuestas visuales activas (`:active`, `:focus-visible`) inmediatas sin retrasos ni cálculos que bloqueen el hilo principal.
* **Curvatura Continua ($n=4$) y Radios Concéntricos Estrictos:** Eliminación de bordes toscos aplicando la fórmula armónica obligatoria para tarjetas, sub-tarjetas, barras flotantes y pestañas activas (ver `references/optical-craft-and-lighting.md`):
  $$R_{\text{interno}} = \max(4\text{px}, \, R_{\text{externo}} - \text{Padding})$$
* **Centrado Óptico de Íconos Asimétricos:** Los glifos con masa visual desplazada (triángulo *Play*, flechas direccionales, chevrons dentro de botones circulares o cápsulas) no se alinean únicamente por su caja matemática; se compensan ópticamente (`translateX(1px)` a `2px` o ajuste de `padding-left`) para equilibrar el peso percibido.
* **Grillas Bento Editoriales Asimétricas:** Organización del contenido en rejillas modulares de 12 columnas con expansiones proporcionales (8 columnas para el héroe, 4 para datos de soporte), evitando tarjetas idénticas repetidas en bloque.
