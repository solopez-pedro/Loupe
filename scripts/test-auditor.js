/**
 * Test Suite de Validación para el Auditor Anti-AI Design de WebAtelier (v2.8.0)
 * Valida:
 *  - Huellas de IA en DOM (degradados en titulares, emojis, badges AI-Powered, halos neón, Dead UI href="#")
 *  - Input UX (input[type="number"] en montos/cantidades y value usado como placeholder destructivo)
 *  - Auditor estático CSS (100vh sin 100dvh, :hover sin @media (hover: hover), animaciones sin prefers-reduced-motion, glow neón)
 *  - Auditor estático HTML y detector de deriva visual entre páginas
 *  - Motor matemático WCAG 2.2 AA con composición alpha
 */
import {
  auditCrossPageVisualDrift,
  auditCssSource,
  auditHtmlSource,
  runAntiAiAndQualityAudit
} from './anti-ai-dom-auditor.js';
import { evaluateContrastPair } from './lib/wcag-contrast.js';

global.window = {
  getComputedStyle: (el) => ({
    backgroundImage: el.dataset && el.dataset.gradient ? 'linear-gradient(to right, #6366f1, #a855f7)' : 'none',
    webkitBackgroundClip: (el.dataset && el.dataset.clip) || 'initial',
    backgroundClip: (el.dataset && el.dataset.clip) || 'initial',
    webkitTextFillColor: el.dataset && el.dataset.transparent ? 'transparent' : 'currentColor',
    boxShadow: (el.style && el.style.boxShadow) || (el.dataset && el.dataset.boxShadow) || 'none'
  })
};

function makeLink(href, outerHTML, attrs = {}) {
  return {
    tagName: 'A',
    outerHTML,
    dataset: attrs.dataset || {},
    getAttribute: (name) => {
      if (name === 'href') return href;
      return attrs[name] || null;
    }
  };
}

function makeInput(tagName, attrs = {}, dataset = {}) {
  return {
    tagName,
    value: attrs.value || '',
    textContent: tagName === 'TEXTAREA' ? (attrs.value || '') : '',
    dataset,
    getAttribute: (name) => (attrs[name] !== undefined ? attrs[name] : null)
  };
}

// Caso 1: Código con múltiples huellas digitales de IA y deuda técnica
const badDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'Revoluciona tu negocio con IA 🚀', dataset: { gradient: true, clip: 'text', transparent: true } },
        { tagName: 'H4', textContent: 'Subtítulo saltando jerarquía', dataset: {} }
      ];
    }
    if (selector.includes('.badge')) {
      return [{ tagName: 'SPAN', textContent: '✨ AI-Powered Platform' }];
    }
    if (selector === 'a') {
      return [
        makeLink('javascript:void(0);', '<a href="javascript:void(0);"></a>'),
        makeLink('#', '<a href="#">Saber más</a>')
      ];
    }
    if (selector.includes('generator')) {
      return [{ getAttribute: (attr) => (attr === 'content' ? 'Framer AI v12' : null) }];
    }
    if (selector.includes('[data-glow]')) {
      return [
        {
          tagName: 'DIV',
          textContent: 'Tarjeta con halo neón imposible',
          style: { boxShadow: '0 0 30px rgba(99, 102, 241, 0.55)' },
          dataset: {}
        }
      ];
    }
    return [];
  },
  body: { innerText: 'Welcome, Login to your account type here... Buscar' }
};

