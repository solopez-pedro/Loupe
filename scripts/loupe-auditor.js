/**
 * Loupe v1.1.0 - Motor de Auditoría Anti-Slop, Industrial Ice-Glass, Liquid Lens Motion y Radios Concéntricos
 * Motor compartido (Navegador + Node CLI + Antigravity Hooks) sin dependencias externas.
 *
 * Detecta huellas digitales de IA, UI Slop y defectos de ingeniería:
 * 1. Degradados / background-clip: text en titulares (H1-H6)
 * 2. Emojis como iconografía en encabezados y saltos de jerarquía H1-H6
 * 3. Insignias artificiales ("AI-Powered", "Powered by AI", etc.)
 * 4. Enlaces vacíos javascript:void(0), URLs con %20 y Dead UI href="#"
 * 5. Metaetiquetas de constructores automáticos y residuos de plantilla
 * 6. Tarjetas anidadas redundantes
 * 7. Halos neón / glow imposibles sin física de luz direccional
 * 8. Captura de datos (Input UX): input[type="number"] en montos/cantidades y value destructivo
 * 9. CSS Ergonomics: 100vh sin 100dvh, :hover sin @media (hover: hover), animaciones sin prefers-reduced-motion
 * 10. Deriva visual entre páginas (hoja de tokens compartida loupe-tokens.css y colores hex duplicados fuera de :root)
 * 11. Anti-Slop: no-colored-left-border, no-layout-shift-media (CLS=0), no-nested-modals,
 *     badge-exception-only, full-row-clickable y plain-ui-copy
 * 12. Arquitectura & Precisión Óptica: single-dom-nav (CRITICAL_REJECT), no-inline-literal-color (HIGH),
 *     valid-label-for (HIGH), audit-concentric (HIGH — R_inner <= max(4, R_outer - pad) + 2px),
 *     y paridad 100% de marcadores de exclusión (<!-- loupe-ignore -->, /* loupe-ignore-start * /, data-loupe-ignore="true").
 * 13. Industrial Ice-Glass & Liquid Lens Motion (v1.1.0): blur-budget (HIGH, <= 10 superficies
 *     backdrop-filter: blur activas) y no-layout-morph-transition (HIGH, sin width/height en morph/menu/pill/lens).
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
  crimson: [220, 20, 60],
  red: [255, 0, 0],
  blue: [0, 0, 255],
  green: [0, 128, 0],
  orange: [255, 165, 0],
  gold: [255, 215, 0],
  yellow: [255, 255, 0],
  teal: [0, 128, 128],
  royalblue: [65, 105, 225],
  coral: [255, 127, 80],
  tomato: [255, 99, 71],
  seagreen: [46, 139, 87]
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

// Anti-Slop Patterns
const CHROMATIC_VAR_REGEX = /var\(\s*--(?:accent|brand|primary|success|danger|warning|info|error|blue|green|red|orange|purple|indigo|violet|teal|yellow|pink|cyan|emerald|amber|rose|map-pin)[a-z0-9-]*\s*(?:,[^)]+)?\)/i;
const NORMAL_STATUS_BADGE_REGEX = /^(on\s*time|delivered|active|ok|normal|healthy|completed|done|synced|online|paid|approved|activo|activa|entregado|entregada|a\s*tiempo|al\s*d[ií]a|completado|completada|listo|en\s*l[ií]nea|correcto)$/i;
const GENERIC_ROW_ACTION_REGEX = /^(view|ver|details|detalles|open|abrir|more|ver\s+m[aá]s|view\s+details|ver\s+detalles)$/i;
const PLAIN_UI_COPY_PATTERNS = [
  { regex: /\bwelcome back\b/i, label: 'Welcome back' },
  { regex: /\bbienvenido(?:a)? de vuelta\b/i, label: 'Bienvenido de vuelta' },
  { regex: /\bhere(?:'|’)?s what(?:'|’)?s happening\b/i, label: "Here's what's happening" },
  { regex: /\bhere is what is happening\b/i, label: 'Here is what is happening' },
  { regex: /\blet(?:'|’)?s go!/i, label: "Let's go!" },
  { regex: /\broom to breathe\b/i, label: 'Room to breathe' },
  { regex: /\bgoodbye,\s*clutter!?/i, label: 'Goodbye, clutter' },
  { regex: /\byour files,\s*finally free\b/i, label: 'Your files, finally free' },
  { regex: /\bsoluci[oó]n integral\b/i, label: 'solución integral' },
  { regex: /\brevoluciona tu flujo\b/i, label: 'revoluciona tu flujo' },
  { regex: /\blleva tu negocio al siguiente nivel\b/i, label: 'lleva tu negocio al siguiente nivel' },
  { regex: /\bseamless\s+(?:experience|workflow|integration)\b/i, label: 'seamless experience/workflow' }
];

// Industrial Ice-Glass & Liquid Lens Motion (v1.1.0)
const BLUR_BUDGET_LIMIT = 10;
const MORPH_COMPONENT_SELECTOR_REGEX = /\.(?:[^,{]*?(?:morph|menu|popover|pill|lens|drawer|toast|dropdown)[^,{]*)/i;
const LAYOUT_MORPH_PROP_REGEX = /(?<![a-z0-9-])(min-width|min-height|max-width|max-height|width|height)(?![a-z0-9-])/gi;

const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

function getComputedStyleSafe(el) {
  try {
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      if (typeof window.Element === 'undefined' || el instanceof window.Element) {
        return window.getComputedStyle(el) || {};
      }
    }
  } catch {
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
  if (typeof token === 'number') return Number.isFinite(token) ? token : null;
  if (typeof token !== 'string') return null;
  const match = token.trim().match(/^(-?\d*\.?\d+)(px|rem|em)?$/i);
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

export function isColoredLeftBorder(borderLeftValue, explicitWidth = '', explicitColor = '') {
  const combined = (borderLeftValue || '').trim();
  const widthSource = explicitWidth || combined;
  const colorSource = explicitColor || combined;

  if (!widthSource || !colorSource) return false;
  if (/\b(?:none|hidden)\b/i.test(combined)) return false;

  // Parse border width in px (flag >= 3px; ignore 1px/2px neutral hairline or timeline rails)
  const widthMatch = widthSource.match(/(\d*\.?\d+)(px|rem|em)\b/i);
  if (!widthMatch) return false;
  const widthPx = parseLengthPx(`${widthMatch[1]}${widthMatch[2]}`);
  if (widthPx === null || widthPx < 3) return false;

  // Check chromatic CSS custom property first (e.g. var(--accent), var(--success-solid))
  if (CHROMATIC_VAR_REGEX.test(colorSource)) {
    return true;
  }

  // Extract functional, hex, or named color token
  let colorToken = null;
  const funcMatch = colorSource.match(/(?:rgba?|hsla?)\([^)]*\)/i);
  if (funcMatch) {
    colorToken = funcMatch[0];
  } else {
    const hexMatch = colorSource.match(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/i);
    if (hexMatch) {
      colorToken = hexMatch[0];
    } else {
      const words = colorSource.toLowerCase().split(/\s+/);
      for (const w of words) {
        if (NAMED_CHROMATIC_COLORS[w]) {
          colorToken = w;
          break;
        }
      }
    }
  }

  const rgba = parseColorToRgba(colorToken);
  return isSaturatedChromaticColor(rgba);
}

/**
 * Pure concentric radii evaluator (Loupe v1.1.0 — audit-concentric)
 * Enforces R_inner <= Math.max(4, R_outer - padding) + tolerance (default 2px)
 * for rounded pairs (R >= 8px) with uniform padding > 0, excluding pills (>= 999px)
 * and circular shapes (radius >= min(width, height) / 2).
 */
