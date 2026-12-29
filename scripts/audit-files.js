#!/usr/bin/env node
/**
 * Loupe v1.1.0 - CLI Static HTML/CSS, Anti-Slop & Cross-Page Visual Drift Auditor
 * Runs real static Anti-Slop (single-dom-nav, no-inline-literal-color, valid-label-for,
 * Unslop rules, blur-budget, no-layout-morph-transition), Optical Craft, Input UX, Mobile-Native,
 * and cross-page token drift checks on actual project files (zero external deps).
 *
 * Usage:
 *   node scripts/audit-files.js [file_or_dir ...] [--changed] [--json] [--no-drift] [--token-sheet=name.css]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  auditCrossPageVisualDrift,
  auditCssSource,
  auditHtmlSource
} from './loupe-auditor.js';

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'screenshots', 'dist', 'build', '.next']);
const DEFAULT_TOKEN_SHEET = 'loupe-tokens.css';

function runGitLines(args, cwd) {
  try {
    const out = execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    return out
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Collects modified/untracked HTML and CSS files in the working tree,
 * or diffed against `main...HEAD` when the working tree is clean.
 */
export function getChangedHtmlCssFiles(cwd = process.cwd()) {
  const workingTree = new Set([
    ...runGitLines(['diff', '--name-only', 'HEAD'], cwd),
    ...runGitLines(['diff', '--name-only', '--cached'], cwd),
    ...runGitLines(['ls-files', '--others', '--exclude-standard'], cwd)
  ]);

  let candidates = Array.from(workingTree);

  if (candidates.length === 0) {
    candidates = runGitLines(['diff', '--name-only', 'main...HEAD'], cwd);
  }

  return Array.from(new Set(candidates))
    .filter((relPath) => {
      const ext = path.extname(relPath).toLowerCase();
      if (ext !== '.html' && ext !== '.htm' && ext !== '.css') return false;
      const fullPath = path.resolve(cwd, relPath);
      return fs.existsSync(fullPath) && fs.statSync(fullPath).isFile();
    })
    .sort();
}

function collectFiles(inputs, cwd = process.cwd()) {
  const htmlFiles = [];
  const cssFiles = [];

  const visit = (target) => {
    const full = path.isAbsolute(target) ? target : path.resolve(cwd, target);
    if (!fs.existsSync(full)) return;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(full)) {
        if (IGNORED_DIRS.has(entry)) continue;
        visit(path.join(target, entry));
      }
      return;
    }
    const ext = path.extname(target).toLowerCase();
    if (ext === '.html' || ext === '.htm') htmlFiles.push(target);
    else if (ext === '.css') cssFiles.push(target);
  };

  inputs.forEach(visit);
  return {
    htmlFiles: Array.from(new Set(htmlFiles)).sort(),
    cssFiles: Array.from(new Set(cssFiles)).sort()
  };
}

function findSharedTokenSheet(cwd, tokenSheetName) {
  const candidates = [
    path.join('styles', tokenSheetName),
    path.join('css', tokenSheetName),
    path.join('src', 'styles', tokenSheetName),
    tokenSheetName
  ];
  for (const rel of candidates) {
    const full = path.resolve(cwd, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      return { file: rel, content: fs.readFileSync(full, 'utf8') };
    }
  }
  return null;
}