// Caso 2: Código limpio con principios Apple Design, Optical Craft & Luminous Glass
const goodDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('h1')) {
      return [
        { tagName: 'H1', textContent: 'Arquitectura y Precisión Digital', dataset: {} },
        { tagName: 'H2', textContent: 'Diseño estructurado y sin artificios', dataset: {} }
      ];
    }
    if (selector.includes('.badge')) {
      return [{ tagName: 'SPAN', textContent: 'Versión 2.8.0' }];
    }
    if (selector === 'a') {
      return [
        makeLink('https://ejemplo.com/servicios', '<a href="https://ejemplo.com/servicios">Servicios</a>'),
        makeLink('#main-content', '<a href="#main-content">Saltar al contenido</a>'),
        makeLink('#roles', '<a href="#roles">Roles</a>')
      ];
    }
    if (selector.includes('input')) {
      return [
        makeInput('INPUT', { type: 'text', name: 'monto', inputmode: 'numeric', placeholder: 'Ej.: 20.000', value: '' }),
        makeInput('INPUT', { type: 'range', name: 'radius', value: '28' })
      ];
    }
    if (selector.includes('[data-glow]')) {
      return [
        {
          tagName: 'ARTICLE',
          textContent: 'Tarjeta Liquid Glass Convexa (Claro)',
          style: {
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 2px 6px rgba(20, 21, 24, 0.04), 0 14px 32px rgba(20, 21, 24, 0.065)'
          },
          dataset: {}
        },
        {
          tagName: 'DIV',
          textContent: 'Cavidad Cóncava (Claro)',
          style: {
            boxShadow: 'inset 1px 2px 4px rgba(20, 21, 24, 0.08), inset 0 -1px 0 rgba(255, 255, 255, 0.85)'
          },
          dataset: {}
        },
        {
          tagName: 'BUTTON',
          textContent: 'Botón con sombra direccional sutil',
          style: { boxShadow: '0 4px 14px rgba(0, 102, 204, 0.25)' },
          dataset: {}
        },
        {
          tagName: 'ARTICLE',
          textContent: 'Tarjeta Convexa (Oscuro, formato computado)',
          style: {
            boxShadow: 'rgba(255, 255, 255, 0.14) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.32) 0px 4px 12px 0px, rgba(0, 0, 0, 0.42) 0px 18px 36px 0px'
          },
          dataset: {}
        }
      ];
    }
    return [];
  },
  body: { innerText: 'Contenido editorial en perfecto español y sin residuos.' }
};

// Caso 3: Pruebas dedicadas de Halos Neón
const neonOnlyDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('[data-glow]')) {
      return [
        { tagName: 'DIV', textContent: 'Indigo glow inline', style: { boxShadow: '0 0 30px rgba(99, 102, 241, 0.55)' }, dataset: {} },
        { tagName: 'BUTTON', textContent: 'Purple glow computed order', style: { boxShadow: 'rgba(168, 85, 247, 0.5) 0px 0px 20px 0px' }, dataset: {} },
        { tagName: 'ARTICLE', textContent: 'Cyan hex glow', style: { boxShadow: '0 0 24px #00ffff' }, dataset: {} },
        { tagName: 'DIV', textContent: 'Dataset neonGlow flag', dataset: { neonGlow: 'true' } },
        { tagName: 'DIV', textContent: 'CSS Color 4 space/slash rgb glow', style: { boxShadow: '0 0 28px rgb(99 102 241 / 0.55)' }, dataset: {} },
        { tagName: 'DIV', textContent: 'CSS Color 4 space/slash hsl glow', style: { boxShadow: '0 0 26px hsl(240 80% 60% / 0.55)' }, dataset: {} }
      ];
    }
    return [];
  },
  body: { innerText: 'Texto limpio sin residuos.' }
};

// Caso 4: Prueba dedicada de Enlace Muerto href="#" vs enlaces válidos
const deadLinkDom = {
  querySelectorAll: (selector) => {
    if (selector === 'a') {
      return [
        makeLink('#', '<a href="#">Botón falso sin destino</a>'),
        makeLink('#main-content', '<a href="#main-content">Ancla válida</a>'),
        makeLink('#', '<a href="#" role="button">Con rol explícito</a>', { role: 'button' })
      ];
    }
    return [];
  },
  body: { innerText: 'Texto limpio sin residuos.' }
};

// Caso 5 (v2.8.0): Input UX — type="number" en monto y value destructivo
const badInputDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('input')) {
      return [
        makeInput('INPUT', { type: 'number', name: 'monto_mensual', placeholder: 'Ej.: 20.000' }),
        makeInput('INPUT', { type: 'text', name: 'nombre', value: 'Ej.: Juan Pérez' }),
        makeInput('TEXTAREA', { name: 'notas', value: 'Escribe aquí tu mensaje...' })
      ];
    }
    return [];
  },
  body: { innerText: 'Formulario de captura.' }
};

