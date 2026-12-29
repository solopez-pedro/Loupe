#!/usr/bin/env node
/**
 * Loupe v1.0.0 - Cross-Source Token Synchronization Auditor (Zero Dependencies)
 * Verifies exact (case-insensitive hex) parity across:
 *   1. styles/loupe-tokens.css (Light & Dark CSS Custom Properties)
 *   2. configs/theme.json (WordPress FSE v3 Palette)
 *   3. themes/loupe-optical-light.json & themes/loupe-optical-dark.json (Antigravity Themes)
 *
 * Usage:
 *   node scripts/audit-tokens.js [--json] [--tokens=path] [--theme-json=path] [--light-theme=path] [--dark-theme=path]
 */
import fs from 'node:fs';
import path from 'node:path';
import { extractThemeTokens } from './audit-wcag.js';

function normalizeHex(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const clean = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  if (/^#[0-9a-f]{6}$/.test(clean)) {
    return clean;
  }
  return null;
}

const TOKEN_SYNC_SPECS = [
  // Light palette
  { id: 'light.bg-main', mode: 'light', cssVar: '--bg-main', wpSlug: 'surface-primary', agKey: 'bg' },
  { id: 'light.bg-surface-solid', mode: 'light', cssVar: '--bg-surface-solid', wpSlug: 'surface-secondary', agKey: null },
  { id: 'light.text-primary', mode: 'light', cssVar: '--text-primary', wpSlug: 'ink-primary', agKey: 'fg' },
  { id: 'light.text-secondary', mode: 'light', cssVar: '--text-secondary', wpSlug: 'ink-secondary', agKey: 'secondary' },
  { id: 'light.text-tertiary', mode: 'light', cssVar: '--text-tertiary', wpSlug: 'ink-tertiary', agKey: 'muted' },
  { id: 'light.accent', mode: 'light', cssVar: '--accent', wpSlug: 'brand-accent', agKey: 'accent' },
  { id: 'light.success-solid', mode: 'light', cssVar: '--success-solid', wpSlug: 'status-success', agKey: 'addFg' },
  { id: 'light.danger-solid', mode: 'light', cssVar: '--danger-solid', wpSlug: 'status-danger', agKey: 'removeFg' },
  { id: 'light.warning-solid', mode: 'light', cssVar: '--warning-solid', wpSlug: 'status-warning', agKey: 'warning' },

  // Dark palette
  { id: 'dark.bg-main', mode: 'dark', cssVar: '--bg-main', wpSlug: 'surface-dark', agKey: 'bg' },
  { id: 'dark.text-primary', mode: 'dark', cssVar: '--text-primary', wpSlug: null, agKey: 'fg' },
  { id: 'dark.text-secondary', mode: 'dark', cssVar: '--text-secondary', wpSlug: null, agKey: 'secondary' },
  { id: 'dark.text-tertiary', mode: 'dark', cssVar: '--text-tertiary', wpSlug: null, agKey: 'muted' },
  { id: 'dark.accent', mode: 'dark', cssVar: '--accent', wpSlug: 'brand-accent-dark', agKey: 'accent' },
  { id: 'dark.success-solid', mode: 'dark', cssVar: '--success-solid', wpSlug: null, agKey: 'addFg' },
  { id: 'dark.danger-solid', mode: 'dark', cssVar: '--danger-solid', wpSlug: null, agKey: 'removeFg' },
  { id: 'dark.warning-solid', mode: 'dark', cssVar: '--warning-solid', wpSlug: null, agKey: 'warning' }
];

