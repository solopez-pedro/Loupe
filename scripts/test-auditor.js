/**
 * Test Suite de Validación para el Auditor Anti-AI Design de WebAtelier (v2.7.0)
 * Valida la detección rigurosa de huellas digitales de IA (incluyendo halos neón imposibles
 * y enlaces muertos href="#") frente a código limpio con sombras físicas multi-stop.
 */
import { runAntiAiAndQualityAudit } from './anti-ai-dom-auditor.js';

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
      return [
        { tagName: 'SPAN', textContent: '✨ AI-Powered Platform' }
      ];
    }
    if (selector === 'a') {
      return [
        makeLink('javascript:void(0);', '<a href="javascript:void(0);"></a>'),
        makeLink('#', '<a href="#">Saber más</a>')
      ];
    }
    if (selector.includes('generator')) {
      return [{ getAttribute: (attr) => attr === 'content' ? 'Framer AI v12' : null }];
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
      return [
        { tagName: 'SPAN', textContent: 'Versión 2.7.0' }
      ];
    }
    if (selector === 'a') {
      return [
        makeLink('https://ejemplo.com/servicios', '<a href="https://ejemplo.com/servicios">Servicios</a>'),
        makeLink('#main-content', '<a href="#main-content">Saltar al contenido</a>'),
        makeLink('#roles', '<a href="#roles">Roles</a>')
      ];
    }
    if (selector.includes('generator')) {
      return [];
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
          style: {
            boxShadow: '0 4px 14px rgba(0, 102, 204, 0.25)'
          },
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

// Caso 3: Pruebas dedicadas de Halos Neón (formatos author, browser computed, hex y dataset)
const neonOnlyDom = {
  querySelectorAll: (selector) => {
    if (selector.includes('[data-glow]')) {
      return [
        {
          tagName: 'DIV',
          textContent: 'Indigo glow inline',
          style: { boxShadow: '0 0 30px rgba(99, 102, 241, 0.55)' },
          dataset: {}
        },
        {
          tagName: 'BUTTON',
          textContent: 'Purple glow computed order',
          style: { boxShadow: 'rgba(168, 85, 247, 0.5) 0px 0px 20px 0px' },
          dataset: {}
        },
        {
          tagName: 'ARTICLE',
          textContent: 'Cyan hex glow',
          style: { boxShadow: '0 0 24px #00ffff' },
          dataset: {}
        },
        {
          tagName: 'DIV',
          textContent: 'Dataset neonGlow flag',
          dataset: { neonGlow: 'true' }
        },
        {
          tagName: 'DIV',
          textContent: 'CSS Color 4 space/slash rgb glow',
          style: { boxShadow: '0 0 28px rgb(99 102 241 / 0.55)' },
          dataset: {}
        },
        {
          tagName: 'DIV',
          textContent: 'CSS Color 4 space/slash hsl glow',
          style: { boxShadow: '0 0 26px hsl(240 80% 60% / 0.55)' },
          dataset: {}
        }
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

const badResult = runAntiAiAndQualityAudit(badDom);
const goodResult = runAntiAiAndQualityAudit(goodDom);
const neonResult = runAntiAiAndQualityAudit(neonOnlyDom);
const deadLinkResult = runAntiAiAndQualityAudit(deadLinkDom);

console.log('Test 1 (Caso IA) - Incidencias detectadas:', badResult.totalIssues);
badResult.issues.forEach(i => console.log(`  [${i.severity}] ${i.dimension}: ${i.reason}`));

if (badResult.passed !== false || badResult.criticalCount < 5) {
  console.error('FAIL: El caso con patrones de IA (incluyendo halo neón) debió ser rechazado con al menos 5 severidades críticas.');
  process.exit(1);
}

if (goodResult.passed !== true || goodResult.totalIssues !== 0) {
  console.error('FAIL: El caso limpio con sombras convexas/cóncavas multi-stop y enlaces válidos debió aprobar sin incidencias.');
  goodResult.issues.forEach(i => console.error(`  [${i.severity}] ${i.dimension}: ${i.reason} (${i.snippet})`));
  process.exit(1);
}

if (
  neonResult.passed !== false ||
  neonResult.criticalCount !== 6 ||
  !neonResult.issues.every((i) => i.severity === 'CRITICAL_REJECT' && i.dimension === 'Anti-AI Design / Iluminación Física')
) {
  console.error('FAIL: Todos los halos neón imposibles debieron ser rechazados con CRITICAL_REJECT y dimensión "Anti-AI Design / Iluminación Física".');
  console.error(neonResult);
  process.exit(1);
}

if (
  deadLinkResult.totalIssues !== 1 ||
  deadLinkResult.issues[0].severity !== 'HIGH' ||
  deadLinkResult.issues[0].dimension !== 'Anti-AI Design / Dead UI'
) {
  console.error('FAIL: Exactamente 1 enlace muerto href="#" debió reportarse con severidad HIGH y dimensión "Anti-AI Design / Dead UI".');
  console.error(deadLinkResult);
  process.exit(1);
}

console.log('\n✓ Test Suite de WebAtelier v2.7.0 superada: Detección exhaustiva de huellas de IA, halos neón imposibles y Dead UI; 0 falsos positivos en sombras físicas multi-stop.');