// Caso 6 (v2.8.0): Auditor estático CSS (100vh sin 100dvh, :hover sin @media, animaciones sin reduced-motion)
const badCssAudit = auditCssSource(
  `
  .hero { min-height: 100vh; transition: transform 240ms ease; }
  .btn:hover { background: #2563eb; }
  h1 { background-clip: text; }
  .card { box-shadow: 0 0 28px rgba(99, 102, 241, 0.5); }
  `,
  'bad.css'
);

const goodCssAudit = auditCssSource(
  `
  .hero { min-height: 100vh; min-height: 100dvh; transition: transform 240ms ease; }
  @media (hover: hover) and (pointer: fine) {
    .btn:hover { background: var(--accent-hover); }
  }
  @media (prefers-reduced-motion: reduce) {
    .hero { transition: none; }
  }
  `,
  'good.css'
);

// Caso 7 (v2.8.0): Auditor estático HTML + Deriva Visual entre páginas
const badHtmlAudit = auditHtmlSource(
  `<!doctype html><html><head><link rel="stylesheet" href="styles/custom.css"></head><body>
    <h1>Título con emoji 🚀</h1>
    <input type="number" id="precio_total" name="precio" />
    <input type="text" name="ciudad" value="Ej.: Santiago" />
    <a href="#">Dead link</a>
  </body></html>`,
  'bad-page.html'
);

const driftAudit = auditCrossPageVisualDrift({
  pages: [
    { file: 'index.html', linkedStylesheets: ['styles/anti-ai-reset-and-tokens.css', 'styles/landing.css'] },
    { file: 'orphan.html', linkedStylesheets: ['styles/other.css'] }
  ],
  cssFiles: [
    { file: 'styles/anti-ai-reset-and-tokens.css', content: ':root { --accent: #2563eb; }' },
    { file: 'styles/other.css', content: '.cta { color: #2563eb; }' }
  ]
});

// Caso 8 (v2.8.0): Contraste WCAG 2.2 AA con composición alpha
const wcagPass = evaluateContrastPair({
  label: 'Primary Ink on Elevated Light Glass',
  fg: '#141518',
  bg: 'rgba(255, 255, 255, 0.86)',
  baseBg: '#f4f6fa',
  threshold: 4.5
});
const wcagFail = evaluateContrastPair({
  label: 'Low contrast gray on light',
  fg: '#9ca3af',
  bg: '#f4f6fa',
  threshold: 4.5
});

const badResult = runAntiAiAndQualityAudit(badDom);
const goodResult = runAntiAiAndQualityAudit(goodDom);
const neonResult = runAntiAiAndQualityAudit(neonOnlyDom);
const deadLinkResult = runAntiAiAndQualityAudit(deadLinkDom);
const badInputResult = runAntiAiAndQualityAudit(badInputDom);

console.log('Test 1 (Caso IA DOM) - Incidencias detectadas:', badResult.totalIssues);
badResult.issues.forEach((i) => console.log(`  [${i.severity}] ${i.dimension}: ${i.reason}`));

if (badResult.passed !== false || badResult.criticalCount < 5) {
  console.error('FAIL: El caso con patrones de IA (incluyendo halo neón) debió ser rechazado con al menos 5 severidades críticas.');
  process.exit(1);
}

if (goodResult.passed !== true || goodResult.totalIssues !== 0) {
  console.error('FAIL: El caso limpio con sombras convexas/cóncavas, enlaces válidos e inputs limpios debió aprobar sin incidencias.');
  goodResult.issues.forEach((i) => console.error(`  [${i.severity}] ${i.dimension}: ${i.reason} (${i.snippet})`));
  process.exit(1);
}

if (
  neonResult.passed !== false ||
  neonResult.criticalCount !== 6 ||
  !neonResult.issues.every((i) => i.severity === 'CRITICAL_REJECT' && i.dimension === 'Anti-AI Design / Iluminación Física')
) {
  console.error('FAIL: Todos los halos neón imposibles debieron ser rechazados con CRITICAL_REJECT.');
  process.exit(1);
}

if (
  deadLinkResult.totalIssues !== 1 ||
  deadLinkResult.issues[0].severity !== 'HIGH' ||
  deadLinkResult.issues[0].dimension !== 'Anti-AI Design / Dead UI'
) {
  console.error('FAIL: Exactamente 1 enlace muerto href="#" debió reportarse con severidad HIGH.');
  process.exit(1);
}

