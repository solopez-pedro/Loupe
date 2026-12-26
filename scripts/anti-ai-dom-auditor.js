/**
 * WebAtelier - Auditor de Calidad y Cumplimiento Anti-AI Design (v2.8.0)
 * Motor compartido (Navegador + Node CLI + Antigravity Hooks) sin dependencias externas.
 *
 * Detecta huellas digitales de IA y defectos de ingeniería:
 * 1. Degradados / background-clip: text en titulares (H1-H6)
 * 2. Emojis como iconografía en encabezados y saltos de jerarquía H1-H6
 * 3. Insignias artificiales ("AI-Powered", "Powered by AI", etc.)
 * 4. Enlaces vacíos javascript:void(0), URLs con %20 y Dead UI href="#"
 * 5. Metaetiquetas de constructores automáticos y residuos de plantilla
 * 6. Tarjetas anidadas redundantes
 * 7. Halos neón / glow imposibles sin física de luz direccional
 * 8. Captura de datos (Input UX): input[type="number"] en montos/cantidades y value destructivo
 * 9. CSS Ergonomics: 100vh sin 100dvh, :hover sin @media (hover: hover), animaciones sin prefers-reduced-motion
 * 10. Deriva visual entre páginas (hoja de tokens compartida y colores hex duplicados fuera de :root)
 */

const NAMED_CHROMATIC_COLORS = {
  cyan: [0, 255, 255],
  aqua: [0, 255, 255],
  magenta: [255, 0, 255],
  fuchsia: [255, 0, 255],
  purple: [128, 0, 128],
  violet: [238, 130, 238],
  indigo: [75, 0, 130],
  blueviolet: [138, 43, 226],
  hotpink: [255, 105, 180],
  deeppink: [255, 20, 147],
  lime: [0, 255, 0],
  springgreen: [0, 255, 127],
  deepskyblue: [0, 191, 255],
  dodgerblue: [30, 144, 255],
  mediumpurple: [147, 112, 219],
  orchid: [218, 112, 214],
  crimson: [220, 20, 60]
};

const EMOJI_REGEX = /[\p{Extended_Pictographic}\u2600-\u26FF\u2700-\u27BF]/u;
const AI_BADGE_TERMS = ['ai-powered', 'powered by ai', 'ai platform', 'generative ai'];
const AI_GENERATOR_TERMS = ['framer', 'wix adi', '10web', 'durable'];
const TEMPLATE_RESIDUES = [
  'type here...',
  'Welcome, Login to your account',
  'Forget password?',
  'No Result',
  'View All Result'
];
const MONETARY_OR_QTY_REGEX = /(monto|precio|amount|price|salary|sueldo|total|cantidad|qty|quantity|budget|presupuesto|dinero|cost|costo|tarifa|cuota|peso|clp|usd|eur|currency|money|valor)/i;
const DESTRUCTIVE_VALUE_REGEX = /^(ej\.?:|ejemplo:|e\.g\.?:|por ejemplo|type here|escribe aqu[ií]|ingresa tu|enter your|example:)/i;

function getComputedStyleSafe(el) {
  try {
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      if (typeof window.Element === 'undefined' || el instanceof window.Element) {
        return window.getComputedStyle(el) || {};
      }
    }
  } catch (e) {
    // Fallback for mock DOM nodes outside browser Element hierarchy
  }
  return {};
}

function splitTopLevelCommas(value) {
  const parts = [];
  let current = '';
  let depth = 0;

  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);

    if (ch === ',' && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

export function parseColorToRgba(colorStr) {
  if (!colorStr) return null;
  const trimmed = colorStr.trim().toLowerCase();

  if (NAMED_CHROMATIC_COLORS[trimmed]) {
    const [r, g, b] = NAMED_CHROMATIC_COLORS[trimmed];
    return { r, g, b, a: 1 };
  }

  // rgb() / rgba() - supports both comma and CSS Color 4 space/slash syntax
  const rgbMatch = trimmed.match(/^rgba?\(\s*([^)]+)\s*\)$/);
  if (rgbMatch) {
    const tokens = rgbMatch[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);

    if (tokens.length >= 3) {
      const parseChannel = (token) => {
        if (token.endsWith('%')) return Math.round((parseFloat(token) / 100) * 255);
        return parseFloat(token);
      };
      const parseAlpha = (token) => {
        if (token === undefined) return 1;
        if (token.endsWith('%')) return parseFloat(token) / 100;
        return parseFloat(token);
      };
      const r = parseChannel(tokens[0]);
      const g = parseChannel(tokens[1]);
      const b = parseChannel(tokens[2]);
      const a = parseAlpha(tokens[3]);
      if ([r, g, b, a].every((n) => Number.isFinite(n))) {
        return { r, g, b, a };
      }
    }
    return null;
  }

  // hsl() / hsla() - supports both comma and CSS Color 4 space/slash syntax
  const hslMatch = trimmed.match(/^hsla?\(\s*([^)]+)\s*\)$/);
  if (hslMatch) {
    const tokens = hslMatch[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
    if (tokens.length >= 3) {
      const h = ((parseFloat(tokens[0]) % 360) + 360) % 360;
      const s = parseFloat(tokens[1]) / 100;
      const l = parseFloat(tokens[2]) / 100;
      const a = tokens[3] !== undefined
        ? (tokens[3].endsWith('%') ? parseFloat(tokens[3]) / 100 : parseFloat(tokens[3]))
        : 1;
      if ([h, s, l, a].every((n) => Number.isFinite(n))) {
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r1 = 0, g1 = 0, b1 = 0;
        if (h < 60) { r1 = c; g1 = x; }
        else if (h < 120) { r1 = x; g1 = c; }
        else if (h < 180) { g1 = c; b1 = x; }
        else if (h < 240) { g1 = x; b1 = c; }
        else if (h < 300) { r1 = x; b1 = c; }
        else { r1 = c; b1 = x; }
        return {
          r: Math.round((r1 + m) * 255),
          g: Math.round((g1 + m) * 255),
          b: Math.round((b1 + m) * 255),
          a
        };
      }
    }
    return null;
  }

  // Hex (#rgb, #rgba, #rrggbb, #rrggbbaa)
  const hexMatch = trimmed.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  return null;
}

