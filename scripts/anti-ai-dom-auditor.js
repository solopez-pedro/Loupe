/**
 * WebAtelier - Auditor de Calidad y Cumplimiento Anti-AI Design (v2.7.0)
 * Detecta huellas digitales de IA: degradados en titulares, emojis, sopa de divs,
 * insignias artificiales sobre titulares, generadores automáticos, residuos de plantilla,
 * halos neón imposibles sin física de luz direccional y enlaces muertos (Dead UI).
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

function parseColorToRgba(colorStr) {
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

function hasImpossibleNeonGlow(boxShadowValue) {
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

export function runAntiAiAndQualityAudit(root = document) {
  const issues = [];
  const emojiRegex = /[\p{Extended_Pictographic}\u2600-\u26FF\u2700-\u27BF]/u;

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

    if (emojiRegex.test(text)) {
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

  // 2. Detección de Insignias Artificiales de IA sobre H1 ("AI-Powered", "Powered by AI", etc.)
  root.querySelectorAll('.badge, .eyebrow, .kicker, .tag, [class*="badge"], [class*="eyebrow"]').forEach((badge) => {
    const text = badge.textContent ? badge.textContent.trim().toLowerCase() : '';
    if (text.length > 0 && text.length < 45) {
      const aiBadges = ['ai-powered', 'powered by ai', 'ai platform', 'generative ai'];
      if (aiBadges.some((b) => text.includes(b))) {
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
    const href = link.getAttribute('href') || '';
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
    const content = meta.getAttribute('content') || '';
    const aiGenerators = ['framer', 'wix adi', '10web', 'durable'];
    if (aiGenerators.some((g) => content.toLowerCase().includes(g))) {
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
  const templateResidues = [
    'type here...',
    'Welcome, Login to your account',
    'Forget password?',
    'No Result',
    'View All Result'
  ];

  templateResidues.forEach((residue) => {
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

  // 6. Detección de Tarjetas Anidadas Redundantes (Cards inside Cards)
  root.querySelectorAll('.card .card, .bento-item .bento-item, .bento-item .card').forEach((nested) => {
    issues.push({
      severity: 'HIGH',
      dimension: 'Anti-AI Design / Jerarquía UX',
      element: nested.tagName || 'DIV',
      snippet: (nested.textContent || '').trim().slice(0, 50),
      reason: 'Huella de sobre-envoltorio: Tarjetas anidadas detectadas. Cada elemento debe cumplir una función clara sin empaquetados redundantes.'
    });
  });

  // 7. Detección de Halos Neón / Glow Imposible (box-shadow saturado sin desplazamiento direccional)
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

  return {
    passed: !issues.some((i) => i.severity === 'CRITICAL_REJECT'),
    totalIssues: issues.length,
    criticalCount: issues.filter((i) => i.severity === 'CRITICAL_REJECT').length,
    issues
  };
}