if (badInputResult.totalIssues !== 3 || !badInputResult.issues.every((i) => i.dimension === 'Input UX / Captura de Datos')) {
  console.error('FAIL: Los 3 errores de Input UX (type="number" monetario y value destructivo en input/textarea) debieron detectarse.');
  console.error(badInputResult);
  process.exit(1);
}

if (
  badCssAudit.criticalCount !== 2 ||
  badCssAudit.highCount !== 3 ||
  goodCssAudit.totalIssues !== 0
) {
  console.error('FAIL: El auditor estático CSS debe detectar 100vh sin 100dvh, :hover sin @media, animaciones sin reduced-motion, glow neón y background-clip: text sin falsos positivos.');
  console.error({ badCssAudit, goodCssAudit });
  process.exit(1);
}

if (badHtmlAudit.criticalCount !== 1 || badHtmlAudit.highCount !== 3) {
  console.error('FAIL: El auditor estático HTML debió detectar emoji en H1 (1 CRITICAL) + input[type="number"], value destructivo y href="#" (3 HIGH).');
  console.error(badHtmlAudit);
  process.exit(1);
}

if (driftAudit.totalIssues !== 2) {
  console.error('FAIL: El detector de deriva visual debió detectar página sin hoja de tokens + color hex duplicado fuera de :root.');
  console.error(driftAudit);
  process.exit(1);
}

if (!wcagPass.passed || wcagPass.level !== 'AAA' || wcagFail.passed !== false) {
  console.error('FAIL: El motor matemático WCAG 2.2 AA con composición alpha falló su verificación.');
  console.error({ wcagPass, wcagFail });
  process.exit(1);
}

// ============================================================================
// Casos 9–14 (v3.0.0 Unslop Edition): 6 nuevas reglas deterministas (slop + limpio)
// ============================================================================

// Caso 9: no-colored-left-border (slop >= 3px cromático vs blockquote + 1px neutro limpio)
const slopLeftBorderCss = auditCssSource(
  `
  .order-card { border-left: 4px solid #3b82f6; }
  .alert-row { border-left: 3px solid var(--accent); }
  `,
  'slop-border.css',
  { checkReducedMotion: false }
);
const cleanLeftBorderCss = auditCssSource(
  `
  blockquote { border-left: 4px solid #2563eb; padding-left: 16px; }
  .news-timeline-item { border-left: 1px solid var(--border-hairline-strong); }
  .clean-card { border-left: 3px solid var(--border-hairline); }
  `,
  'clean-border.css',
  { checkReducedMotion: false }
);
if (
  slopLeftBorderCss.issues.filter((i) => i.rule === 'no-colored-left-border').length !== 2 ||
  cleanLeftBorderCss.totalIssues !== 0
) {
  console.error('FAIL (Caso 9): no-colored-left-border debe detectar bordes laterales cromáticos >= 3px sin falsos positivos en blockquote ni timelines neutros de 1px.');
  console.error({ slopLeftBorderCss, cleanLeftBorderCss });
  process.exit(1);
}

// Caso 10: no-layout-shift-media (CLS = 0 en img/video/iframe)
const slopMediaHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <img src="banner.jpg" alt="Banner" height="200" />
    <iframe src="https://example.com/map" title="Mapa"></iframe>
    <video src="demo.mp4"></video>
  </body></html>`,
  'slop-media.html'
);
const cleanMediaHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <img src="banner.jpg" alt="Banner" width="600" height="200" />
    <iframe src="https://example.com/map" title="Mapa" style="aspect-ratio: 16 / 9; width: 100%;"></iframe>
    <video src="demo.mp4" width="640" height="360"></video>
  </body></html>`,
  'clean-media.html'
);
if (
  slopMediaHtml.issues.filter((i) => i.rule === 'no-layout-shift-media').length !== 3 ||
  cleanMediaHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 10): no-layout-shift-media debe detectar img/video/iframe sin width+height ni aspect-ratio y aprobar los que reservan geometría.');
  console.error({ slopMediaHtml, cleanMediaHtml });
  process.exit(1);
}