function isSaturatedChromaticColor(rgba) {
  if (!rgba) return false;
  if (rgba.a < 0.15) return false;

  const max = Math.max(rgba.r, rgba.g, rgba.b);
  const min = Math.min(rgba.r, rgba.g, rgba.b);
  const chroma = max - min;

  // Neutral / near-neutral shadows (black, charcoal, white, cool slate) have low RGB spread
  if (chroma < 45) return false;

  const maxNorm = max / 255;
  const minNorm = min / 255;
  const delta = maxNorm - minNorm;
  const lightness = (maxNorm + minNorm) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  return saturation >= 0.35;
}

function parseLengthPx(token) {
  const match = token.match(/^(-?\d*\.?\d+)(px|rem|em)?$/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  const unit = (match[2] || 'px').toLowerCase();
  if (unit === 'rem' || unit === 'em') return num * 16;
  return num;
}

export function hasImpossibleNeonGlow(boxShadowValue) {
  if (!boxShadowValue || typeof boxShadowValue !== 'string') return false;
  const normalized = boxShadowValue.trim();
  if (!normalized || normalized === 'none') return false;

  const layers = splitTopLevelCommas(normalized);

  for (const layer of layers) {
    // Inset shadows represent physical specular rims or concave cavities, not outward neon halos
    if (/\binset\b/i.test(layer)) continue;

    // Extract color token (functional color, hex, or named chromatic keyword)
    let colorToken = null;
    let remainder = layer;

    const funcColorMatch = remainder.match(/(?:rgba?|hsla?)\([^)]*\)/i);
    if (funcColorMatch) {
      colorToken = funcColorMatch[0];
      remainder = remainder.replace(funcColorMatch[0], ' ');
    } else {
      const hexColorMatch = remainder.match(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/i);
      if (hexColorMatch) {
        colorToken = hexColorMatch[0];
        remainder = remainder.replace(hexColorMatch[0], ' ');
      } else {
        const words = remainder.trim().split(/\s+/);
        for (const w of words) {
          if (NAMED_CHROMATIC_COLORS[w.toLowerCase()]) {
            colorToken = w;
            remainder = remainder.replace(new RegExp(`\\b${w}\\b`, 'i'), ' ');
            break;
          }
        }
      }
    }

    const rgba = parseColorToRgba(colorToken);
    if (!isSaturatedChromaticColor(rgba)) continue;

    // Parse remaining numeric lengths: offset-x, offset-y, blur-radius [, spread-radius]
    const lengths = remainder
      .trim()
      .split(/\s+/)
      .map(parseLengthPx)
      .filter((v) => v !== null);

    if (lengths.length < 3) continue;

    const [offsetX, offsetY, blur] = lengths;
    const isNearZeroOffset = Math.abs(offsetX) <= 2 && Math.abs(offsetY) <= 2;
    const isLargeBlur = blur >= 14;

    if (isNearZeroOffset && isLargeBlur) {
      return true;
    }
  }

  return false;
}

function isMonetaryOrQuantityField({ name = '', id = '', placeholder = '', ariaLabel = '', className = '', dataset = {} }) {
  if (dataset && (dataset.currency !== undefined || dataset.money !== undefined || dataset.amount !== undefined)) {
    return true;
  }
  const combined = `${name} ${id} ${placeholder} ${ariaLabel} ${className}`;
  return MONETARY_OR_QTY_REGEX.test(combined);
}

function isDestructiveExampleValue(valueStr, placeholderStr = '') {
  if (!valueStr || typeof valueStr !== 'string') return false;
  const trimmed = valueStr.trim();
  if (!trimmed) return false;
  if (DESTRUCTIVE_VALUE_REGEX.test(trimmed)) return true;
  if (placeholderStr && trimmed.toLowerCase() === placeholderStr.trim().toLowerCase()) {
    return true;
  }
  return false;
}

