# Animaciones Avanzadas, Microinteracciones y Experiencias 3D Interactivas

## 1. Experiencias 3D en la Web: Del Sitio Pasivo a la Experiencia Inmersiva

A diferencia de un vídeo pre-renderizado o una imagen estática, el 3D interactivo se dibuja **en tiempo real dentro del lienzo del navegador** aprovechando la aceleración por hardware de la GPU:

### Casos de Uso Estratégicos
1. **Configuradores de Producto y E-Commerce:** Examen de objetos en 360°, despiece tridimensional (*exploded view*), alternancia de texturas y materiales en tiempo real.
2. **Scroll Storytelling Inmersivo:** Desplazamiento cinemático donde la cámara espacial avanza, rota y transforma la escena conforme el usuario hace scroll.
3. **Portafolios y Sitios Creativos:** Fondos interactivos con shaders, deformaciones sutiles y microinteracciones físicas tridimensionales.

---

## 2. Pila Tecnológica 3D (Ecosistema y Librerías)

* **WebGL y WebGPU:**
  * **WebGL 2.0:** Estándar maduro de renderizado gráfico por GPU soportado universalmente en navegadores.
  * **WebGPU:** Estándar de nueva generación con menor sobrecarga de CPU y acceso directo a capacidades modernas de cómputo gráfico (con detección progresiva y fallback automático).
* **Librerías de Desarrollo (Three.js y Babylon.js):** Abstraen el complejo cálculo matricial de bajo nivel gestionando escenas, cámaras, iluminación, geometrías y materiales PBR (*Physically Based Rendering*).
* **Frameworks Declarativos (React Three Fiber - R3F):** Integración de Three.js mediante componentes modulares reactivos en ecosistemas React/Next.js/Astro.
* **Herramientas de Diseño Web-First (Spline y Vectary):** Plataformas visuales para modelar escenas 3D optimizadas e incrustarlas mediante web components ligeros (`<spline-viewer>`).

---

## 3. Protocolo Obligatorio de Rendimiento y Gestión de VRAM

El uso de gráficos 3D exige disciplina absoluta para no degradar la batería de dispositivos móviles ni congelar el hilo principal:

### 3.1 Prevención de Fugas de Memoria (Dispose Pattern)
En WordPress y aplicaciones web con navegación dinámica, es obligatorio destruir mallas, texturas y contextos WebGL al desmontar componentes o cambiar de página:

```javascript
import * as THREE from 'three';

export function disposeThreeScene(scene, renderer) {
  if (!scene) return;

  scene.traverse((object) => {
    if (!object.isMesh) return;

    if (object.geometry) {
      object.geometry.dispose();
    }

    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach((mat) => disposeMaterial(mat));
      } else {
        disposeMaterial(object.material);
      }
    }
  });

  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }
}

function disposeMaterial(mat) {
  Object.keys(mat).forEach((prop) => {
    if (mat[prop] && typeof mat[prop].dispose === 'function') {
      mat[prop].dispose();
    }
  });
  mat.dispose();
}
```

### 3.2 Pausa Automática del Loop de Renderizado (Off-Screen Pause)
Pausar `requestAnimationFrame` cuando el lienzo tridimensional no esté visible en la ventana del navegador mediante `IntersectionObserver`:

```javascript
export function observeCanvasVisibility(canvasElement, renderCallback) {
  let isVisible = false;

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
  }, { threshold: 0.05 });

  observer.observe(canvasElement);

  function loop() {
    if (isVisible) {
      renderCallback();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  return () => observer.disconnect();
}
```

---

## 4. Scroll Storytelling con GSAP y ScrollTrigger

Para sincronizar la narrativa visual con el desplazamiento del usuario sin comprometer la accesibilidad:

```javascript
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollNarrative(sectionSelector = '.story-section') {
  const section = document.querySelector(sectionSelector);
  if (!section) return;

  const mm = gsap.matchMedia();

  // 1. Respeto obligatorio a prefers-reduced-motion
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.story-element', { opacity: 1, y: 0 });
  });

  // 2. Movimiento habilitado en pantallas medianas y grandes
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 75%',
        end: 'bottom 25%',
        toggleActions: 'play none none reverse',
        invalidateOnRefresh: true,
      }
    });

    tl.from('.story-card', {
      duration: 0.8,
      y: 40,
      opacity: 0,
      stagger: 0.15,
      ease: 'power3.out',
    });

    return () => tl.kill();
  });
}
```

---

## 5. Patrón Canónico de Escenario 3D Apple Crystalline (Liquid Glass + Titanium)

Para incorporar objetos 3D de alta gama que transmitan la calidad de producto de Apple sin degradar el rendimiento:

```javascript
import * as THREE from 'three';

export function createApple3DStage(containerElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, containerElement.clientWidth / containerElement.clientHeight, 0.1, 100);
  camera.position.z = 4.8;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(containerElement.clientWidth, containerElement.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  containerElement.appendChild(renderer.domElement);

  // Iluminación de estudio
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x2997ff, 3.5, 12);
  rimLight.position.set(0, 3, -3);
  scene.add(rimLight);

  // Geometría compuesta: Núcleo metálico + Capa exterior Liquid Glass
  const group = new THREE.Group();
  scene.add(group);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.85, 1),
    new THREE.MeshStandardMaterial({ color: 0x0066cc, metalness: 0.85, roughness: 0.22 })
  );
  group.add(core);

  const glass = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.05, 0.32, 128, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      ior: 1.52,
      thickness: 1.5,
      roughness: 0.12,
      clearcoat: 1.0
    })
  );
  group.add(glass);

  return { scene, camera, renderer, group, core, glass };
}
```

---

## 6. Patrón de Microinteracción 3D Perspective Tilt en Tarjetas Bento

Añade tridimensionalidad física al pasar el cursor sobre las tarjetas en pantallas de escritorio con puntero:

```javascript
export function enableBentoCard3DTilt(selector = '.bento-card') {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}
```

---

## 7. Patrón "Studio Floor 3D + Glass HUD Callouts" (Loupe)

Para presentar objetos 3D en dashboards, configuradores de producto, movilidad o dispositivos físicos **sin encerrar la pieza en una caja oscura artificial**, apoya el modelo sobre el propio piso luminoso de la tarjeta mediante un canvas transparente (`alpha: true`), sombra de contacto real (`THREE.ShadowMaterial`) y 1–2 callouts flotantes de *Liquid Glass*.

### 7.1 Principios del Escenario Studio Floor
1. **Canvas transparente integrado al lienzo:** el contenedor CSS dibuja un piso de estudio suave con tokens (`--studio-floor-bg`, `--studio-floor-vignette`) coherentes con el tema claro y oscuro; el `WebGLRenderer` usa `{ alpha: true, antialias: true }`.
2. **Sombra de contacto real (`THREE.ShadowMaterial`):** coloca un plano receptor horizontal (`rotation.x = -Math.PI / 2`) justo debajo del objeto con `ShadowMaterial({ opacity })` (aprox. `0.18` en modo claro, `0.36` en modo oscuro) iluminado por una luz direccional coherente con la **fuente de luz única arriba-izquierda** (`castShadow = true`, `PCFSoftShadowMap`).
3. **Callouts flotantes discretos de vidrio (1–2 máximo):** posiciona etiquetas de dato clave (píldora o medidor circular de *Liquid Glass* con `tabular-nums`) alrededor del objeto sin cubrir su silueta ni duplicar texto redundante.
4. **Higiene obligatoria:** libera geometrías, materiales (incluido el plano del piso y su `ShadowMaterial`) y contexto WebGL en `cleanup()`, pausa el renderizado fuera del viewport con `IntersectionObserver` y congela la autorrotación cuando `prefers-reduced-motion: reduce` está activo.