export function checkConcentricPair({
  outerRadius,
  padding,
  innerRadius,
  outerWidth = null,
  outerHeight = null,
  innerWidth = null,
  innerHeight = null,
  tolerance = 2
} = {}) {
  const parseRadiusVal = (val) => {
    if (typeof val === 'number') return { px: val, isCircular: val >= 999 };
    if (typeof val !== 'string') return { px: null, isCircular: false };
    const firstToken = val.trim().split('/')[0].trim().split(/\s+/)[0] || '';
    if (firstToken.endsWith('%')) {
      const pct = parseFloat(firstToken);
      return { px: null, isCircular: Number.isFinite(pct) && pct >= 50 };
    }
    const px = parseLengthPx(firstToken);
    return { px, isCircular: px !== null && px >= 999 };
  };

  const outerParsed = parseRadiusVal(outerRadius);
  const innerParsed = parseRadiusVal(innerRadius);
  const pad = parseLengthPx(padding);

  if (
    outerParsed.isCircular ||
    innerParsed.isCircular ||
    outerParsed.px === null ||
    innerParsed.px === null ||
    pad === null
  ) {
    return { skipped: true, passed: true, reason: 'non-applicable' };
  }

  const outerR = outerParsed.px;
  const innerR = innerParsed.px;

  if (outerR < 8 || innerR < 8 || pad <= 0) {
    return { skipped: true, passed: true, reason: 'below-threshold' };
  }

  if (
    Number.isFinite(outerWidth) &&
    Number.isFinite(outerHeight) &&
    outerWidth > 0 &&
    outerHeight > 0 &&
    outerR >= Math.min(outerWidth, outerHeight) / 2 - 0.5
  ) {
    return { skipped: true, passed: true, reason: 'circular-outer' };
  }

  if (
    Number.isFinite(innerWidth) &&
    Number.isFinite(innerHeight) &&
    innerWidth > 0 &&
    innerHeight > 0 &&
    innerR >= Math.min(innerWidth, innerHeight) / 2 - 0.5
  ) {
    return { skipped: true, passed: true, reason: 'circular-inner' };
  }

  const expectedRadius = Math.max(4, outerR - pad);
  const allowedMax = expectedRadius + tolerance;
  const passed = innerR <= allowedMax;

  return {
    skipped: false,
    passed,
    outerRadius: Number(outerR.toFixed(2)),
    padding: Number(pad.toFixed(2)),
    innerRadius: Number(innerR.toFixed(2)),
    expectedRadius: Number(expectedRadius.toFixed(2)),
    allowedMax: Number(allowedMax.toFixed(2)),
    delta: Number((innerR - expectedRadius).toFixed(2))
  };
}

function extractUniformPaddingPx(el, computed) {
  const getSide = (prop) => {
    const raw = (computed && computed[prop]) || (el && el.style && el.style[prop]) || '';
    return parseLengthPx(raw);
  };

  const pt = getSide('paddingTop');
  const pr = getSide('paddingRight');
  const pb = getSide('paddingBottom');
  const pl = getSide('paddingLeft');

  if ([pt, pr, pb, pl].every((v) => v !== null)) {
    const min = Math.min(pt, pr, pb, pl);
    const max = Math.max(pt, pr, pb, pl);
    if (min > 0 && max - min <= 2) {
      return Number(((pt + pr + pb + pl) / 4).toFixed(2));
    }
    return null;
  }

  const shorthand =
    (computed && computed.padding) ||
    (el && el.style && el.style.padding) ||
    (el && el.dataset && el.dataset.padding) ||
    '';

  if (!shorthand || typeof shorthand !== 'string') return null;
  const parts = shorthand.trim().split(/\s+/).map(parseLengthPx);
  if (parts.length === 0 || parts.some((v) => v === null)) return null;

  const min = Math.min(...parts);
  const max = Math.max(...parts);
  if (min > 0 && max - min <= 2) {
    return Number((parts.reduce((a, b) => a + b, 0) / parts.length).toFixed(2));
  }
  return null;
}

function extractElementRadiusRaw(el, computed) {
  return (
    (computed && (computed.borderTopLeftRadius || computed.borderRadius)) ||
    (el && el.style && (el.style.borderTopLeftRadius || el.style.borderRadius)) ||
    (el && el.dataset && el.dataset.borderRadius) ||
    ''
  );
}

function extractElementBox(el) {
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect();
    if (rect && Number.isFinite(rect.width) && Number.isFinite(rect.height)) {
      return { width: rect.width, height: rect.height };
    }
  }
  if (el && el.dataset) {
    const w = parseFloat(el.dataset.width);
    const h = parseFloat(el.dataset.height);
    if (Number.isFinite(w) && Number.isFinite(h)) {
      return { width: w, height: h };
    }
  }
  return { width: null, height: null };
}

/**
 * Live DOM Concentric Radii Auditor (Loupe v1.1.0 — audit-concentric)
 */
export function auditConcentricRadii(root = document) {
  const issues = [];
  if (!root || typeof root.querySelectorAll !== 'function') return issues;

  const nodes = Array.from(root.querySelectorAll('*'));
  nodes.forEach((el) => {
    if (!el || isIgnoredNode(el)) return;
    const parent = el.parentElement;
    if (!parent || isIgnoredNode(parent)) return;

    const childStyle = getComputedStyleSafe(el);
    const parentStyle = getComputedStyleSafe(parent);

    if (
      childStyle.display === 'none' ||
      childStyle.visibility === 'hidden' ||
      parentStyle.display === 'none' ||
      parentStyle.visibility === 'hidden'
    ) {
      return;
    }

    const childBox = extractElementBox(el);
    const parentBox = extractElementBox(parent);
    if (
      (childBox.width !== null && childBox.height !== null && (childBox.width <= 0 || childBox.height <= 0)) ||
      (parentBox.width !== null && parentBox.height !== null && (parentBox.width <= 0 || parentBox.height <= 0))
    ) {
      return;
    }

    const padding = extractUniformPaddingPx(parent, parentStyle);
    if (padding === null || padding <= 0) return;

    const outerRadius = extractElementRadiusRaw(parent, parentStyle);
    const innerRadius = extractElementRadiusRaw(el, childStyle);

    const check = checkConcentricPair({
      outerRadius,
      padding,
      innerRadius,
      outerWidth: parentBox.width,
      outerHeight: parentBox.height,
      innerWidth: childBox.width,
      innerHeight: childBox.height
    });

    if (!check.skipped && !check.passed) {
      issues.push({
        rule: 'audit-concentric',
        severity: 'HIGH',
        dimension: 'Loupe Optical Craft / Radios Concéntricos',
        element: (el.tagName || 'DIV').toUpperCase(),
        snippet: `R_inner ${check.innerRadius}px vs. esperado <= ${check.expectedRadius}px (R_outer ${check.outerRadius}px - pad ${check.padding}px)`,
        reason: `Violación audit-concentric: R_inner actual (${check.innerRadius}px) excede el esperado <= ${check.expectedRadius}px (±2px) para R_outer ${check.outerRadius}px y padding ${check.padding}px.`
      });
    }
  });

  return issues;
}

function isBlockquoteSelector(selector = '') {
  return /(^|[\s,>+~])blockquote\b/i.test(selector);
}

function hasReservedMediaGeometry(attrs = {}) {
  const width = (attrs.width || '').trim();
  const height = (attrs.height || '').trim();
  if (width && height) return true;

  const style = (attrs.style || '').toLowerCase();
  if (/aspect-ratio\s*:\s*[^;]+/.test(style)) return true;
  if (/(?:^|;|\s)width\s*:\s*[^;]+/.test(style) && /(?:^|;|\s)height\s*:\s*[^;]+/.test(style)) return true;

  return false;
}

function normalizeActionLabel(text = '') {
  return text.replace(/[→›>»↗]+/g, '').replace(/\s+/g, ' ').trim();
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

function stripCssSingleLineIgnores(cssText) {
  const lines = cssText.split('\n');
  let skipNextNonEmpty = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (skipNextNonEmpty && line.trim() !== '') {
      lines[i] = maskPreservingNewlines(line);
      skipNextNonEmpty = false;
      continue;
    }
    if (/\/\*\s*loupe-ignore\s*\*\//i.test(line)) {
      const before = line.replace(/\/\*\s*loupe-ignore\s*\*\/[\s\S]*$/i, '').trim();
      lines[i] = maskPreservingNewlines(line);
      if (!before) {
        skipNextNonEmpty = true;
      }
    }
  }
  return lines.join('\n');
}

function findBalancedElementEnd(html, openTagStart, tagName, openTagEnd) {
  const lowerTag = tagName.toLowerCase();
  if (VOID_HTML_TAGS.has(lowerTag)) return openTagEnd;
  const openTagText = html.slice(openTagStart, openTagEnd);
  if (/\/\s*>$/.test(openTagText)) return openTagEnd;

  const tagRegex = new RegExp(`<(\\/?)${lowerTag}\\b[^>]*>`, 'gi');
  tagRegex.lastIndex = openTagEnd;
  let depth = 1;
  let m;
  while ((m = tagRegex.exec(html)) !== null) {
    const isClose = m[1] === '/';
    const isSelf = !isClose && /\/\s*>$/.test(m[0]);
    if (isClose) {
      depth--;
      if (depth === 0) {
        return m.index + m[0].length;
      }
    } else if (!isSelf) {
      depth++;
    }
  }
  return html.length;
}