// Caso 11: no-nested-modals (CRITICAL_REJECT)
const slopNestedModalHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <dialog open>
      <p>Editar envío</p>
      <dialog open><p>Confirmar eliminación</p></dialog>
      <button type="button" data-open-modal="confirm-dialog">Eliminar</button>
    </dialog>
  </body></html>`,
  'slop-modal.html'
);
const cleanModalHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <dialog open>
      <p>Editar envío</p>
      <div class="inline-confirm">
        <button type="button">Confirmar eliminación</button>
      </div>
    </dialog>
  </body></html>`,
  'clean-modal.html'
);
if (
  slopNestedModalHtml.criticalCount !== 2 ||
  !slopNestedModalHtml.issues.every((i) => i.rule === 'no-nested-modals') ||
  cleanModalHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 11): no-nested-modals debe rechazar con CRITICAL_REJECT modales anidados y disparadores de modal dentro de otro modal.');
  console.error({ slopNestedModalHtml, cleanModalHtml });
  process.exit(1);
}

// Caso 12: badge-exception-only (badges en filas normales vs solo en excepción)
const slopBadgesHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li>Pedido #101 <span class="status-badge">Delivered</span></li>
      <li>Pedido #102 <span class="status-badge">On time</span></li>
      <li>Pedido #103 <span class="status-badge">Active</span></li>
    </ul>
  </body></html>`,
  'slop-badges.html'
);
const cleanBadgesHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li><a href="/pedidos/101">Pedido #101 · Entregado</a></li>
      <li><a href="/pedidos/102">Pedido #102 · En ruta</a></li>
      <li><a href="/pedidos/103">Pedido #103 <span class="status-badge">Retrasado</span></a></li>
    </ul>
  </body></html>`,
  'clean-badges.html'
);
if (
  slopBadgesHtml.issues.filter((i) => i.rule === 'badge-exception-only').length !== 3 ||
  cleanBadgesHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 12): badge-exception-only debe señalar badges de estados normales y aprobar listas con badge únicamente en excepciones.');
  console.error({ slopBadgesHtml, cleanBadgesHtml });
  process.exit(1);
}

// Caso 13: full-row-clickable (enlace chico "Ver"/"View" vs fila completa clickeable)
const slopRowClickHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li><span>Factura #402</span> <a href="/facturas/402">Ver</a></li>
      <li><span>Factura #403</span> <button type="button">View</button></li>
    </ul>
  </body></html>`,
  'slop-row.html'
);
const cleanRowClickHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <ul>
      <li><a class="full-row-link" href="/facturas/402"><span>Factura #402</span><span aria-hidden="true">›</span></a></li>
      <li><a class="full-row-link" href="/facturas/403"><span>Factura #403</span><span aria-hidden="true">›</span></a></li>
    </ul>
  </body></html>`,
  'clean-row.html'
);
if (
  slopRowClickHtml.issues.filter((i) => i.rule === 'full-row-clickable').length !== 2 ||
  cleanRowClickHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 13): full-row-clickable debe advertir filas con solo enlace genérico "Ver"/"View" y aprobar filas clickeables completas.');
  console.error({ slopRowClickHtml, cleanRowClickHtml });
  process.exit(1);
}

// Caso 14: plain-ui-copy (saludos de relleno y copy publicitario vs texto llano)
const slopCopyHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <p>Welcome back, Alex. Here's what's happening today.</p>
    <button type="button">Let's go!</button>
  </body></html>`,
  'slop-copy.html'
);
const cleanCopyHtml = auditHtmlSource(
  `<!doctype html><html><body>
    <h1>Pedidos recientes</h1>
    <button type="button">Crear pedido</button>
  </body></html>`,
  'clean-copy.html'
);
if (
  slopCopyHtml.issues.filter((i) => i.rule === 'plain-ui-copy').length !== 3 ||
  cleanCopyHtml.totalIssues !== 0
) {
  console.error('FAIL (Caso 14): plain-ui-copy debe detectar saludos de relleno y copy publicitario en UI sin falsos positivos en copy llano.');
  console.error({ slopCopyHtml, cleanCopyHtml });
  process.exit(1);
}

console.log('\n✓ Test Suite de WebAtelier v3.0.0 superada (14/14 bloques): Anti-AI DOM, Input UX, CSS/HTML estático, deriva visual, WCAG 2.2 AA y 6 reglas Anti-Slop v3.0.');