export function auditTokenSync(options = {}) {
  const {
    tokensCssPath = 'styles/loupe-tokens.css',
    themeJsonPath = 'configs/theme.json',
    lightThemePath = 'themes/loupe-optical-light.json',
    darkThemePath = 'themes/loupe-optical-dark.json'
  } = options;

  const missingFiles = [tokensCssPath, themeJsonPath, lightThemePath, darkThemePath].filter(
    (file) => !fs.existsSync(file)
  );
  if (missingFiles.length > 0) {
    return {
      passed: false,
      totalChecks: TOKEN_SYNC_SPECS.length,
      mismatchCount: missingFiles.length,
      missingFiles,
      checks: [],
      mismatches: missingFiles.map((file) => ({
        id: 'missing-source',
        mode: 'all',
        diff: `Falta archivo fuente obligatorio: ${file}`
      }))
    };
  }

  const cssText = fs.readFileSync(tokensCssPath, 'utf8');
  const { light: cssLight, dark: cssDark } = extractThemeTokens(cssText);

  const wpTheme = JSON.parse(fs.readFileSync(themeJsonPath, 'utf8'));
  const wpPalette = new Map();
  for (const entry of wpTheme?.settings?.color?.palette || []) {
    if (entry && entry.slug && entry.color) {
      wpPalette.set(entry.slug, entry.color);
    }
  }

  const agLight = JSON.parse(fs.readFileSync(lightThemePath, 'utf8'));
  const agDark = JSON.parse(fs.readFileSync(darkThemePath, 'utf8'));

  const checks = [];
  const mismatches = [];

  for (const spec of TOKEN_SYNC_SPECS) {
    const cssSource = spec.mode === 'light' ? cssLight : cssDark;
    const agSource = spec.mode === 'light' ? (agLight.colors || {}) : (agDark.colors || {});

    const participants = [];
    const cssRaw = cssSource[spec.cssVar] || null;
    const cssHex = normalizeHex(cssRaw);
    participants.push({ source: `${tokensCssPath} (${spec.mode} ${spec.cssVar})`, raw: cssRaw, hex: cssHex });

    let wpHex = undefined;
    if (spec.wpSlug) {
      const wpRaw = wpPalette.get(spec.wpSlug) || null;
      wpHex = normalizeHex(wpRaw);
      participants.push({ source: `${themeJsonPath} (${spec.wpSlug})`, raw: wpRaw, hex: wpHex });
    }

    let agHex = undefined;
    if (spec.agKey) {
      const agFile = spec.mode === 'light' ? lightThemePath : darkThemePath;
      const agRaw = agSource[spec.agKey] || null;
      agHex = normalizeHex(agRaw);
      participants.push({ source: `${agFile} (colors.${spec.agKey})`, raw: agRaw, hex: agHex });
    }

    const allPresent = participants.every((p) => p.hex !== null);
    const uniqueHexes = new Set(participants.map((p) => p.hex));
    const passed = allPresent && uniqueHexes.size === 1;

    const diff = passed
      ? null
      : participants.map((p) => `${p.source}=${p.hex || p.raw || 'MISSING'}`).join(' !== ');

    const record = {
      id: spec.id,
      mode: spec.mode,
      cssVar: spec.cssVar,
      wpSlug: spec.wpSlug,
      agKey: spec.agKey,
      passed,
      hex: passed ? cssHex : null,
      values: {
        css: cssHex,
        ...(spec.wpSlug ? { themeJson: wpHex } : {}),
        ...(spec.agKey ? { antigravityTheme: agHex } : {})
      },
      diff
    };

    checks.push(record);
    if (!passed) mismatches.push(record);
  }

  return {
    passed: mismatches.length === 0,
    totalChecks: checks.length,
    mismatchCount: mismatches.length,
    sources: {
      tokensCssPath,
      themeJsonPath,
      lightThemePath,
      darkThemePath
    },
    checks,
    mismatches
  };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isCli) {
  const args = process.argv.slice(2);
  const jsonOutput = args.includes('--json');
  const getFlag = (prefix, fallback) => {
    const match = args.find((a) => a.startsWith(prefix));
    return match ? match.slice(prefix.length) : fallback;
  };

  const report = auditTokenSync({
    tokensCssPath: getFlag('--tokens=', 'styles/loupe-tokens.css'),
    themeJsonPath: getFlag('--theme-json=', 'configs/theme.json'),
    lightThemePath: getFlag('--light-theme=', 'themes/loupe-optical-light.json'),
    darkThemePath: getFlag('--dark-theme=', 'themes/loupe-optical-dark.json')
  });

  if (jsonOutput) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.passed ? 0 : 1);
  }

  console.log('\n============================================================');
  console.log('  Loupe v1.0.0 · Auditor de Sincronía de Tokens (3 Fuentes)');
  console.log('  CSS · WordPress theme.json · Antigravity Optical Themes');
  console.log('============================================================\n');

  if (report.missingFiles && report.missingFiles.length > 0) {
    report.missingFiles.forEach((f) => console.error(`  ✗ Falta archivo obligatorio: ${f}`));
    process.exit(1);
  }

  for (const item of report.checks) {
    if (item.passed) {
      console.log(`  ✓ [${item.mode.padEnd(5)}] ${item.id.padEnd(22)} ${item.hex}`);
    } else {
      console.log(`  ✗ [${item.mode.padEnd(5)}] ${item.id.padEnd(22)} DESINCRONIZADO`);
      console.log(`      -> ${item.diff}`);
    }
  }

  console.log('\n------------------------------------------------------------');
  if (report.passed) {
    console.log(`  ✓ 100% SINCRONIZADO (${report.totalChecks}/${report.totalChecks} tokens exactos en claro y oscuro).`);
  } else {
    console.log(`  ✗ FALLO DE SINCRONÍA: ${report.mismatchCount} discrepancia(s) detectada(s).`);
  }
  console.log('------------------------------------------------------------\n');

  process.exit(report.passed ? 0 : 1);
}
