/**
 * WebAtelier v3.1.0 - Shared WCAG 2.2 AA/AAA Alpha-Compositing Contrast Engine
 * Pure ESM (zero Node dependencies): shared by scripts/audit-wcag.js (CLI/CI)
 * and scripts/showcase.js (interactive browser lab).
 */

export function parseCssColor(str) {
  if (!str || typeof str !== 'string') return null;
  const clean = str.trim().toLowerCase();

  // Hex (#rgb, #rgba, #rrggbb, #rrggbbaa)
  const hexMatch = clean.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      const r = parseInt(h[0] + h[0], 16);
      const g = parseInt(h[1] + h[1], 16);
      const b = parseInt(h[2] + h[2], 16);
      const a = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  // rgb() / rgba() (comma and CSS Color 4 space/slash syntax)
  const rgbMatch = clean.match(/^rgba?\(\s*([^)]+)\s*\)$/i);
  if (rgbMatch) {
    const tokens = rgbMatch[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
    if (tokens.length >= 3) {
      const parseChannel = (t) => (t.endsWith('%') ? (parseFloat(t) / 100) * 255 : parseFloat(t));
      const parseAlpha = (t) => (t === undefined ? 1 : t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t));
      const r = parseChannel(tokens[0]);
      const g = parseChannel(tokens[1]);
      const b = parseChannel(tokens[2]);
      const a = parseAlpha(tokens[3]);
      if ([r, g, b, a].every(Number.isFinite)) {
        return { r, g, b, a };
      }
    }
    return null;
  }

  // hsl() / hsla() (comma and CSS Color 4 space/slash syntax)
  const hslMatch = clean.match(/^hsla?\(\s*([^)]+)\s*\)$/i);
  if (hslMatch) {
    const tokens = hslMatch[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
    if (tokens.length >= 3) {
      const h = ((parseFloat(tokens[0]) % 360) + 360) % 360;
      const s = parseFloat(tokens[1]) / 100;
      const l = parseFloat(tokens[2]) / 100;
      const a = tokens[3] !== undefined
        ? (tokens[3].endsWith('%') ? parseFloat(tokens[3]) / 100 : parseFloat(tokens[3]))
        : 1;
      if ([h, s, l, a].every(Number.isFinite)) {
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

  return null;
}

export function extractFirstColorStop(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^(?:linear|radial|conic)-gradient\s*\(/i.test(trimmed)) {
    const colorMatch = trimmed.match(/(?:rgba?|hsla?)\([^)]+\)|#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/i);
    return colorMatch ? colorMatch[0] : null;
  }
  return trimmed;
}

export function compositeOver(fg, bg) {
  const a = fg.a ?? 1;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1
  };
}

export function compositeStack(layers) {
  let acc = null;
  for (const item of layers) {
    if (!item) continue;
    const parsed = typeof item === 'string' ? parseCssColor(extractFirstColorStop(item)) : item;
    if (!parsed) return null;
    acc = acc ? compositeOver(parsed, acc) : parsed;
  }
  return acc;
}

export function relativeLuminance(color) {
  const toLinear = (channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(color.r) + 0.7152 * toLinear(color.g) + 0.0722 * toLinear(color.b);
}

export function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function evaluateContrastPair({ label, fg, bg = null, baseBg = null, bgStack = null, threshold = 4.5 }) {
  const rawFg = typeof fg === 'string' ? parseCssColor(extractFirstColorStop(fg)) : fg;
  let effectiveBg = null;

  if (Array.isArray(bgStack) && bgStack.length > 0) {
    effectiveBg = compositeStack(bgStack);
  } else {
    const rawBg = typeof bg === 'string' ? parseCssColor(extractFirstColorStop(bg)) : bg;
    const rawBase = typeof baseBg === 'string' ? parseCssColor(extractFirstColorStop(baseBg)) : baseBg;
    if (rawBg) {
      effectiveBg = rawBg.a < 1 && rawBase ? compositeOver(rawBg, rawBase) : rawBg;
    }
  }

  if (!rawFg || !effectiveBg) {
    return {
      label,
      ratio: 0,
      threshold,
      level: 'ERROR',
      passed: false,
      error: 'Unable to parse foreground or background color.'
    };
  }

  const effectiveFg = rawFg.a < 1 ? compositeOver(rawFg, effectiveBg) : rawFg;
  const ratio = contrastRatio(effectiveFg, effectiveBg);
  const passed = ratio >= threshold;
  const level = ratio >= 7 ? 'AAA' : passed ? 'AA' : 'FAIL';

  return {
    label,
    ratio: Number(ratio.toFixed(2)),
    threshold,
    level,
    passed
  };
}