export function auditProjectFiles(inputs = [], options = {}) {
  const {
    checkDrift = true,
    tokenSheetName = DEFAULT_TOKEN_SHEET,
    cwd = process.cwd(),
    changedMode = false
  } = options;

  let resolvedInputs = inputs;
  if (resolvedInputs.length === 0 && !changedMode) {
    const defaults = ['index.html', 'showcase.html', 'news.html', 'styles'].filter((p) =>
      fs.existsSync(path.resolve(cwd, p))
    );
    resolvedInputs = defaults.length > 0 ? defaults : ['.'];
  }

  const { htmlFiles, cssFiles } = collectFiles(resolvedInputs, cwd);
  const allIssues = [];
  const pageReports = [];
  const cssFileRecords = [];

  const readText = (relOrAbs) => {
    const full = path.isAbsolute(relOrAbs) ? relOrAbs : path.resolve(cwd, relOrAbs);
    return fs.readFileSync(full, 'utf8');
  };

  // Pre-scan CSS files to know whether the stylesheet bundle provides prefers-reduced-motion
  const cssContents = cssFiles.map((file) => ({
    file,
    content: readText(file)
  }));

  const sharedTokenSheet = changedMode ? findSharedTokenSheet(cwd, tokenSheetName) : null;
  const reducedMotionPool = sharedTokenSheet ? [...cssContents, sharedTokenSheet] : cssContents;

  const bundleHasReducedMotion = reducedMotionPool.some((item) =>
    /@media[^{]*prefers-reduced-motion\s*:\s*reduce/i.test(item.content)
  );

  for (const file of htmlFiles) {
    const content = readText(file);
    const result = auditHtmlSource(content, file, {
      checkInlineStyleReducedMotion: !bundleHasReducedMotion
    });
    pageReports.push(result);
    allIssues.push(...result.issues);
  }

  for (const item of cssContents) {
    cssFileRecords.push(item);
    // Check reduced-motion per-file unless the shared bundle (token sheet) already enforces it globally
    const result = auditCssSource(item.content, item.file, {
      checkReducedMotion: !bundleHasReducedMotion
    });
    allIssues.push(...result.issues);
  }

  const driftCssRecords =
    sharedTokenSheet && !cssFileRecords.some((f) => f.file.endsWith(tokenSheetName))
      ? [...cssFileRecords, sharedTokenSheet]
      : cssFileRecords;

  if (checkDrift && (pageReports.length > 1 || driftCssRecords.length > 1)) {
    const driftResult = auditCrossPageVisualDrift({
      pages: pageReports,
      cssFiles: driftCssRecords,
      tokenSheetName
    });
    allIssues.push(...driftResult.issues);
  }

  const criticalCount = allIssues.filter((i) => i.severity === 'CRITICAL_REJECT').length;
  const highCount = allIssues.filter((i) => i.severity === 'HIGH').length;
  const mediumCount = allIssues.filter((i) => i.severity === 'MEDIUM').length;

  return {
    passed: criticalCount === 0 && highCount === 0,
    changedMode,
    filesScanned: {
      html: htmlFiles.length,
      css: cssFiles.length
    },
    criticalCount,
    highCount,
    mediumCount,
    totalIssues: allIssues.length,
    issues: allIssues
  };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isCli) {
  const args = process.argv.slice(2);
  const jsonOutput = args.includes('--json');
  const changedMode = args.includes('--changed');
  const checkDrift = !args.includes('--no-drift');
  const tokenArg = args.find((a) => a.startsWith('--token-sheet='));
  const tokenSheetName = tokenArg ? tokenArg.split('=')[1] : DEFAULT_TOKEN_SHEET;
  const targets = args.filter((a) => !a.startsWith('--'));

  let report;
  if (changedMode) {
    const changedFiles = getChangedHtmlCssFiles(process.cwd());
    if (changedFiles.length === 0) {
      report = {
        passed: true,
        changedMode: true,
        filesScanned: { html: 0, css: 0 },
        criticalCount: 0,
        highCount: 0,
        mediumCount: 0,
        totalIssues: 0,
        issues: [],
        message: 'Sin archivos HTML/CSS modificados.'
      };
      if (jsonOutput) {
        console.log(JSON.stringify(report, null, 2));
        process.exit(0);
      }
      console.log('\n============================================================');
      console.log('  Loupe v1.1.0 · Auditor CLI Anti-Slop HTML/CSS (--changed)');
      console.log('============================================================\n');
      console.log('✓ 0 archivos HTML/CSS modificados (árbol de trabajo y diff limpios).');
      console.log('');
      process.exit(0);
    }
    report = auditProjectFiles(changedFiles, { checkDrift, tokenSheetName, changedMode: true });
  } else {
    report = auditProjectFiles(targets, { checkDrift, tokenSheetName });
  }

  if (jsonOutput) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.passed ? 0 : 1);
  }

  console.log('\n============================================================');
  console.log(`  Loupe v1.1.0 · Auditor CLI Anti-Slop HTML/CSS${changedMode ? ' (--changed)' : ''}`);
  console.log(`  Analizados: ${report.filesScanned.html} HTML · ${report.filesScanned.css} CSS`);
  console.log('============================================================\n');

  if (report.totalIssues === 0) {
    console.log('✓ 0 incidencias detectadas (0 CRITICAL_REJECT · 0 HIGH · 0 MEDIUM).');
  } else {
    for (const issue of report.issues) {
      const loc = `${issue.file || ''}${issue.line ? `:${issue.line}` : ''}`;
      console.log(`  [${issue.severity}] ${issue.dimension} (${loc})`);
      console.log(`    -> ${issue.reason}`);
      if (issue.snippet) {
        console.log(`    -> Evidencia: ${issue.snippet}`);
      }
    }
  }

  console.log('\n------------------------------------------------------------');
  console.log(
    `  Resumen: ${report.criticalCount} CRITICAL_REJECT · ${report.highCount} HIGH · ${report.mediumCount} MEDIUM`
  );
  console.log(
    report.passed
      ? '  ✓ APROBADO: Cero bloqueos Anti-Slop, Single-Nav, Dead UI, Input UX, CLS, blur-budget, layout morph o deriva crítica.'
      : '  ✗ RECHAZADO: Corrige los hallazgos CRITICAL_REJECT / HIGH antes de entregar.'
  );
  console.log('------------------------------------------------------------\n');

  process.exit(report.passed ? 0 : 1);
}