function normalizeHex(hexStr) {
  const clean = hexStr.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  if (/^#[0-9a-f]{6}$/.test(clean)) return clean;
  return null;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function maskPreservingNewlines(str) {
  return str.replace(/[^\n]/g, ' ');
}

function stripIgnoredBlocks(text, startMarker, endMarker) {
  const escapedStart = startMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedEnd = endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blockRegex = new RegExp(`${escapedStart}[\\s\\S]*?${escapedEnd}`, 'gi');
  return text.replace(blockRegex, (match) => maskPreservingNewlines(match));
}

function summarizeAudit(issues, extra = {}) {
  return {
    passed: !issues.some((i) => i.severity === 'CRITICAL_REJECT'),
    totalIssues: issues.length,
    criticalCount: issues.filter((i) => i.severity === 'CRITICAL_REJECT').length,
    highCount: issues.filter((i) => i.severity === 'HIGH').length,
    issues,
    ...extra
  };
}

/**
 * 1. Browser / Mock DOM Auditor (v2.8.0)
 */
export function runAntiAiAndQualityAudit(root = document) {
  const issues = [];

  // 1. Auditoría de Encabezados (H1-H6)
  const headings = Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  let lastLevel = 0;

  headings.forEach((el) => {
    const style = getComputedStyleSafe(el);

    const bgImage = (style.backgroundImage || (el.style && el.style.backgroundImage) || (el.dataset && el.dataset.gradient ? 'gradient' : '') || '');
    const bgClip = (style.webkitBackgroundClip || style.backgroundClip || (el.style && el.style.webkitBackgroundClip) || (el.dataset && el.dataset.clip) || '');
    const textFill = (style.webkitTextFillColor || (el.style && el.style.webkitTextFillColor) || (el.dataset && el.dataset.transparent ? 'transparent' : '') || '');

    const level = parseInt(el.tagName.replace('H', ''), 10);
    const text = el.textContent ? el.textContent.trim() : '';

    if (
      bgImage.includes('gradient') ||
      bgClip === 'text' ||
      textFill === 'transparent' ||
      textFill.includes('rgba(0, 0, 0, 0)')
    ) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design',
        element: el.tagName,
        snippet: text.slice(0, 60),
        reason: 'Prohibición violada: Titular con degradado o background-clip: text.'
      });
    }

    if (EMOJI_REGEX.test(text)) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design',
        element: el.tagName,
        snippet: text.slice(0, 60),
        reason: 'Prohibición violada: Uso de emojis en titular como iconografía.'
      });
    }

    if (lastLevel > 0 && level > lastLevel + 1) {
      issues.push({
        severity: 'HIGH',
        dimension: 'SEO Semántico',
        element: el.tagName,
        snippet: text.slice(0, 60),
        reason: `Salto de jerarquía de encabezados: de H${lastLevel} a H${level}.`
      });
    }
    lastLevel = level;
  });

  // 2. Detección de Insignias Artificiales de IA sobre H1
  root.querySelectorAll('.badge, .eyebrow, .kicker, .tag, [class*="badge"], [class*="eyebrow"]').forEach((badge) => {
    const text = badge.textContent ? badge.textContent.trim().toLowerCase() : '';
    if (text.length > 0 && text.length < 45) {
      if (AI_BADGE_TERMS.some((b) => text.includes(b))) {
        issues.push({
          severity: 'CRITICAL_REJECT',
          dimension: 'Anti-AI Design',
          element: badge.tagName,
          snippet: text.slice(0, 50),
          reason: 'Huella de IA detectada: Píldora/Badge genérico tipo "AI-Powered" sobre titular.'
        });
      }
    }
  });

  // 3. Auditoría de Enlaces y Accesibilidad
  root.querySelectorAll('a').forEach((link) => {
    const href = link.getAttribute ? (link.getAttribute('href') || '') : '';
    if (href.startsWith('javascript:void')) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Accesibilidad',
        element: 'A',
        snippet: link.outerHTML ? link.outerHTML.slice(0, 80) : href,
        reason: 'Enlace vacío con javascript:void(0) detectado. Usar <button> semántico.'
      });
    }
    if (href.includes('%20')) {
      issues.push({
        severity: 'MEDIUM',
        dimension: 'Calidad WordPress',
        element: 'A',
        snippet: href,
        reason: 'URL mal formada con espacios (%20) detectada.'
      });
    }
  });

  // 4. Detección de Metaetiquetas de Generadores Automáticos
  root.querySelectorAll('meta[name="generator"]').forEach((meta) => {
    const content = meta.getAttribute ? (meta.getAttribute('content') || '') : '';
    if (AI_GENERATOR_TERMS.some((g) => content.toLowerCase().includes(g))) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design',
        element: 'META',
        snippet: content,
        reason: `Metaetiqueta de constructor automático detectada: "${content}".`
      });
    }
  });

  // 5. Detección de Residuos de Plantilla en Texto
  const bodyText = root.body ? (root.body.innerText || root.body.textContent || '') : (root.innerText || root.textContent || '');
  TEMPLATE_RESIDUES.forEach((residue) => {
    if (bodyText.includes(residue)) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Localización WordPress',
        element: 'BODY',
        snippet: residue,
        reason: `Cadena de plantilla sin localizar detectada: "${residue}".`
      });
    }
  });

  // 6. Detección de Tarjetas Anidadas Redundantes
  root.querySelectorAll('.card .card, .bento-item .bento-item, .bento-item .card').forEach((nested) => {
    issues.push({
      severity: 'HIGH',
      dimension: 'Anti-AI Design / Jerarquía UX',
      element: nested.tagName || 'DIV',
      snippet: (nested.textContent || '').trim().slice(0, 50),
      reason: 'Huella de sobre-envoltorio: Tarjetas anidadas detectadas. Cada elemento debe cumplir una función clara sin empaquetados redundantes.'
    });
  });

  // 7. Detección de Halos Neón / Glow Imposible
  const glowCandidates = root.querySelectorAll(
    '.card, .bento-card, .bento-item, .btn-primary, .btn-secondary, .btn-island, .preview-card-display, .preview-button, button, article, [data-glow], [data-neon-glow], [style*="box-shadow"]'
  );
  glowCandidates.forEach((el) => {
    const computed = getComputedStyleSafe(el);
    const computedShadow = computed.boxShadow && computed.boxShadow !== 'none' ? computed.boxShadow : '';
    const inlineShadow = el.style && el.style.boxShadow && el.style.boxShadow !== 'none' ? el.style.boxShadow : '';
    const datasetGlow = el.dataset && el.dataset.neonGlow;
    const datasetShadow = typeof datasetGlow === 'string' && datasetGlow !== 'true' && datasetGlow !== 'false'
      ? datasetGlow
      : (el.dataset && typeof el.dataset.boxShadow === 'string' ? el.dataset.boxShadow : '');

    const boxShadow = computedShadow || inlineShadow || datasetShadow;
    const explicitNeonFlag = datasetGlow === true || datasetGlow === 'true';

    if (explicitNeonFlag || hasImpossibleNeonGlow(boxShadow)) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design / Iluminación Física',
        element: el.tagName || 'DIV',
        snippet: (boxShadow || (el.textContent || '').trim() || 'data-neon-glow').slice(0, 80),
        reason: 'Prohibición violada: Halo neón / glow imposible detectado (box-shadow cromático saturado sin desplazamiento direccional).'
      });
    }
  });

  // 8. Detección de Enlaces Muertos href="#" (Dead UI)
  root.querySelectorAll('a').forEach((link) => {
    const href = (link.getAttribute ? (link.getAttribute('href') || '') : '').trim();
    if (href !== '#') return;

    const role = link.getAttribute ? (link.getAttribute('role') || '').trim() : '';
    const onclick = link.getAttribute ? (link.getAttribute('onclick') || '').trim() : '';
    const ariaControls = link.getAttribute ? (link.getAttribute('aria-controls') || '').trim() : '';
    const dataActionAttr = link.getAttribute ? (link.getAttribute('data-action') || link.getAttribute('data-handler') || '').trim() : '';
    const hasDatasetHandler = Boolean(
      link.dataset && (link.dataset.action || link.dataset.handler || link.dataset.route || link.dataset.toggle)
    );

    if (!role && !onclick && !ariaControls && !dataActionAttr && !hasDatasetHandler) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Anti-AI Design / Dead UI',
        element: 'A',
        snippet: link.outerHTML ? link.outerHTML.slice(0, 80) : href,
        reason: 'Enlace muerto (Dead UI) con href="#" sin destino ni manejador real. Usa un destino real o un <button> semántico.'
      });
    }
  });

  // 9. Auditoría de Captura de Datos / Input UX (references/input-ux.md)
  root.querySelectorAll('input, textarea').forEach((field) => {
    const tag = (field.tagName || 'INPUT').toUpperCase();
    const getAttr = (k) => (field.getAttribute ? field.getAttribute(k) || '' : field[k] || '');
    const type = getAttr('type').toLowerCase();
    const name = getAttr('name');
    const id = getAttr('id');
    const placeholder = getAttr('placeholder');
    const ariaLabel = getAttr('aria-label');
    const className = getAttr('class') || field.className || '';
    const rawValue = tag === 'TEXTAREA'
      ? (field.textContent || field.value || '')
      : (field.getAttribute ? (field.getAttribute('value') ?? field.value ?? '') : (field.value || ''));

    if (tag === 'INPUT' && type === 'number' && isMonetaryOrQuantityField({ name, id, placeholder, ariaLabel, className, dataset: field.dataset })) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Input UX / Captura de Datos',
        element: 'INPUT',
        snippet: `${name || id || ariaLabel || 'input[type="number"]'}`.slice(0, 60),
        reason: 'Prohibición Input UX: input[type="number"] en campo monetario o de cantidad. Usa type="text" + inputmode="numeric" + formato de miles en vivo.'
      });
    }

    if (type !== 'hidden' && type !== 'submit' && type !== 'button' && type !== 'range' && type !== 'checkbox' && type !== 'radio') {
      if (isDestructiveExampleValue(String(rawValue), placeholder)) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Input UX / Captura de Datos',
          element: tag,
          snippet: String(rawValue).slice(0, 60),
          reason: 'Ejemplo destructivo detectado dentro de value/<textarea>. Mueve el texto de ejemplo al atributo placeholder.'
        });
      }
    }
  });

  return summarizeAudit(issues);
}

