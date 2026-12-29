#!/usr/bin/env node
/**
 * Loupe v1.1.0 - CLI WCAG 2.2 AA/AAA Contrast Verifier (with Multi-Layer Alpha Compositing)
 * Audits light and dark semantic token pairs from styles/loupe-tokens.css (and optional
 * Antigravity theme JSON files in themes/) with zero external dependencies.
 *
 * Usage:
 *   node scripts/audit-wcag.js [path/to/loupe-tokens.css] [--json] [--themes]
 */
import fs from 'node:fs';
import path from 'node:path';
import { evaluateContrastPair } from './lib/wcag-contrast.js';

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function resolveTokenValue(tokens, rawValue, depth = 0) {
  if (!rawValue || typeof rawValue !== 'string' || depth > 8) return rawValue;
  const trimmed = rawValue.trim();
  const varMatch = trimmed.match(/^var\(\s*(--[a-z0-9-]+)(?:\s*,\s*([^)]+))?\s*\)$/i);
  if (!varMatch) return trimmed;
  const refName = varMatch[1];
  const fallback = varMatch[2] ? varMatch[2].trim() : null;
  if (tokens[refName]) {
    return resolveTokenValue(tokens, tokens[refName], depth + 1);
  }
  return fallback ? resolveTokenValue(tokens, fallback, depth + 1) : trimmed;
}

/**
 * Extracts CSS custom properties from top-level blocks matching light/dark theme selectors.
 * Skips @media (prefers-reduced-transparency: reduce) blocks when auditing translucent glass tokens.
 */
export function extractThemeTokens(cssText) {
  const cleaned = stripCssComments(cssText);
  const light = {};
  const dark = {};

  function parseDeclarations(blockBody, target) {
    const declRegex = /(--[a-z0-9-]+)\s*:\s*([^;{}]+);/gi;
    let m;
    while ((m = declRegex.exec(blockBody)) !== null) {
      target[m[1].trim()] = m[2].trim();
    }
  }

  // Walk top-level blocks so we can cleanly skip @media blocks (e.g., reduced-transparency)
  let i = 0;
  while (i < cleaned.length) {
    const openIdx = cleaned.indexOf('{', i);
    if (openIdx === -1) break;
    const selector = cleaned.slice(i, openIdx).trim();

    let depth = 1;
    let j = openIdx + 1;
    while (j < cleaned.length && depth > 0) {
      if (cleaned[j] === '{') depth++;
      else if (cleaned[j] === '}') depth--;
      j++;
    }
    const body = cleaned.slice(openIdx + 1, j - 1);
    i = j;

    if (selector.startsWith('@')) {
      continue;
    }

    const normalized = selector.replace(/\s+/g, ' ');
    if (
      normalized.includes('[data-theme="dark"]') &&
      !normalized.includes('[data-theme="light"]')
    ) {
      parseDeclarations(body, dark);
    } else if (
      normalized.includes(':root') ||
      normalized.includes('[data-theme="light"]')
    ) {
      if (!normalized.includes('[data-theme="dark"]')) {
        parseDeclarations(body, light);
      }
    }
  }

  return { light, dark: { ...light, ...dark } };
}