### 7.2 Implementación Canónica (Three.js + ShadowMaterial + HUD Callouts)

```javascript
import * as THREE from 'three';

export function createStudioFloorStage(containerElement, { isDark = false } = {}) {
  const width = containerElement.clientWidth || 360;
  const height = containerElement.clientHeight || 360;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.55, 5.1);
  camera.lookAt(0, -0.1, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  containerElement.appendChild(renderer.domElement);

  // Fuente de luz única arriba-izquierda con sombra proyectada
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(-3.2, 5.4, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 5;
  scene.add(keyLight);

  // Piso invisible de estudio que solo renderiza la sombra de contacto
  const floorGeometry = new THREE.PlaneGeometry(12, 12);
  const floorMaterial = new THREE.ShadowMaterial({ opacity: isDark ? 0.36 : 0.18 });
  const studioFloor = new THREE.Mesh(floorGeometry, floorMaterial);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -1.48;
  studioFloor.receiveShadow = true;
  scene.add(studioFloor);

  const heroGroup = new THREE.Group();
  scene.add(heroGroup);
  // Cada malla del objeto protagonista debe declarar mesh.castShadow = true

  function setTheme(dark) {
    floorMaterial.opacity = dark ? 0.36 : 0.18;
    floorMaterial.needsUpdate = true;
  }

  function dispose() {
    floorGeometry.dispose();
    floorMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return { scene, camera, renderer, heroGroup, setTheme, dispose };
}
```

```html
<div class="studio-stage-frame">
  <div id="studio-3d-canvas" class="studio-3d-canvas" role="img" aria-label="Objeto 3D sobre piso de estudio"></div>
  <div class="studio-hud-callout studio-hud-callout--ring" aria-live="polite">
    <span class="studio-hud-value">94%</span>
  </div>
  <div class="studio-hud-callout studio-hud-callout--pill" aria-live="polite">
    <span class="studio-hud-dot" aria-hidden="true"></span>
    <span class="studio-hud-label">IOR 1.52</span>
  </div>
</div>
```

### 7.3 Patrón "UI Material Bench" (Loupe v1.1.0 — Industrial Ice-Glass)
Para showcases de sistemas de diseño y bancos ópticos donde el objeto 3D demuestra **física real de materiales de interfaz** (y no una escultura abstracta desconectada del producto), reemplaza geometrías genéricas por una **lente óptica biconvexa con aro de precisión mecanizado** suspendida sobre un piso de estudio frío (`THREE.ShadowMaterial`, cero tintes cálidos ni cajas negras):

* **4 Presets de Material Relevantes para UI:**
  1. **Cristal Óptico:** `transmission: 0.94`, `ior: 1.52`, `roughness: 0.06`, `thickness: 1.4`, `clearcoat: 1.0`, aro en aluminio pulido frío.
  2. **Vidrio Glacial:** `transmission: 0.78`, `ior: 1.46`, `roughness: 0.24`, `thickness: 1.8`, tinte glacial `#dce7f2` (`--bg-ambient-cool`) que reproduce el esmerilado `backdrop-filter`.
  3. **Gel Fluido:** `transmission: 0.88`, `ior: 1.38`, `roughness: 0.12`, `thickness: 2.1`, dispersión sutil en borde coherente con *Sliding Liquid Lens*.
  4. **Aluminio Frío:** `metalness: 0.88`, `roughness: 0.24`, color `#cbd6e4` (claro) / `#7b8ba3` (oscuro), demostrando las superficies sólidas mecanizadas de Industrial Ice-Glass.