/**
 * 2. Static CSS Source Auditor (v2.8.0)
 * Audits real CSS files for impossible neon glow, heading background-clip: text,
 * 100vh without 100dvh, unguarded :hover outside @media (hover: hover), and missing
 * prefers-reduced-motion. Respects explicit /* webatelier-audit-ignore-start * / blocks.
 */
export function auditCssSource(cssText, fileName = 'styles.css', options = {}) {
  const { checkReducedMotion = true } = options;
  const issues = [];

  const withoutIgnored = stripIgnoredBlocks(
    cssText,
    '/* webatelier-audit-ignore-start */',
    '/* webatelier-audit-ignore-end */'
  );
  // Mask remaining CSS comments while preserving line numbers
  const masked = withoutIgnored.replace(/\/\*[\s\S]*?\*\//g, (m) => maskPreservingNewlines(m));

  const hasReducedMotionGuard = /@media[^{]*prefers-reduced-motion\s*:\s*reduce/i.test(masked);
  let hasAnimationsOrTransitions = false;
  let firstAnimationLine = 1;

  // Recursive block parser tracking enclosing @media context
  function walkBlocks(source, startOffset, endOffset, inHoverMedia) {
    let i = startOffset;
    while (i < endOffset) {
      // Skip whitespace and stray semicolons
      while (i < endOffset && /[\s;]/.test(source[i])) i++;
      if (i >= endOffset) break;

      const openIdx = source.indexOf('{', i);
      const semiIdx = source.indexOf(';', i);

      // At-rule without block (e.g. @import, @charset)
      if (semiIdx !== -1 && (openIdx === -1 || semiIdx < openIdx) && semiIdx < endOffset) {
        i = semiIdx + 1;
        continue;
      }

      if (openIdx === -1 || openIdx >= endOffset) break;

      const prelude = source.slice(i, openIdx).trim();
      const preludeLine = lineNumberAt(source, i);

      let depth = 1;
      let j = openIdx + 1;
      while (j < endOffset && depth > 0) {
        if (source[j] === '{') depth++;
        else if (source[j] === '}') depth--;
        j++;
      }
      const bodyStart = openIdx + 1;
      const bodyEnd = j - 1;
      const body = source.slice(bodyStart, bodyEnd);

      if (/^@keyframes\b/i.test(prelude)) {
        if (!hasAnimationsOrTransitions) {
          hasAnimationsOrTransitions = true;
          firstAnimationLine = preludeLine;
        }
        i = j;
        continue;
      }

      if (/^@(media|supports|layer|container|scope|starting-style)\b/i.test(prelude)) {
        const nextHoverMedia =
          inHoverMedia ||
          (prelude.toLowerCase().startsWith('@media') && /hover\s*:\s*hover/i.test(prelude));
        walkBlocks(source, bodyStart, bodyEnd, nextHoverMedia);
        i = j;
        continue;
      }

      // Regular style rule block
      // A. Unguarded :hover check
      if (/:hover\b/i.test(prelude) && !inHoverMedia) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Mobile-Native / Hover Guard',
          file: fileName,
          line: preludeLine,
          element: prelude.slice(0, 60),
          snippet: prelude.slice(0, 80),
          reason: 'Regla :hover fuera de @media (hover: hover). Encapsula :hover para evitar estados pegajosos en pantallas táctiles.'
        });
      }

      // B. Heading background-clip: text check
      const isHeadingSelector = /(^|[\s,>+~])(h[1-6]|\\.editorial-heading|\\.preview-heading)(\b|[:.#\[]|$)/i.test(prelude) ||
        /(^|[\s,>+~])h[1-6](?=[\s,.:#\[>+~]|$)/i.test(prelude) ||
        /\.editorial-heading\b|\.preview-heading\b/i.test(prelude);
      if (isHeadingSelector && /(?:-webkit-)?background-clip\s*:\s*text\b/i.test(body)) {
        issues.push({
          severity: 'CRITICAL_REJECT',
          dimension: 'Anti-AI Design',
          file: fileName,
          line: preludeLine,
          element: prelude.slice(0, 60),
          snippet: prelude.slice(0, 80),
          reason: 'Prohibición violada: background-clip: text aplicado a un selector de titular.'
        });
      }

      // C. Impossible neon box-shadow check
      const boxShadowRegex = /box-shadow\s*:\s*([^;{}]+)/gi;
      let bsMatch;
      while ((bsMatch = boxShadowRegex.exec(body)) !== null) {
        const shadowVal = bsMatch[1].replace(/\s*!important\s*$/i, '').trim();
        if (hasImpossibleNeonGlow(shadowVal)) {
          issues.push({
            severity: 'CRITICAL_REJECT',
            dimension: 'Anti-AI Design / Iluminación Física',
            file: fileName,
            line: lineNumberAt(source, bodyStart + bsMatch.index),
            element: prelude.slice(0, 60),
            snippet: shadowVal.slice(0, 80),
            reason: 'Prohibición violada: Halo neón / glow imposible detectado en CSS (box-shadow cromático saturado sin desplazamiento direccional).'
          });
        }
      }

      // D. 100vh without 100dvh fallback in same rule block
      const vhMatch = body.match(/\b100vh\b/i);
      if (vhMatch && !/\b100dvh\b/i.test(body)) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Mobile-Native / Viewport',
          file: fileName,
          line: lineNumberAt(source, bodyStart + vhMatch.index),
          element: prelude.slice(0, 60),
          snippet: '100vh sin respaldo 100dvh',
          reason: 'Uso de 100vh sin respaldo 100dvh en el mismo bloque. Añade 100dvh para evitar cortes con la barra móvil.'
        });
      }

      // E. Track animations / transitions for reduced-motion check
      const animMatch = body.match(/\b(animation|animation-name|transition)\s*:\s*(?!none\b)/i);
      if (animMatch && !hasAnimationsOrTransitions) {
        hasAnimationsOrTransitions = true;
        firstAnimationLine = lineNumberAt(source, bodyStart + animMatch.index);
      }

      i = j;
    }
  }

  walkBlocks(masked, 0, masked.length, false);

  if (checkReducedMotion && hasAnimationsOrTransitions && !hasReducedMotionGuard) {
    issues.push({
      severity: 'HIGH',
      dimension: 'Accesibilidad / Movimiento Reducido',
      file: fileName,
      line: firstAnimationLine,
      element: '@media (prefers-reduced-motion: reduce)',
      snippet: fileName,
      reason: 'Se declararon animaciones o transiciones sin guardia @media (prefers-reduced-motion: reduce).'
    });
  }

  return summarizeAudit(issues, {
    file: fileName,
    hasReducedMotionGuard,
    hasAnimationsOrTransitions
  });
}