function stripHtmlSingleIgnores(htmlText) {
  let result = htmlText;
  const markerRegex = /<!--\s*loupe-ignore\s*-->/gi;
  const ranges = [];
  let match;

  while ((match = markerRegex.exec(result)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const lineStart = result.lastIndexOf('\n', start - 1) + 1;
    const beforeOnLine = result.slice(lineStart, start).trim();

    if (beforeOnLine.length > 0) {
      // Inline trailing comment: mask the whole line
      const lineEndIdx = result.indexOf('\n', end);
      ranges.push([lineStart, lineEndIdx === -1 ? result.length : lineEndIdx]);
      continue;
    }

    // Leading comment: mask comment + immediately following element (or next non-empty line)
    let cursor = end;
    while (cursor < result.length && /\s/.test(result[cursor])) cursor++;

    if (result[cursor] === '<' && result[cursor + 1] !== '/' && result[cursor + 1] !== '!') {
      const openMatch = result.slice(cursor).match(/^<([a-z][a-z0-9-]*)\b[^>]*>/i);
      if (openMatch) {
        const tagEnd = cursor + openMatch[0].length;
        const elemEnd = findBalancedElementEnd(result, cursor, openMatch[1], tagEnd);
        ranges.push([start, elemEnd]);
        continue;
      }
    }

    const nextLineEnd = result.indexOf('\n', cursor);
    ranges.push([start, nextLineEnd === -1 ? result.length : nextLineEnd]);
  }

  for (let i = ranges.length - 1; i >= 0; i--) {
    const [s, e] = ranges[i];
    result = result.slice(0, s) + maskPreservingNewlines(result.slice(s, e)) + result.slice(e);
  }
  return result;
}

function stripDataLoupeIgnoreElements(htmlText) {
  let result = htmlText;
  const ignoredTagRegex = /<([a-z][a-z0-9-]*)\b([^>]*\bdata-loupe-ignore\s*=\s*(?:"true"|'true'|true)[^>]*)>/gi;
  const ranges = [];
  let match;

  while ((match = ignoredTagRegex.exec(result)) !== null) {
    const start = match.index;
    const tagEnd = start + match[0].length;
    const elemEnd = findBalancedElementEnd(result, start, match[1], tagEnd);
    ranges.push([start, elemEnd]);
    ignoredTagRegex.lastIndex = elemEnd;
  }

  for (let i = ranges.length - 1; i >= 0; i--) {
    const [s, e] = ranges[i];
    result = result.slice(0, s) + maskPreservingNewlines(result.slice(s, e)) + result.slice(e);
  }
  return result;
}

const LABELABLE_TAGS = new Set(['button', 'input', 'meter', 'output', 'progress', 'select', 'textarea']);

function isLabelableElement(tagName = '', inputType = '') {
  const tag = String(tagName || '').toLowerCase();
  if (!tag) return false;
  if (tag.includes('-')) return true;
  if (!LABELABLE_TAGS.has(tag)) return false;
  if (tag === 'input' && String(inputType || '').toLowerCase() === 'hidden') return false;
  return true;
}

function isPrimaryNavCandidate({ className = '', id = '', ariaLabel = '', insideHeader = false } = {}) {
  if (insideHeader) return true;
  const idClass = `${className} ${id}`;
  const isAuxiliaryNav =
    /\b(breadcrumb|pagination|jump-bar|toc|table-of-contents|dock|footer-nav)\b/i.test(idClass) ||
    /\b(breadcrumb|miga|paginaci[oó]n|pagination|experimentos|tabla de contenidos|table of contents|in-page|saltar a)\b/i.test(ariaLabel);
  if (isAuxiliaryNav) return false;
  const isPrimaryClassOrId =
    /\b(site-nav|main-nav|primary-nav|mobile-nav|header-nav|top-nav|drawer-nav|desktop-nav)\b/i.test(idClass);
  const hasPrimaryAriaLabel = /(navegaci[oó]n|navigation|men[uú]|\bmenu\b)/i.test(ariaLabel);
  return isPrimaryClassOrId || hasPrimaryAriaLabel;
}

function findInlineLiteralColor(styleStr = '') {
  if (!styleStr || typeof styleStr !== 'string') return null;
  // Strip url(...) so SVG fragment refs like url(#abc123) never false-trigger
  const withoutUrls = styleStr.replace(/url\s*\([^)]*\)/gi, '');
  const match = withoutUrls.match(/(?:#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b|\brgba?\s*\([^)]+\))/i);
  return match ? match[0] : null;
}

function hasPrecedingLoupeIgnoreComment(el) {
  let prev = el && el.previousSibling;
  while (prev) {
    if (prev.nodeType === 3 && (!prev.nodeValue || !prev.nodeValue.trim())) {
      prev = prev.previousSibling;
      continue;
    }
    if (prev.nodeType === 8 && typeof prev.nodeValue === 'string' && prev.nodeValue.trim().toLowerCase() === 'loupe-ignore') {
      return true;
    }
    break;
  }
  return false;
}

function isIgnoredNode(el) {
  if (!el) return false;
  if (el.dataset && el.dataset.loupeIgnore === 'true') return true;
  if (typeof el.getAttribute === 'function' && el.getAttribute('data-loupe-ignore') === 'true') return true;
  if (typeof el.closest === 'function' && el.closest('[data-loupe-ignore="true"]')) return true;
  if (hasPrecedingLoupeIgnoreComment(el)) return true;
  let parent = el.parentElement || el.parentNode;
  while (parent) {
    if (parent.dataset && parent.dataset.loupeIgnore === 'true') return true;
    if (typeof parent.getAttribute === 'function' && parent.getAttribute('data-loupe-ignore') === 'true') return true;
    if (hasPrecedingLoupeIgnoreComment(parent)) return true;
    parent = parent.parentElement || parent.parentNode;
  }
  return false;
}

function isInsideHeaderNode(el) {
  if (!el) return false;
  if (typeof el.closest === 'function') {
    return Boolean(el.closest('header'));
  }
  let parent = el.parentElement || el.parentNode;
  while (parent) {
    if ((parent.tagName || '').toUpperCase() === 'HEADER') return true;
    parent = parent.parentElement || parent.parentNode;
  }
  return false;
}

function extractAuditableText(root) {
  const container = root && root.body ? root.body : root;
  if (!container || isIgnoredNode(container)) return '';

  if (typeof container.cloneNode === 'function') {
    try {
      const clone = container.cloneNode(true);
      if (clone && typeof clone.querySelectorAll === 'function') {
        const removable = clone.querySelectorAll('[data-loupe-ignore="true"], script, style, template, noscript, code, pre');
        removable.forEach((node) => {
          if (typeof node.remove === 'function') {
            node.remove();
          } else if (node.parentNode && typeof node.parentNode.removeChild === 'function') {
            node.parentNode.removeChild(node);
          }
        });
      }
      return (clone && (clone.textContent || clone.innerText)) || '';
    } catch {
      // Fallback for custom mock nodes
    }
  }

  return container.innerText || container.textContent || '';
}

function summarizeAudit(issues, extra = {}) {
  return {
    passed: issues.length === 0,
    totalIssues: issues.length,
    criticalCount: issues.filter((i) => i.severity === 'CRITICAL_REJECT').length,
    highCount: issues.filter((i) => i.severity === 'HIGH').length,
    mediumCount: issues.filter((i) => i.severity === 'MEDIUM').length,
    issues,
    ...extra
  };
}

function isHiddenOrInertNode(el, computed = {}) {
  if (!el) return true;
  if (computed.display === 'none' || computed.visibility === 'hidden') return true;
  if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden')) return true;
  if (el.hidden === true || el.inert === true) return true;
  if (typeof el.getAttribute === 'function') {
    if (el.getAttribute('hidden') !== null || el.getAttribute('inert') !== null) return true;
    if (el.getAttribute('aria-hidden') === 'true') return true;
  }
  if (typeof el.closest === 'function') {
    if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return true;
  }
  let parent = el.parentElement || el.parentNode;
  while (parent) {
    if (parent.hidden === true || parent.inert === true) return true;
    if (typeof parent.getAttribute === 'function') {
      if (parent.getAttribute('hidden') !== null || parent.getAttribute('inert') !== null) return true;
      if (parent.getAttribute('aria-hidden') === 'true') return true;
    }
    parent = parent.parentElement || parent.parentNode;
  }
  const box = extractElementBox(el);
  if (box.width !== null && box.height !== null && (box.width <= 0 || box.height <= 0)) {
    return true;
  }
  return false;
}

/**
 * 1. Browser / Mock DOM Auditor (Loupe v1.1.0)
 */
export function runLoupeDomAudit(root = document) {
  const issues = [];

  // 1. Auditoría de Encabezados (H1-H6)
  const headings = Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  let lastLevel = 0;

  headings.forEach((el) => {
    if (isIgnoredNode(el)) return;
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
    if (isIgnoredNode(badge)) return;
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
    if (isIgnoredNode(link)) return;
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
    if (isIgnoredNode(meta)) return;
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

  // 5. Detección de Residuos de Plantilla en Texto (excluyendo subárboles [data-loupe-ignore="true"])
  const bodyText = extractAuditableText(root);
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
    if (isIgnoredNode(nested)) return;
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
    if (isIgnoredNode(el)) return;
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
    if (isIgnoredNode(link)) return;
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
    if (isIgnoredNode(field)) return;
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

  // 10. Anti-Slop: no-colored-left-border (excluye <blockquote> y rieles neutros < 3px)
  const borderCandidates = root.querySelectorAll(
    '.card, .bento-card, .list-item, .row, li, article, [style*="border-left"], [data-colored-left-border]'
  );
  borderCandidates.forEach((el) => {
    if (isIgnoredNode(el)) return;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'BLOCKQUOTE') return;
    const computed = getComputedStyleSafe(el);
    const inlineBorderLeft = (el.style && el.style.borderLeft) || '';
    const inlineWidth = (el.style && el.style.borderLeftWidth) || '';
    const inlineColor = (el.style && el.style.borderLeftColor) || '';
    const compWidth = computed.borderLeftWidth || '';
    const compColor = computed.borderLeftColor || '';
    if (
      isColoredLeftBorder(inlineBorderLeft, inlineWidth || compWidth, inlineColor || compColor)
    ) {
      issues.push({
        rule: 'no-colored-left-border',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Visual',
        element: tag || 'DIV',
        snippet: (inlineBorderLeft || `${inlineWidth || compWidth} ${inlineColor || compColor}`).slice(0, 70),
        reason: 'Prohibición Anti-Slop (no-colored-left-border): borde lateral cromático >= 3px decorativo en tarjeta o fila. Usa espaciado o divisor hairline neutro.'
      });
    }
  });

  // 11. Anti-Slop: no-layout-shift-media (CLS = 0 en <img>, <video>, <iframe>)
  root.querySelectorAll('img, video, iframe').forEach((media) => {
    if (isIgnoredNode(media)) return;
    const getAttr = (k) => (media.getAttribute ? media.getAttribute(k) || '' : media[k] || '');
    const computed = getComputedStyleSafe(media);
    const hasComputedAspect = computed.aspectRatio && computed.aspectRatio !== 'auto';
    if (
      !hasComputedAspect &&
      !hasReservedMediaGeometry({
        width: getAttr('width'),
        height: getAttr('height'),
        style: getAttr('style')
      })
    ) {
      issues.push({
        rule: 'no-layout-shift-media',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Estabilidad (CLS = 0)',
        element: (media.tagName || 'IMG').toUpperCase(),
        snippet: (getAttr('src') || getAttr('alt') || media.tagName || 'media').slice(0, 70),
        reason: 'Riesgo de Layout Shift (CLS): medio sin width+height ni aspect-ratio explícito desde el primer render.'
      });
    }
  });

  // 12. Anti-Slop: no-nested-modals (CRITICAL_REJECT)
  const nestedModals = root.querySelectorAll(
    'dialog dialog, dialog [role="dialog"], dialog [role="alertdialog"], dialog [aria-modal="true"], [role="dialog"] dialog, [role="dialog"] [role="dialog"], [aria-modal="true"] [aria-modal="true"], dialog [data-open-modal], [role="dialog"] [data-open-modal], [aria-modal="true"] [data-open-modal]'
  );
  nestedModals.forEach((node) => {
    if (isIgnoredNode(node)) return;
    issues.push({
      rule: 'no-nested-modals',
      severity: 'CRITICAL_REJECT',
      dimension: 'Loupe Anti-Slop / Interacción',
      element: (node.tagName || 'DIALOG').toUpperCase(),
      snippet: (node.textContent || 'modal anidado').trim().slice(0, 60),
      reason: 'Prohibición Anti-Slop (no-nested-modals): modal o disparador de modal anidado dentro de otro modal. Resuelve el flujo inline.'
    });
  });

  // 13. Anti-Slop: badge-exception-only (solo badges en excepciones, no estados normales)
  root.querySelectorAll('li, tr, .list-row, .list-item').forEach((row) => {
    if (isIgnoredNode(row) || typeof row.querySelectorAll !== 'function') return;
    const badges = row.querySelectorAll('.badge, .status-badge, .status-pill, .pill, [class*="badge-status"]');
    badges.forEach((b) => {
      if (isIgnoredNode(b)) return;
      const text = (b.textContent || '').trim();
      if (NORMAL_STATUS_BADGE_REGEX.test(text)) {
        issues.push({
          rule: 'badge-exception-only',
          severity: 'HIGH',
          dimension: 'Loupe Anti-Slop / Copy y Densidad',
          element: (b.tagName || 'SPAN').toUpperCase(),
          snippet: text,
          reason: `Badge de estado normal ("${text}") en fila de lista/tabla. Los badges se reservan estrictamente para excepciones o alertas.`
        });
      }
    });
  });

  // 14. Anti-Slop: full-row-clickable (prohibido reemplazar fila clickeable por enlace chico "Ver"/"View")
  root.querySelectorAll('li, tr, .list-row, .list-item').forEach((row) => {
    if (isIgnoredNode(row) || typeof row.querySelectorAll !== 'function') return;
    const rowRole = row.getAttribute ? (row.getAttribute('role') || '') : '';
    const rowClickable = Boolean(
      rowRole === 'link' ||
      rowRole === 'button' ||
      (row.getAttribute && (row.getAttribute('onclick') || row.getAttribute('data-row-href')))
    );
    if (rowClickable) return;

    const interactives = Array.from(row.querySelectorAll('a, button'));
    if (interactives.length === 1) {
      const label = normalizeActionLabel(interactives[0].textContent || '');
      if (GENERIC_ROW_ACTION_REGEX.test(label)) {
        issues.push({
          rule: 'full-row-clickable',
          severity: 'HIGH',
          dimension: 'Loupe Anti-Slop / Interacción',
          element: (interactives[0].tagName || 'A').toUpperCase(),
          snippet: label,
          reason: `Fila navegable reducida a enlace/botón genérico "${label}". Haz clickeable toda la fila con chevron discreto.`
        });
      }
    }
  });

  // 15. Anti-Slop: plain-ui-copy (saludos de relleno y copy publicitario en UI)
  if (bodyText) {
    PLAIN_UI_COPY_PATTERNS.forEach(({ regex, label }) => {
      if (regex.test(bodyText)) {
        issues.push({
          rule: 'plain-ui-copy',
          severity: 'HIGH',
          dimension: 'Loupe Anti-Slop / Copy y Densidad',
          element: 'BODY',
          snippet: label,
          reason: `Copy de relleno o publicitario detectado ("${label}"). Usa texto llano, literal y funcional.`
        });
      }
    });
  }

  // 16. Single-DOM Navigation: single-dom-nav (CRITICAL_REJECT — un único <nav> primario en el DOM)
  const navNodes = Array.from(root.querySelectorAll('nav')).filter((nav) => !isIgnoredNode(nav));
  const primaryNavs = navNodes.filter((nav) => {
    const getAttr = (k) => (nav.getAttribute ? nav.getAttribute(k) || '' : nav[k] || '');
    return isPrimaryNavCandidate({
      className: getAttr('class') || nav.className || '',
      id: getAttr('id') || nav.id || '',
      ariaLabel: getAttr('aria-label'),
      insideHeader: isInsideHeaderNode(nav)
    });
  });
  if (primaryNavs.length > 1) {
    primaryNavs.slice(1).forEach((dupNav) => {
      const getAttr = (k) => (dupNav.getAttribute ? dupNav.getAttribute(k) || '' : dupNav[k] || '');
      const desc = getAttr('aria-label') || getAttr('class') || dupNav.className || 'nav duplicado';
      issues.push({
        rule: 'single-dom-nav',
        severity: 'CRITICAL_REJECT',
        dimension: 'Loupe Anti-Slop / Arquitectura DOM',
        element: 'NAV',
        snippet: String(desc).slice(0, 80),
        reason: `Prohibición single-dom-nav: se detectaron ${primaryNavs.length} menús <nav> primarios en el DOM. Usa un único <nav> responsivo en lugar de duplicar desktop + mobile.`
      });
    });
  }

  // 17. Tokens & Inline CSS: no-inline-literal-color (HIGH — cero #hex / rgb() / rgba() en style inline)
  root.querySelectorAll('[style]').forEach((el) => {
    if (isIgnoredNode(el)) return;
    const styleAttr = typeof el.getAttribute === 'function' ? (el.getAttribute('style') || '') : '';
    const literalColor = findInlineLiteralColor(styleAttr);
    if (literalColor) {
      issues.push({
        rule: 'no-inline-literal-color',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Tokens & Inline CSS',
        element: (el.tagName || 'DIV').toUpperCase(),
        snippet: literalColor,
        reason: `Color literal "${literalColor}" detectado en atributo style inline. Mueve el estilo a la hoja CSS usando tokens semánticos var(--*).`
      });
    }
  });

  // 18. Accesibilidad Semántica: valid-label-for (HIGH — <label for="id"> debe apuntar a un control etiquetable)
  root.querySelectorAll('label[for]').forEach((label) => {
    if (isIgnoredNode(label)) return;
    const forId = (label.getAttribute ? label.getAttribute('for') || '' : label.htmlFor || '').trim();
    if (!forId) return;
    let target = null;
    if (typeof root.getElementById === 'function') {
      target = root.getElementById(forId);
    } else if (typeof root.querySelectorAll === 'function') {
      target = Array.from(root.querySelectorAll('[id]')).find((n) => {
        const idVal = n.getAttribute ? n.getAttribute('id') : n.id;
        return idVal === forId;
      }) || null;
    }
    if (target) {
      const targetTag = (target.tagName || '').toLowerCase();
      const targetType = target.getAttribute ? (target.getAttribute('type') || '') : (target.type || '');
      if (!isLabelableElement(targetTag, targetType)) {
        issues.push({
          rule: 'valid-label-for',
          severity: 'HIGH',
          dimension: 'Accesibilidad / Semántica HTML',
          element: 'LABEL',
          snippet: `<label for="${forId}"> -> <${targetTag}>`,
          reason: `<label for="${forId}"> apunta a <${targetTag}>, que no es un elemento etiquetable de formulario. Usa <p>/<span> o asocia el label a un control válido.`
        });
      }
    }
  });

  // 19. Loupe v1.1.0 Optical Craft: audit-concentric (HIGH — radios concéntricos reales en DOM)
  issues.push(...auditConcentricRadii(root));

  // 20. Loupe v1.1.0 Industrial Ice-Glass: blur-budget (HIGH — máximo 10 superficies visibles con backdrop-filter: blur)
  let visibleBlurCount = 0;
  if (typeof root.querySelectorAll === 'function') {
    const allDomNodes = Array.from(root.querySelectorAll('*'));
    allDomNodes.forEach((el) => {
      if (!el || isIgnoredNode(el)) return;
      const computed = getComputedStyleSafe(el);
      if (isHiddenOrInertNode(el, computed)) return;
      const bf =
        computed.backdropFilter ||
        computed.webkitBackdropFilter ||
        (el.style && (el.style.backdropFilter || el.style.webkitBackdropFilter)) ||
        (el.dataset && el.dataset.backdropFilter) ||
        '';
      if (typeof bf === 'string' && bf !== 'none' && /\bblur\s*\(/i.test(bf)) {
        visibleBlurCount++;
      }
    });
  }
  if (visibleBlurCount > BLUR_BUDGET_LIMIT) {
    issues.push({
      rule: 'blur-budget',
      severity: 'HIGH',
      dimension: 'Loupe Optical Craft / Rendimiento GPU',
      element: 'DOCUMENT',
      snippet: `${visibleBlurCount} superficies visibles con backdrop-filter: blur(...) (máximo ${BLUR_BUDGET_LIMIT})`,
      reason: `Presupuesto de desenfoque excedido (blur-budget): se detectaron ${visibleBlurCount} superficies visibles simultáneas con backdrop-filter: blur(...) en el DOM (máximo ${BLUR_BUDGET_LIMIT}). Limita el blur en vivo a capas clave para preservar 60fps.`
    });
  }

  return summarizeAudit(issues, { visibleBlurCount });
}

// Exported aliases for ergonomic migration
export const runAntiAIDomAudit = runLoupeDomAudit;
export const runAntiAiAndQualityAudit = runLoupeDomAudit;

/**
 * 2. Static CSS Source Auditor (Loupe v1.1.0)
 * Audits real CSS files for impossible neon glow, heading background-clip: text,
 * 100vh without 100dvh, unguarded :hover outside @media (hover: hover), missing
 * prefers-reduced-motion, no-colored-left-border, blur-budget (> 10 active blur rules),
 * and no-layout-morph-transition (width/height morph transitions).
 * Respects explicit /* loupe-ignore-start * / ... /* loupe-ignore-end * / blocks and /* loupe-ignore * /.
 */
export function auditCssSource(cssText, fileName = 'styles.css', options = {}) {
  const { checkReducedMotion = true } = options;
  const issues = [];

  const withoutBlockIgnores = stripIgnoredBlocks(
    cssText,
    '/* loupe-ignore-start */',
    '/* loupe-ignore-end */'
  );
  const withoutSingleIgnores = stripCssSingleLineIgnores(withoutBlockIgnores);
  // Mask remaining CSS comments while preserving line numbers
  const masked = withoutSingleIgnores.replace(/\/\*[\s\S]*?\*\//g, (m) => maskPreservingNewlines(m));

  const hasReducedMotionGuard = /@media[^{]*prefers-reduced-motion\s*:\s*reduce/i.test(masked);
  let hasAnimationsOrTransitions = false;
  let firstAnimationLine = 1;
  let activeBlurRuleCount = 0;
  let firstBlurLine = null;
  let overflowBlurLine = null;

  // Recursive block parser tracking enclosing @media context
  function walkBlocks(source, startOffset, endOffset, inHoverMedia, inReducedTransparency) {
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
        const isMedia = prelude.toLowerCase().startsWith('@media');
        const nextHoverMedia = inHoverMedia || (isMedia && /hover\s*:\s*hover/i.test(prelude));
        const nextReducedTransparency =
          inReducedTransparency || (isMedia && /prefers-reduced-transparency\s*:\s*reduce/i.test(prelude));
        walkBlocks(source, bodyStart, bodyEnd, nextHoverMedia, nextReducedTransparency);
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

      // F. Anti-Slop: no-colored-left-border (>= 3px chromatic on cards/list rows; blockquote & 1px neutral exempt)
      if (!isBlockquoteSelector(prelude)) {
        const blShorthand = body.match(/\bborder-left\s*:\s*([^;{}]+)/i);
        const blWidth = body.match(/\bborder-left-width\s*:\s*([^;{}]+)/i);
        const blColor = body.match(/\bborder-left-color\s*:\s*([^;{}]+)/i);

        const shorthandVal = blShorthand ? blShorthand[1].replace(/\s*!important\s*$/i, '').trim() : '';
        const widthVal = blWidth ? blWidth[1].replace(/\s*!important\s*$/i, '').trim() : '';
        const colorVal = blColor ? blColor[1].replace(/\s*!important\s*$/i, '').trim() : '';

        if (isColoredLeftBorder(shorthandVal, widthVal, colorVal)) {
          const matchOffset = blShorthand ? blShorthand.index : (blWidth ? blWidth.index : (blColor ? blColor.index : 0));
          issues.push({
            rule: 'no-colored-left-border',
            severity: 'HIGH',
            dimension: 'Loupe Anti-Slop / Visual',
            file: fileName,
            line: lineNumberAt(source, bodyStart + matchOffset),
            element: prelude.slice(0, 60),
            snippet: (shorthandVal || `${widthVal} ${colorVal}`).slice(0, 80),
            reason: 'Prohibición Anti-Slop (no-colored-left-border): borde lateral cromático >= 3px decorativo. Usa espaciado o divisor hairline neutro de 1px.'
          });
        }
      }

      // G. Loupe v1.1.0 Industrial Ice-Glass: blur-budget (count active backdrop-filter: blur blocks, deduping -webkit-)
      if (!inReducedTransparency) {
        let hasActiveBlur = false;
        const decls = body.split(';');
        for (const rawDecl of decls) {
          const colonIdx = rawDecl.indexOf(':');
          if (colonIdx === -1) continue;
          const prop = rawDecl.slice(0, colonIdx).trim().toLowerCase();
          if (prop !== 'backdrop-filter' && prop !== '-webkit-backdrop-filter') continue;
          const val = rawDecl.slice(colonIdx + 1).replace(/\s*!important\s*$/i, '').trim();
          if (/^none$/i.test(val)) {
            hasActiveBlur = false;
          } else if (/\bblur\s*\(/i.test(val) || /var\(\s*--[a-z0-9-]*blur[a-z0-9-]*/i.test(val)) {
            hasActiveBlur = true;
          }
        }
        if (hasActiveBlur) {
          activeBlurRuleCount++;
          if (firstBlurLine === null) firstBlurLine = preludeLine;
          if (activeBlurRuleCount === BLUR_BUDGET_LIMIT + 1) overflowBlurLine = preludeLine;
        }
      }

      // H. Loupe v1.1.0 Liquid Lens Motion: no-layout-morph-transition
      if (MORPH_COMPONENT_SELECTOR_REGEX.test(prelude)) {
        const transitionDeclRegex = /(?:^|[;\s])(?:-webkit-)?(transition(?:-property)?)\s*:\s*([^;{}]+)/gi;
        let trMatch;
        const offendingProps = new Set();
        let firstOffendingOffset = null;
        let firstSnippet = '';

        while ((trMatch = transitionDeclRegex.exec(body)) !== null) {
          const val = trMatch[2].replace(/\s*!important\s*$/i, '').trim();
          if (/^none\b/i.test(val)) continue;
          LAYOUT_MORPH_PROP_REGEX.lastIndex = 0;
          let propMatch;
          while ((propMatch = LAYOUT_MORPH_PROP_REGEX.exec(val)) !== null) {
            offendingProps.add(propMatch[1].toLowerCase());
            if (firstOffendingOffset === null) {
              firstOffendingOffset = trMatch.index;
              firstSnippet = `${trMatch[1]}: ${val}`.slice(0, 90);
            }
          }
        }

        if (offendingProps.size > 0) {
          const propsList = Array.from(offendingProps).join(', ');
          issues.push({
            rule: 'no-layout-morph-transition',
            severity: 'HIGH',
            dimension: 'Loupe Liquid Lens Motion / Compositor GPU',
            file: fileName,
            line: lineNumberAt(source, bodyStart + (firstOffendingOffset || 0)),
            element: prelude.slice(0, 60),
            snippet: firstSnippet,
            reason: `Prohibición Liquid Lens Motion (no-layout-morph-transition): animación de layout (${propsList}) en componente morph/menu/pill/lens. Usa propiedades de compositor GPU (transform y clip-path) para evitar reflows y preservar 60fps.`
          });
        }
      }

      i = j;
    }
  }

  walkBlocks(masked, 0, masked.length, false, false);

  if (activeBlurRuleCount > BLUR_BUDGET_LIMIT) {
    issues.push({
      rule: 'blur-budget',
      severity: 'HIGH',
      dimension: 'Loupe Optical Craft / Rendimiento GPU',
      file: fileName,
      line: overflowBlurLine || firstBlurLine || 1,
      element: fileName,
      snippet: `${activeBlurRuleCount} reglas backdrop-filter: blur(...) activas (máximo ${BLUR_BUDGET_LIMIT})`,
      reason: `Presupuesto de desenfoque excedido (blur-budget): se detectaron ${activeBlurRuleCount} bloques CSS con backdrop-filter: blur(...) activo (máximo ${BLUR_BUDGET_LIMIT} por hoja de estilos). Limita el vidrio esmerilado a superficies clave o usa fondos translúcidos sin blur.`
    });
  }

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
    hasAnimationsOrTransitions,
    activeBlurRuleCount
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
 * 3. Static HTML Source Auditor (Loupe v1.1.0)
 * Audits real HTML files without browser dependencies.
 * Honors <!-- loupe-ignore-start -->...<!-- loupe-ignore-end -->, <!-- loupe-ignore -->,
 * and data-loupe-ignore="true" with 100% parity to live DOM.
 */
export function auditHtmlSource(htmlText, fileName = 'index.html', options = {}) {
  const { checkInlineStyleReducedMotion = false } = options;
  const issues = [];

  const withoutBlockIgnores = stripIgnoredBlocks(
    htmlText,
    '<!-- loupe-ignore-start -->',
    '<!-- loupe-ignore-end -->'
  );
  const withoutSingleIgnores = stripHtmlSingleIgnores(withoutBlockIgnores);
  // Mask remaining HTML comments while preserving line numbers
  const maskedComments = withoutSingleIgnores.replace(/<!--[\s\S]*?-->/g, (m) => maskPreservingNewlines(m));
  // Mask elements carrying data-loupe-ignore="true" (parity with live DOM)
  const withoutAttrIgnores = stripDataLoupeIgnoreElements(maskedComments);

  // Extract linked stylesheets and scripts before masking <script>/<style> bodies
  const linkedStylesheets = [];
  const linkSheetRegex = /<link\b([^>]*)>/gi;
  let lsMatch;
  while ((lsMatch = linkSheetRegex.exec(maskedComments)) !== null) {
    const attrs = parseAttributes(lsMatch[1]);
    if ((attrs.rel || '').toLowerCase().split(/\s+/).includes('stylesheet') && attrs.href) {
      linkedStylesheets.push(attrs.href.split('?')[0].trim());
    }
  }

  const linkedScripts = [];
  const scriptSrcRegex = /<script\b([^>]*)>/gi;
  let scMatch;
  while ((scMatch = scriptSrcRegex.exec(maskedComments)) !== null) {
    const attrs = parseAttributes(scMatch[1]);
    if (attrs.src) {
      linkedScripts.push(attrs.src.split('?')[0].trim());
    }
  }

  // Audit inline <style> blocks
  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let styleMatch;
  while ((styleMatch = styleRegex.exec(withoutAttrIgnores)) !== null) {
    const cssAudit = auditCssSource(styleMatch[1], `${fileName} (<style>)`, {
      checkReducedMotion: checkInlineStyleReducedMotion
    });
    const baseLine = lineNumberAt(withoutAttrIgnores, styleMatch.index) - 1;
    cssAudit.issues.forEach((issue) => {
      issues.push({
        ...issue,
        line: (issue.line || 1) + baseLine
      });
    });
  }

  // Mask <script>, <style>, <code>, <pre>, <template> bodies so code examples don't false-trigger
  const htmlClean = withoutAttrIgnores.replace(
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

  // 8. Anti-Slop: no-colored-left-border en estilos inline (excluye <blockquote>)
  const inlineBorderLeftRegex = /<([a-z0-9]+)\b([^>]*style\s*=\s*(?:"[^"]*border-left[^"]*"|'[^']*border-left[^']*')[^>]*)>/gi;
  let blMatch;
  while ((blMatch = inlineBorderLeftRegex.exec(htmlClean)) !== null) {
    const tag = blMatch[1].toUpperCase();
    if (tag === 'BLOCKQUOTE') continue;
    const attrs = parseAttributes(blMatch[2]);
    const styleStr = attrs.style || '';
    const bl = styleStr.match(/\bborder-left\s*:\s*([^;]+)/i);
    const blW = styleStr.match(/\bborder-left-width\s*:\s*([^;]+)/i);
    const blC = styleStr.match(/\bborder-left-color\s*:\s*([^;]+)/i);
    if (isColoredLeftBorder(bl ? bl[1] : '', blW ? blW[1] : '', blC ? blC[1] : '')) {
      issues.push({
        rule: 'no-colored-left-border',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Visual',
        file: fileName,
        line: lineNumberAt(htmlClean, blMatch.index),
        element: tag,
        snippet: (bl ? bl[1] : `${blW ? blW[1] : ''} ${blC ? blC[1] : ''}`).trim().slice(0, 80),
        reason: 'Prohibición Anti-Slop (no-colored-left-border): borde lateral cromático >= 3px en estilo inline.'
      });
    }
  }

  // 9. Anti-Slop: no-layout-shift-media (CLS = 0 en <img>, <video>, <iframe>)
  const mediaRegex = /<(img|video|iframe)\b([^>]*)>/gi;
  let mediaMatch;
  while ((mediaMatch = mediaRegex.exec(htmlClean)) !== null) {
    const tag = mediaMatch[1].toUpperCase();
    const attrs = parseAttributes(mediaMatch[2]);
    if (!hasReservedMediaGeometry(attrs)) {
      issues.push({
        rule: 'no-layout-shift-media',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Estabilidad (CLS = 0)',
        file: fileName,
        line: lineNumberAt(htmlClean, mediaMatch.index),
        element: tag,
        snippet: mediaMatch[0].slice(0, 90),
        reason: `Riesgo de Layout Shift (CLS): <${mediaMatch[1].toLowerCase()}> sin width+height ni aspect-ratio explícito.`
      });
    }
  }

  // 10. Anti-Slop: no-nested-modals (CRITICAL_REJECT)
  const tagTokenRegex = /<(\/?)([a-z0-9]+)\b([^>]*)>/gi;
  const openModalStack = [];
  let tokMatch;
  while ((tokMatch = tagTokenRegex.exec(htmlClean)) !== null) {
    const isClose = tokMatch[1] === '/';
    const tagLower = tokMatch[2].toLowerCase();
    const attrStr = tokMatch[3] || '';
    const isSelfClosing = VOID_HTML_TAGS.has(tagLower) || /\/\s*$/.test(attrStr);

    if (isClose) {
      for (let idx = openModalStack.length - 1; idx >= 0; idx--) {
        if (openModalStack[idx].tag === tagLower) {
          openModalStack.splice(idx, 1);
          break;
        }
      }
      continue;
    }

    const attrs = parseAttributes(attrStr);
    const role = (attrs.role || '').toLowerCase();
    const isModalEl =
      tagLower === 'dialog' ||
      role === 'dialog' ||
      role === 'alertdialog' ||
      attrs['aria-modal'] === 'true';

    if (isModalEl) {
      if (openModalStack.length > 0) {
        issues.push({
          rule: 'no-nested-modals',
          severity: 'CRITICAL_REJECT',
          dimension: 'Loupe Anti-Slop / Interacción',
          file: fileName,
          line: lineNumberAt(htmlClean, tokMatch.index),
          element: tagLower.toUpperCase(),
          snippet: tokMatch[0].slice(0, 80),
          reason: 'Prohibición Anti-Slop (no-nested-modals): modal anidado dentro de otro modal. Resuelve el flujo inline.'
        });
      }
      if (!isSelfClosing) {
        openModalStack.push({ tag: tagLower });
      }
    } else if (openModalStack.length > 0) {
      const opensAnotherModal = Boolean(
        attrs['data-open-modal'] ||
        attrs['data-modal-target'] ||
        (attrs['data-bs-toggle'] || '').toLowerCase() === 'modal' ||
        /\.showModal\s*\(/i.test(attrs.onclick || '')
      );
      if (opensAnotherModal) {
        issues.push({
          rule: 'no-nested-modals',
          severity: 'CRITICAL_REJECT',
          dimension: 'Loupe Anti-Slop / Interacción',
          file: fileName,
          line: lineNumberAt(htmlClean, tokMatch.index),
          element: tagLower.toUpperCase(),
          snippet: tokMatch[0].slice(0, 80),
          reason: 'Prohibición Anti-Slop (no-nested-modals): disparador de un segundo modal dentro de un modal abierto.'
        });
      }
    }
  }

  // 11 & 12. Anti-Slop: badge-exception-only y full-row-clickable en listas y tablas (seguro con listas anidadas)
  const extractListContainers = (html) => {
    const containers = [];
    const containerStack = [];
    const rowStack = [];
    const tokenRegex = /<(\/?)(ul|ol|tbody|li|tr)\b([^>]*)>/gi;
    let match;

    while ((match = tokenRegex.exec(html)) !== null) {
      const isClose = match[1] === '/';
      const tag = match[2].toLowerCase();
      const attrStr = match[3] || '';
      const tagStart = match.index;
      const tagEnd = tagStart + match[0].length;

      if (tag === 'ul' || tag === 'ol' || tag === 'tbody') {
        if (!isClose) {
          const container = {
            tag,
            attrs: parseAttributes(attrStr),
            startIndex: tagStart,
            endIndex: html.length,
            rows: []
          };
          if (rowStack.length > 0) {
            rowStack[rowStack.length - 1].nestedRanges.push(container);
          }
          containerStack.push(container);
          containers.push(container);
        } else {
          for (let idx = containerStack.length - 1; idx >= 0; idx--) {
            if (containerStack[idx].tag === tag) {
              containerStack[idx].endIndex = tagEnd;
              containerStack.splice(idx, 1);
              break;
            }
          }
        }
      } else {
        if (!isClose) {
          const parentContainer = containerStack.length > 0 ? containerStack[containerStack.length - 1] : null;
          const expectedRowTag = parentContainer ? (parentContainer.tag === 'tbody' ? 'tr' : 'li') : null;
          if (parentContainer && tag === expectedRowTag) {
            const row = {
              tag,
              attrs: parseAttributes(attrStr),
              offset: tagStart,
              contentStart: tagEnd,
              contentEnd: html.length,
              nestedRanges: []
            };
            parentContainer.rows.push(row);
            rowStack.push(row);
          }
        } else {
          for (let idx = rowStack.length - 1; idx >= 0; idx--) {
            if (rowStack[idx].tag === tag) {
              rowStack[idx].contentEnd = tagStart;
              rowStack.splice(idx, 1);
              break;
            }
          }
        }
      }
    }

    for (const container of containers) {
      for (const row of container.rows) {
        let inner = html.slice(row.contentStart, row.contentEnd);
        if (row.nestedRanges.length > 0) {
          let maskedInner = inner;
          for (const nested of row.nestedRanges) {
            const relStart = Math.max(0, nested.startIndex - row.contentStart);
            const relEnd = Math.min(inner.length, nested.endIndex - row.contentStart);
            if (relEnd > relStart) {
              maskedInner =
                maskedInner.slice(0, relStart) +
                maskPreservingNewlines(maskedInner.slice(relStart, relEnd)) +
                maskedInner.slice(relEnd);
            }
          }
          inner = maskedInner;
        }
        row.inner = inner;
      }
    }

    return containers;
  };

  const listContainers = extractListContainers(htmlClean);
  for (const container of listContainers) {
    const containerTag = container.tag;
    const containerAttrs = container.attrs;
    if (containerAttrs['data-audit-readout'] !== undefined || containerAttrs['data-loupe-readout'] !== undefined) continue;

    const rows = container.rows;
    let rowsWithBadge = 0;
    let flaggedNormalStatus = false;

    for (const row of rows) {
      // Check status badges in direct row content
      const rowBadgeRegex = /<(span|div|strong|em)\b([^>]*class\s*=\s*["'][^"']*\b(?:badge|pill|status-badge|status-pill|badge-status)\b[^"']*["'][^>]*)>([\s\S]*?)<\/\1>/gi;
      let rbMatch;
      let rowHasBadge = false;
      while ((rbMatch = rowBadgeRegex.exec(row.inner)) !== null) {
        rowHasBadge = true;
        const badgeText = stripTags(rbMatch[3]);
        if (NORMAL_STATUS_BADGE_REGEX.test(badgeText)) {
          flaggedNormalStatus = true;
          issues.push({
            rule: 'badge-exception-only',
            severity: 'HIGH',
            dimension: 'Loupe Anti-Slop / Copy y Densidad',
            file: fileName,
            line: lineNumberAt(htmlClean, row.contentStart + rbMatch.index),
            element: rbMatch[1].toUpperCase(),
            snippet: badgeText,
            reason: `Badge de estado normal ("${badgeText}") en fila de lista/tabla. Reserva los badges solo para excepciones o alertas.`
          });
        }
      }
      if (rowHasBadge) rowsWithBadge++;

      // Check full-row-clickable: row not clickable itself and single generic short action link/button
      const rowRole = (row.attrs.role || '').toLowerCase();
      const rowIsClickable = Boolean(
        rowRole === 'link' ||
        rowRole === 'button' ||
        row.attrs.onclick ||
        row.attrs['data-row-href']
      );
      if (!rowIsClickable) {
        const interactiveRegex = /<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
        const interactives = [];
        let iaMatch;
        while ((iaMatch = interactiveRegex.exec(row.inner)) !== null) {
          interactives.push({
            tag: iaMatch[1].toUpperCase(),
            label: normalizeActionLabel(stripTags(iaMatch[3])),
            offset: row.contentStart + iaMatch.index
          });
        }
        if (interactives.length === 1 && GENERIC_ROW_ACTION_REGEX.test(interactives[0].label)) {
          issues.push({
            rule: 'full-row-clickable',
            severity: 'HIGH',
            dimension: 'Loupe Anti-Slop / Interacción',
            file: fileName,
            line: lineNumberAt(htmlClean, interactives[0].offset),
            element: interactives[0].tag,
            snippet: interactives[0].label,
            reason: `Fila navegable reducida a enlace/botón genérico "${interactives[0].label}". Haz clickeable toda la fila con chevron discreto.`
          });
        }
      }
    }

    if (!flaggedNormalStatus && rows.length >= 3 && rowsWithBadge / rows.length > 0.5) {
      issues.push({
        rule: 'badge-exception-only',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Copy y Densidad',
        file: fileName,
        line: lineNumberAt(htmlClean, container.startIndex),
        element: containerTag.toUpperCase(),
        snippet: `${rowsWithBadge}/${rows.length} filas con badge`,
        reason: `Exceso de badges en lista/tabla (${rowsWithBadge} de ${rows.length} filas). Los badges deben reservarse solo para excepciones.`
      });
    }
  }

  // 13. Anti-Slop: plain-ui-copy en texto visible del documento
  for (const { regex, label } of PLAIN_UI_COPY_PATTERNS) {
    if (regex.test(visibleText)) {
      issues.push({
        rule: 'plain-ui-copy',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Copy y Densidad',
        file: fileName,
        element: 'BODY',
        snippet: label,
        reason: `Copy de relleno o publicitario detectado ("${label}"). Usa texto llano, literal y funcional.`
      });
    }
  }

  // 14. Single-DOM Navigation: single-dom-nav (CRITICAL_REJECT — un único <nav> primario en el DOM)
  const navHeaderRegex = /<(\/?)(header|nav)\b([^>]*)>/gi;
  let headerDepth = 0;
  const primaryNavs = [];
  let nhMatch;
  while ((nhMatch = navHeaderRegex.exec(htmlClean)) !== null) {
    const isClose = nhMatch[1] === '/';
    const tag = nhMatch[2].toLowerCase();
    if (tag === 'header') {
      headerDepth = isClose ? Math.max(0, headerDepth - 1) : headerDepth + 1;
      continue;
    }
    if (isClose) continue;
    const attrs = parseAttributes(nhMatch[3]);
    if (
      isPrimaryNavCandidate({
        className: attrs.class || '',
        id: attrs.id || '',
        ariaLabel: attrs['aria-label'] || '',
        insideHeader: headerDepth > 0
      })
    ) {
      primaryNavs.push({
        index: nhMatch.index,
        snippet: nhMatch[0].slice(0, 90)
      });
    }
  }
  if (primaryNavs.length > 1) {
    primaryNavs.slice(1).forEach((dupNav) => {
      issues.push({
        rule: 'single-dom-nav',
        severity: 'CRITICAL_REJECT',
        dimension: 'Loupe Anti-Slop / Arquitectura DOM',
        file: fileName,
        line: lineNumberAt(htmlClean, dupNav.index),
        element: 'NAV',
        snippet: dupNav.snippet,
        reason: `Prohibición single-dom-nav: se detectaron ${primaryNavs.length} menús <nav> primarios en el DOM. Usa un único <nav> responsivo en lugar de duplicar desktop + mobile.`
      });
    });
  }

  // 15. Tokens & Inline CSS: no-inline-literal-color (HIGH — cero #hex / rgb() / rgba() en style="...")
  const inlineAnyStyleRegex = /<([a-z][a-z0-9-]*)\b([^>]*\bstyle\s*=\s*(?:"[^"]*"|'[^']*')[^>]*)>/gi;
  let iasMatch;
  while ((iasMatch = inlineAnyStyleRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(iasMatch[2]);
    const literalColor = findInlineLiteralColor(attrs.style || '');
    if (literalColor) {
      issues.push({
        rule: 'no-inline-literal-color',
        severity: 'HIGH',
        dimension: 'Loupe Anti-Slop / Tokens & Inline CSS',
        file: fileName,
        line: lineNumberAt(htmlClean, iasMatch.index),
        element: iasMatch[1].toUpperCase(),
        snippet: literalColor,
        reason: `Color literal "${literalColor}" detectado en atributo style inline. Mueve el estilo a la hoja CSS usando tokens semánticos var(--*).`
      });
    }
  }

  // 16. Accesibilidad Semántica: valid-label-for (HIGH — <label for="id"> debe apuntar a un control etiquetable)
  const htmlForIds = withoutAttrIgnores.replace(
    /<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (m) => maskPreservingNewlines(m)
  );
  const idMap = new Map();
  const idTagRegex = /<([a-z][a-z0-9-]*)\b([^>]*\bid\s*=\s*(?:"[^"]+"|'[^']+'|[^\s"'=<>`]+)[^>]*)>/gi;
  let idMatch;
  while ((idMatch = idTagRegex.exec(htmlForIds)) !== null) {
    const attrs = parseAttributes(idMatch[2]);
    if (attrs.id) {
      idMap.set(attrs.id.trim(), {
        tag: idMatch[1].toLowerCase(),
        type: (attrs.type || '').toLowerCase()
      });
    }
  }

  const labelForRegex = /<label\b([^>]*\bfor\s*=\s*(?:"[^"]+"|'[^']+'|[^\s"'=<>`]+)[^>]*)>/gi;
  let lfMatch;
  while ((lfMatch = labelForRegex.exec(htmlClean)) !== null) {
    const attrs = parseAttributes(lfMatch[1]);
    const forId = (attrs.for || '').trim();
    if (!forId || !idMap.has(forId)) continue;
    const target = idMap.get(forId);
    if (!isLabelableElement(target.tag, target.type)) {
      issues.push({
        rule: 'valid-label-for',
        severity: 'HIGH',
        dimension: 'Accesibilidad / Semántica HTML',
        file: fileName,
        line: lineNumberAt(htmlClean, lfMatch.index),
        element: 'LABEL',
        snippet: `<label for="${forId}"> -> <${target.tag}>`,
        reason: `<label for="${forId}"> apunta a <${target.tag}>, que no es un elemento etiquetable de formulario. Usa <p>/<span> o asocia el label a un control válido.`
      });
    }
  }

  return summarizeAudit(issues, { file: fileName, linkedStylesheets, linkedScripts });
}

/**
 * 4. Cross-Page Visual Drift Detector (Loupe v1.1.0)
 * Verifies all audited HTML pages link the same authoritative token stylesheet (loupe-tokens.css),
 * shared chrome stylesheet/script (loupe-chrome.css / loupe-chrome.js when used in the site),
 * and checks non-token CSS files for hardcoded literal hex colors duplicating token values.
 */
export function auditCrossPageVisualDrift({
  pages = [],
  cssFiles = [],
  tokenSheetName = 'loupe-tokens.css',
  chromeSheetName = 'loupe-chrome.css',
  chromeScriptName = 'loupe-chrome.js',
  requireChrome = false
} = {}) {
  const issues = [];

  // A. Check every page links the authoritative token stylesheet (and shared chrome if active)
  if (pages.length > 1) {
    const anyUsesChromeCss =
      requireChrome || pages.some((p) => (p.linkedStylesheets || []).some((href) => href.endsWith(chromeSheetName)));
    const anyUsesChromeJs =
      requireChrome || pages.some((p) => (p.linkedScripts || []).some((src) => src.endsWith(chromeScriptName)));

    for (const page of pages) {
      const sheets = page.linkedStylesheets || [];
      const scripts = page.linkedScripts || [];

      if (!sheets.some((href) => href.endsWith(tokenSheetName))) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Loupe Optical Craft / Deriva Visual',
          file: page.file,
          element: 'LINK[rel="stylesheet"]',
          snippet: sheets.join(', ') || '(sin hojas de estilo)',
          reason: `Deriva visual entre páginas: ${page.file} no enlaza la hoja de tokens canónica (${tokenSheetName}).`
        });
      }

      if (anyUsesChromeCss && !sheets.some((href) => href.endsWith(chromeSheetName))) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Loupe Optical Craft / Deriva Visual',
          file: page.file,
          element: 'LINK[rel="stylesheet"]',
          snippet: sheets.join(', ') || '(sin hojas de estilo)',
          reason: `Deriva de chrome entre páginas: ${page.file} no enlaza la hoja compartida (${chromeSheetName}).`
        });
      }

      if (anyUsesChromeJs && !scripts.some((src) => src.endsWith(chromeScriptName))) {
        issues.push({
          severity: 'HIGH',
          dimension: 'Loupe Optical Craft / Deriva Visual',
          file: page.file,
          element: 'SCRIPT[src]',
          snippet: scripts.join(', ') || '(sin scripts)',
          reason: `Deriva de chrome entre páginas: ${page.file} no enlaza el módulo compartido (${chromeScriptName}).`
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
      if (!tokenHexToVars.has(norm)) tokenHexToVars.set(norm, new Set());
      tokenHexToVars.get(norm).add(vm[1]);
    }
  }

  // C. Scan non-token CSS files outside :root / [data-theme] and ignore blocks for duplicated token hexes
  if (tokenHexToVars.size > 0) {
    for (const cssFile of cssFiles) {
      if (cssFile.file.endsWith(tokenSheetName)) continue;

      const withoutBlockIgnores = stripIgnoredBlocks(
        cssFile.content,
        '/* loupe-ignore-start */',
        '/* loupe-ignore-end */'
      );
      const withoutSingleIgnores = stripCssSingleLineIgnores(withoutBlockIgnores);
      const masked = withoutSingleIgnores.replace(/\/\*[\s\S]*?\*\//g, (m) => maskPreservingNewlines(m));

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
              dimension: 'Loupe Optical Craft / Deriva Visual',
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