export function auditTokenFile(cssPath) {
  const cssText = fs.readFileSync(cssPath, 'utf8');
  const { light, dark } = extractThemeTokens(cssText);

  const pairSpecs = [
    { label: 'Obsidian Active Anchor (--control-active-text / --control-active-bg)', fg: '--control-active-text', bg: '--control-active-bg', threshold: 4.5 },
    { label: 'Primary Ink on Elevated Glass (--text-primary / --bg-surface-elevated)', fg: '--text-primary', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Primary Ink on Base Glass (--text-primary / --bg-surface)', fg: '--text-primary', bg: '--bg-surface', threshold: 4.5 },
    { label: 'Secondary Ink on Elevated Glass (--text-secondary / --bg-surface-elevated)', fg: '--text-secondary', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Tertiary Ink on Elevated Glass (--text-tertiary / --bg-surface-elevated)', fg: '--text-tertiary', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Accent Button (--accent-text / --accent)', fg: '--accent-text', bg: '--accent', threshold: 4.5 },
    { label: 'Accent Link on Elevated Glass (--accent / --bg-surface-elevated)', fg: '--accent', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Success Status on Elevated Glass (--success-solid / --bg-surface-elevated)', fg: '--success-solid', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Copied Button Contrast (--success-contrast-text / --success-solid)', fg: '--success-contrast-text', bg: '--success-solid', threshold: 4.5 },
    { label: 'Danger Status on Elevated Glass (--danger-solid / --bg-surface-elevated)', fg: '--danger-solid', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Exception Pill (.unslop-exception-pill: --danger-solid / --danger-surface / --bg-surface-elevated / --bg-main)', fg: '--danger-solid', stack: ['--bg-main', '--bg-surface-elevated', '--danger-surface'], threshold: 4.5 },
    { label: 'Warning Status on Elevated Glass (--warning-solid / --bg-surface-elevated)', fg: '--warning-solid', bg: '--bg-surface-elevated', threshold: 4.5 },
    { label: 'Stage Caption on Ambient Cool (--text-tertiary / --bg-ambient-cool / --bg-main)', fg: '--text-tertiary', stack: ['--bg-main', '--bg-ambient-cool'], threshold: 4.5 },
    { label: 'Stage Caption on Recessed Surface (--text-tertiary / --bg-surface-recessed / --bg-main)', fg: '--text-tertiary', stack: ['--bg-main', '--bg-surface-recessed'], threshold: 4.5 },
    { label: 'Tertiary Ink on Ice Surface (--text-tertiary / --bg-surface-ice / --bg-main)', fg: '--text-tertiary', stack: ['--bg-main', '--bg-surface-ice'], threshold: 4.5 },
    { label: 'Success Status on Ice Surface (--success-solid / --bg-surface-ice / --bg-main)', fg: '--success-solid', stack: ['--bg-main', '--bg-surface-ice'], threshold: 4.5 },
    { label: 'Liquid Lens Active Ink (--text-primary / --lens-surface / --bg-main)', fg: '--text-primary', stack: ['--bg-main', '--lens-surface'], threshold: 4.5 },
    { label: 'Morphing Glass Menu Primary Ink (--text-primary / --bg-surface-elevated / --bg-main)', fg: '--text-primary', stack: ['--bg-main', '--bg-surface-elevated'], threshold: 4.5 },
    { label: 'Dynamic Pill / Action Toast (--pill-text / --pill-bg / --bg-main)', fg: '--pill-text', stack: ['--bg-main', '--pill-bg'], threshold: 4.5 },
    { label: 'Atmospheric Horizon Top Scrim (--horizon-text / --horizon-scrim-top / --horizon-sky-start)', fg: '--horizon-text', bg: '--horizon-scrim-top', base: '--horizon-sky-start', threshold: 4.5 },
    { label: 'Atmospheric Horizon Mid Scrim (--horizon-text / --horizon-scrim-mid / --horizon-sky-mid)', fg: '--horizon-text', stack: ['--horizon-sky-mid', '--horizon-scrim-mid'], threshold: 4.5 },
    { label: 'Atmospheric Horizon Muted Mid Scrim (--horizon-text-muted / --horizon-scrim-mid / --horizon-sky-mid)', fg: '--horizon-text-muted', stack: ['--horizon-sky-mid', '--horizon-scrim-mid'], threshold: 4.5 }
  ];

  const evaluateMode = (tokens) =>
    pairSpecs
      .filter((spec) => {
        if (!tokens[spec.fg]) return false;
        if (Array.isArray(spec.stack)) {
          return spec.stack.every((tokenName) => Boolean(tokens[tokenName]));
        }
        return Boolean(tokens[spec.bg]);
      })
      .map((spec) => {
        const fgVal = resolveTokenValue(tokens, tokens[spec.fg]);
        if (Array.isArray(spec.stack)) {
          return evaluateContrastPair({
            label: spec.label,
            fg: fgVal,
            bgStack: spec.stack.map((tokenName) => resolveTokenValue(tokens, tokens[tokenName])),
            threshold: spec.threshold
          });
        }
        return evaluateContrastPair({
          label: spec.label,
          fg: fgVal,
          bg: resolveTokenValue(tokens, tokens[spec.bg]),
          baseBg: resolveTokenValue(tokens, (spec.base && tokens[spec.base]) || tokens['--bg-main'] || null),
          threshold: spec.threshold
        });
      });

  const lightResults = evaluateMode(light);
  const darkResults = evaluateMode(dark);
  const all = [...lightResults, ...darkResults];

  return {
    file: cssPath,
    passed: all.length > 0 && all.every((r) => r.passed),
    light: lightResults,
    dark: darkResults
  };
}

export function auditAntigravityThemeFile(themePath) {
  const theme = JSON.parse(fs.readFileSync(themePath, 'utf8'));
  const c = theme.colors || {};
  const checks = [
    { label: 'Primary text (fg / bg)', fg: c.fg, bg: c.bg, threshold: 4.5 },
    { label: 'Secondary text (secondary / bg)', fg: c.secondary, bg: c.bg, threshold: 4.5 },
    { label: 'Muted text (muted / bg)', fg: c.muted, bg: c.bg, threshold: 4.5 },
    { label: 'Accent / Link (accent / bg)', fg: c.accent, bg: c.bg, threshold: 4.5 },
    { label: 'Success / Add (addFg / bg)', fg: c.addFg, bg: c.bg, threshold: 4.5 },
    { label: 'Error / Remove (removeFg / bg)', fg: c.removeFg, bg: c.bg, threshold: 4.5 },
    { label: 'Warning (warning / bg)', fg: c.warning, bg: c.bg, threshold: 4.5 }
  ]
    .filter((item) => item.fg && item.bg)
    .map((item) => evaluateContrastPair(item));

  return {
    file: themePath,
    name: theme.name || path.basename(themePath),
    passed: checks.length > 0 && checks.every((r) => r.passed),
    checks
  };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isCli) {
  const args = process.argv.slice(2);
  const jsonOutput = args.includes('--json');
  const checkThemes = args.includes('--themes') || args.filter((a) => !a.startsWith('--')).length === 0;
  const positional = args.filter((a) => !a.startsWith('--'));
  const cssTarget = positional[0] || 'styles/loupe-tokens.css';

  if (!fs.existsSync(cssTarget)) {
    console.error(`Error: Token stylesheet not found at ${cssTarget}`);
    process.exit(1);
  }

  const tokenReport = auditTokenFile(cssTarget);
  const themeReports = [];

  if (checkThemes && fs.existsSync('themes')) {
    const preferredThemes = ['loupe-optical-light.json', 'loupe-optical-dark.json'];
    const foundFiles = fs.readdirSync('themes').filter((f) => f.endsWith('.json')).sort();
    const orderedFiles = [
      ...preferredThemes.filter((f) => foundFiles.includes(f)),
      ...foundFiles.filter((f) => !preferredThemes.includes(f))
    ];
    for (const file of orderedFiles) {
      themeReports.push(auditAntigravityThemeFile(path.join('themes', file)));
    }
  }

  const overallPassed = tokenReport.passed && themeReports.every((t) => t.passed);

  if (jsonOutput) {
    console.log(JSON.stringify({ passed: overallPassed, tokens: tokenReport, themes: themeReports }, null, 2));
    process.exit(overallPassed ? 0 : 1);
  }

  console.log('\n============================================================');
  console.log('  Loupe v1.1.0 · Auditor Matemático WCAG 2.2 AA/AAA');
  console.log(`  Tokens: ${cssTarget}`);
  console.log('============================================================');

  const printSection = (title, items) => {
    console.log(`\n${title}`);
    for (const item of items) {
      const icon = item.passed ? '✓' : '✗';
      console.log(`  ${icon} [${item.level.padEnd(4)}] ${String(item.ratio.toFixed(2) + ':1').padStart(8)}  ${item.label}`);
    }
  };

  printSection('Modo Claro (composición alpha sobre --bg-main):', tokenReport.light);
  printSection('Modo Oscuro (composición alpha sobre --bg-main):', tokenReport.dark);

  for (const theme of themeReports) {
    printSection(`Tema Antigravity · ${theme.name} (${theme.file}):`, theme.checks);
  }

  console.log('\n------------------------------------------------------------');
  if (overallPassed) {
    console.log('  ✓ WCAG 2.2 AA APROBADO en todos los pares claro, oscuro y temas.');
  } else {
    console.log('  ✗ FALLO WCAG 2.2 AA: uno o más pares quedaron bajo el umbral mínimo.');
  }
  console.log('------------------------------------------------------------\n');

  process.exit(overallPassed ? 0 : 1);
}