function parseAttributes(attrString) {
  const attrs = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = attrRegex.exec(attrString)) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[key] = val;
  }
  return attrs;
}

function stripTags(htmlFragment) {
  return htmlFragment.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * 3. Static HTML Source Auditor (v2.8.0)
 * Audits real HTML files without browser dependencies.
 */
export function auditHtmlSource(htmlText, fileName = 'index.html', options = {}) {
  const { checkInlineStyleReducedMotion = false } = options;
  const issues = [];

  const withoutIgnored = stripIgnoredBlocks(
    htmlText,
    '<!-- webatelier-audit-ignore-start -->',
    '<!-- webatelier-audit-ignore-end -->'
  );
  // Mask HTML comments while preserving line numbers
  const maskedComments = withoutIgnored.replace(/<!--[\s\S]*?-->/g, (m) => maskPreservingNewlines(m));

  // Audit inline <style> blocks
  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let styleMatch;
  while ((styleMatch = styleRegex.exec(maskedComments)) !== null) {
    const cssAudit = auditCssSource(styleMatch[1], `${fileName} (<style>)`, {
      checkReducedMotion: checkInlineStyleReducedMotion
    });
    const baseLine = lineNumberAt(maskedComments, styleMatch.index) - 1;
    cssAudit.issues.forEach((issue) => {
      issues.push({
        ...issue,
        line: (issue.line || 1) + baseLine
      });
    });
  }

  // Mask <script>, <style>, <code>, <pre>, <template> bodies so code examples don't false-trigger
  const htmlClean = maskedComments.replace(
    /<(script|style|code|pre|template)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (m) => maskPreservingNewlines(m)
  );

  // 1. Headings H1-H6
  const headingRegex = /<(h[1-6])\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let lastLevel = 0;
  let hMatch;
  while ((hMatch = headingRegex.exec(htmlClean)) !== null) {
    const tag = hMatch[1].toUpperCase();
    const level = parseInt(tag.slice(1), 10);
    const attrs = parseAttributes(hMatch[2]);
    const text = stripTags(hMatch[3]);
    const line = lineNumberAt(htmlClean, hMatch.index);
    const inlineStyle = attrs.style || '';

    if (
      /background-clip\s*:\s*text/i.test(inlineStyle) ||
      (/background(?:-image)?\s*:[^;]*gradient/i.test(inlineStyle) && /text-fill-color\s*:\s*transparent/i.test(inlineStyle))
    ) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design',
        file: fileName,
        line,
        element: tag,
        snippet: text.slice(0, 60),
        reason: 'Prohibición violada: Titular con degradado o background-clip: text.'
      });
    }

    if (EMOJI_REGEX.test(text)) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design',
        file: fileName,
        line,
        element: tag,
        snippet: text.slice(0, 60),
        reason: 'Prohibición violada: Uso de emojis en titular como iconografía.'
      });
    }

    if (lastLevel > 0 && level > lastLevel + 1) {
      issues.push({
        severity: 'HIGH',
        dimension: 'SEO Semántico',
        file: fileName,
        line,
        element: tag,
        snippet: text.slice(0, 60),
        reason: `Salto de jerarquía de encabezados: de H${lastLevel} a H${level}.`
      });
    }
    lastLevel = level;
  }

  // 2. AI Badges
  const badgeRegex = /<([a-z0-9]+)\b([^>]*class\s*=\s*["'][^"']*(?:badge|eyebrow|kicker|tag)[^"']*["'][^>]*)>([\s\S]*?)<\/\1>/gi;
  let bMatch;
  while ((bMatch = badgeRegex.exec(htmlClean)) !== null) {
    const text = stripTags(bMatch[3]).toLowerCase();
    if (text.length > 0 && text.length < 45 && AI_BADGE_TERMS.some((term) => text.includes(term))) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design',
        file: fileName,
        line: lineNumberAt(htmlClean, bMatch.index),
        element: bMatch[1].toUpperCase(),
        snippet: text.slice(0, 50),
        reason: 'Huella de IA detectada: Píldora/Badge genérico tipo "AI-Powered" sobre titular.'
      });
    }
  }

  // 3. Links (javascript:void, %20, Dead UI href="#")
  const linkRegex = /<a\b([^>]*)>/gi;
  let aMatch;
  while ((aMatch = linkRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(aMatch[1]);
    const href = (attrs.href || '').trim();
    const line = lineNumberAt(htmlClean, aMatch.index);

    if (href.toLowerCase().startsWith('javascript:void')) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Accesibilidad',
        file: fileName,
        line,
        element: 'A',
        snippet: aMatch[0].slice(0, 80),
        reason: 'Enlace vacío con javascript:void(0) detectado. Usar <button> semántico.'
      });
    }

    if (href.includes('%20')) {
      issues.push({
        severity: 'MEDIUM',
        dimension: 'Calidad WordPress',
        file: fileName,
        line,
        element: 'A',
        snippet: href,
        reason: 'URL mal formada con espacios (%20) detectada.'
      });
    }

    if (href === '#') {
      const hasHandler = Boolean(
        attrs.role ||
        attrs.onclick ||
        attrs['aria-controls'] ||
        attrs['data-action'] ||
        attrs['data-handler'] ||
        attrs['data-route'] ||
        attrs['data-toggle']
      );
      if (!hasHandler) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Anti-AI Design / Dead UI',
          file: fileName,
          line,
          element: 'A',
          snippet: aMatch[0].slice(0, 80),
          reason: 'Enlace muerto (Dead UI) con href="#" sin destino ni manejador real. Usa un destino real o un <button> semántico.'
        });
      }
    }
  }

  // 4. Meta generator AI builders
  const metaRegex = /<meta\b([^>]*)>/gi;
  let mMatch;
  while ((mMatch = metaRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(mMatch[1]);
    if ((attrs.name || '').toLowerCase() === 'generator') {
      const content = attrs.content || '';
      if (AI_GENERATOR_TERMS.some((g) => content.toLowerCase().includes(g))) {
        issues.push({
          severity: 'CRITICAL_REJECT',
          dimension: 'Anti-AI Design',
          file: fileName,
          line: lineNumberAt(htmlClean, mMatch.index),
          element: 'META',
          snippet: content,
          reason: `Metaetiqueta de constructor automático detectada: "${content}".`
        });
      }
    }
  }

  // 5. Template residues in visible body text
  const bodyMatch = htmlClean.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const visibleText = stripTags(bodyMatch ? bodyMatch[1] : htmlClean);
  for (const residue of TEMPLATE_RESIDUES) {
    if (visibleText.includes(residue)) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Localización WordPress',
        file: fileName,
        element: 'BODY',
        snippet: residue,
        reason: `Cadena de plantilla sin localizar detectada: "${residue}".`
      });
    }
  }

  // 6. Inline box-shadow impossible neon glow
  const inlineStyleRegex = /<([a-z0-9]+)\b([^>]*style\s*=\s*(?:"[^"]*box-shadow[^"]*"|'[^']*box-shadow[^']*')[^>]*)>/gi;
  let isMatch;
  while ((isMatch = inlineStyleRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(isMatch[2]);
    const bs = (attrs.style || '').match(/box-shadow\s*:\s*([^;]+)/i);
    if (bs && hasImpossibleNeonGlow(bs[1])) {
      issues.push({
        severity: 'CRITICAL_REJECT',
        dimension: 'Anti-AI Design / Iluminación Física',
        file: fileName,
        line: lineNumberAt(htmlClean, isMatch.index),
        element: isMatch[1].toUpperCase(),
        snippet: bs[1].trim().slice(0, 80),
        reason: 'Prohibición violada: Halo neón / glow imposible detectado en estilo inline.'
      });
    }
  }

  // 7. Input UX checks (<input> and <textarea>)
  const inputRegex = /<input\b([^>]*)>/gi;
  let inMatch;
  while ((inMatch = inputRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(inMatch[1]);
    const type = (attrs.type || 'text').toLowerCase();
    const line = lineNumberAt(htmlClean, inMatch.index);

    if (
      type === 'number' &&
      isMonetaryOrQuantityField({
        name: attrs.name,
        id: attrs.id,
        placeholder: attrs.placeholder,
        ariaLabel: attrs['aria-label'],
        className: attrs.class,
        dataset: {
          currency: attrs['data-currency'],
          money: attrs['data-money'],
          amount: attrs['data-amount']
        }
      })
    ) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Input UX / Captura de Datos',
        file: fileName,
        line,
        element: 'INPUT',
        snippet: inMatch[0].slice(0, 80),
        reason: 'Prohibición Input UX: input[type="number"] en campo monetario o de cantidad. Usa type="text" + inputmode="numeric" + formato de miles en vivo.'
      });
    }

    if (
      !['hidden', 'submit', 'button', 'range', 'checkbox', 'radio'].includes(type) &&
      isDestructiveExampleValue(attrs.value || '', attrs.placeholder || '')
    ) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Input UX / Captura de Datos',
        file: fileName,
        line,
        element: 'INPUT',
        snippet: (attrs.value || '').slice(0, 60),
        reason: 'Ejemplo destructivo detectado dentro de value. Mueve el ejemplo al atributo placeholder.'
      });
    }
  }

  const textareaRegex = /<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi;
  let taMatch;
  while ((taMatch = textareaRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(taMatch[1]);
    const textVal = stripTags(taMatch[2]);
    if (isDestructiveExampleValue(textVal, attrs.placeholder || '')) {
      issues.push({
        severity: 'HIGH',
        dimension: 'Input UX / Captura de Datos',
        file: fileName,
        line: lineNumberAt(htmlClean, taMatch.index),
        element: 'TEXTAREA',
        snippet: textVal.slice(0, 60),
        reason: 'Ejemplo destructivo detectado dentro de <textarea>. Mueve el ejemplo al atributo placeholder.'
      });
    }
  }

  // Extract linked stylesheet paths for cross-page visual drift analysis
  const linkedStylesheets = [];
  const linkSheetRegex = /<link\b([^>]*)>/gi;
  let lsMatch;
  while ((lsMatch = linkSheetRegex.exec(maskedComments)) !== null) {
    const attrs = parseAttributes(lsMatch[1]);
    if ((attrs.rel || '').toLowerCase().split(/\s+/).includes('stylesheet') && attrs.href) {
      linkedStylesheets.push(attrs.href.split('?')[0].trim());
    }
  }

  return summarizeAudit(issues, { file: fileName, linkedStylesheets });
}