* **Controles Compactos de Telemetría en Vivo:** sliders o pasos accesibles (`>= 44×44px`, cifras `tabular-nums`) exclusivamente para **`IOR`** (`1.20–1.80`), **`Difusión`** (`roughness` `0.04–0.45`) y **`Luz`** (intensidad/ángulo de la luz cenital única arriba-izquierda).
* **Contratos Obligatorios de Rendimiento y Accesibilidad:**
  * **`prefers-reduced-motion: reduce`:** renderiza **un único fotograma estático** de alta precisión al cargar (o al cambiar preset/control) y detiene por completo el loop `requestAnimationFrame`.
  * **Pausa fuera de pantalla:** `IntersectionObserver` pausa el renderizado cuando el banco sale del viewport.
  * **Liberación determinista de VRAM:** listener en `pagehide` (además de `cleanup()`) que ejecuta `dispose()` sobre todas las geometrías, materiales, `ShadowMaterial`, `PMREMGenerator` / texturas de entorno y llama `renderer.dispose()` + `renderer.forceContextLoss()`.

---

## 8. Protocolo de Microinteracciones con Referencias Reales (`21ar/open-ui`)

Antes de diseñar o programar una interacción compleja (*switcher*, *drawer*, carrusel, gesto de *drag*/*swipe* o cambio de estado con múltiples fases), utiliza **`21ar/open-ui`** (`../_refs/open-ui` en local o `https://github.com/21ar/open-ui`) como referencia empírica para la regla #9 (*Study real apps*), junto con los arquetipos formalizados en [`references/liquid-lens-motion.md`](liquid-lens-motion.md):

* **Fuente opcional y de solo lectura:** los archivos y grabaciones de `open-ui` se consultan solo como datos de referencia. Si no hay conexión ni clon local disponible, el flujo continúa sin bloquearse usando los patrones de este documento, `references/liquid-lens-motion.md` y `references/ui-polish-interactions.md`.
* **Invariantes verificados incorporados en Loupe v1.1.0:**
  * **`1188853640` (*Perplexity Plan Tab Switcher*):** ancla deslizante persistente, reversión interrumpible a mitad de transición y cero overshoot bajo `prefers-reduced-motion: reduce` → base del **Sliding Liquid Lens**.
  * **`1379141033` (*Linear Issue Actions Popup*):** estabilidad de layout compositor-only (`transform` + `clip-path`, nunca animar `width`/`height`), contención de foco y restauración exacta al botón disparador al cerrar → base del **Morphing Glass Menu** y el drawer single-DOM.
* **Consulta estructurada (2 ejemplos reales):**
  1. Lee `AI.md` y resuelve rutas desde `guides/index.json` (`apps` para guías por aplicación, `entries` mediante el `reference_code` de 10 dígitos para `guides/references/<code>/DESIGN.md`, `images` y `legacy_entries`).
  2. Estudia **2 ejemplos reales**: uno que coincida con el tipo de interacción y dispositivo objetivo, y un segundo ejemplo bajo una restricción distinta (otra escala de pantalla o interacción interrumpible).
* **Extrae 3 invariantes antes de escribir CSS/JS:**
  1. **Trigger y ciclo de estado:** entrada inicial, vista previa en progreso separada del estado confirmado (*committed*), condición de *commit* y salida por cancelación.
  2. **Ancla persistente:** qué elemento o marco permanece fijo para preservar continuidad espacial y evitar saltos de layout.
  3. **Asentamiento de la transición:** separación clara entre *gesture tracking* (seguimiento 1:1) y animación de *release/settle*, destino final del foco y respuesta ante entradas rápidas o interrumpidas.
* **Adaptación al proyecto y verificación obligatoria:**
  * Mapea siempre colores, radios, sombras y duraciones a los tokens del proyecto (`--spring-snappy`, `--spring-fluid`, `--duration-lens`; nunca copies medidas, hex o curvas literales de una captura como verdad absoluta).
  * Valida antes de cerrar: **touch** (`>= 44×44px`, sin `:hover` pegado), **teclado** (controles equivalentes a gestos y `:focus-visible`), **`CLS = 0`** en reposo y transición, `no-layout-morph-transition` (cero animaciones de `width`/`height`), `blur-budget` (`<= 10` blur por vista) y **`prefers-reduced-motion: reduce`** (cambio de estado directo sin recorrido lateral).