/**
 * 4. Cross-Page Visual Drift Detector (v2.8.0)
 * Verifies all audited HTML pages link the same authoritative token stylesheet
 * and checks non-token CSS files for hardcoded literal hex colors duplicating token values.
 */
export function auditCrossPageVisualDrift({ pages = [], cssFiles = [], tokenSheetName = 'anti-ai-reset-and-tokens.css' }) {
  const issues = [];

  // A. Check every page links the authoritative token stylesheet
  if (pages.length > 1) {
    for (const page of pages) {
      const sheets = page.linkedStylesheets || [];
      const hasTokenSheet = sheets.some((href) => href.endsWith(tokenSheetName));
      if (!hasTokenSheet) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Anti-AI Design / Deriva Visual',
          file: page.file,
          element: 'LINK[rel="stylesheet"]',
          snippet: sheets.join(', ') || '(sin hojas de estilo)',
          reason: `Deriva visual entre páginas: ${page.file} no enlaza la hoja de tokens canónica (${tokenSheetName}).`
        });
      }
    }
  }

  // B. Extract hex tokens declared in the authoritative token stylesheet
  const tokenFile = cssFiles.find((f) => f.file.endsWith(tokenSheetName));
  const tokenHexToVars = new Map();

  if (tokenFile) {
    const cleaned = tokenFile.content.replace(/\/\*[\s\S]*?\*\//g, '');
    const varRegex = /(--[a-z0-9-]+)\s*:\s*(#[0-9a-f]{3,6})\b/gi;
    let vm;
    while ((vm = varRegex.exec(cleaned)) !== null) {
      const norm = normalizeHex(vm[2]);
      if (!norm) continue;
      // Ignore pure white/black for utility border/text defaults unless explicitly duplicated in many places?
      // Actually keep non-trivial palette tokens and also track exact token names
      if (!tokenHexToVars.has(norm)) tokenHexToVars.set(norm, new Set());
      tokenHexToVars.get(norm).add(vm[1]);
    }
  }

  // C. Scan non-token CSS files outside :root / [data-theme] and ignore blocks for duplicated token hexes
  if (tokenHexToVars.size > 0) {
    for (const cssFile of cssFiles) {
      if (cssFile.file.endsWith(tokenSheetName)) continue;

      const withoutIgnored = stripIgnoredBlocks(
        cssFile.content,
        '/* webatelier-audit-ignore-start */',
        '/* webatelier-audit-ignore-end */'
      );
      const masked = withoutIgnored.replace(/\/\*[\s\S]*?\*\//g, (m) => maskPreservingNewlines(m));

      // Scan rule blocks outside :root / [data-theme]
      const ruleRegex = /([^{}@]+)\{([^{}]+)\}/g;
      let rm;
      while ((rm = ruleRegex.exec(masked)) !== null) {
        const selector = rm[1].trim();
        const body = rm[2];
        if (/:root\b|\[data-theme=/i.test(selector)) continue;

        const hexRegex = /#([0-9a-f]{6}|[0-9a-f]{3})\b/gi;
        let hm;
        while ((hm = hexRegex.exec(body)) !== null) {
          const norm = normalizeHex(hm[0]);
          if (norm && tokenHexToVars.has(norm)) {
            const varNames = Array.from(tokenHexToVars.get(norm)).slice(0, 3).join(', ');
            const line = lineNumberAt(masked, rm.index + rm[1].length + 1 + hm.index);
            issues.push({
              severity: 'MEDIUM',
              dimension: 'Anti-AI Design / Deriva Visual',
              file: cssFile.file,
              line,
              element: selector.slice(0, 50),
              snippet: `${hm[0]} -> ${varNames}`,
              reason: `Color literal ${hm[0]} duplicado fuera de :root; reutiliza el token semántico (${varNames}) para evitar deriva visual.`
            });
          }
        }
      }
    }
  }

  return summarizeAudit(issues);
}
