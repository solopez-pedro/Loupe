#!/usr/bin/env node
/**
 * WebAtelier v3.1.0 - CLI Static HTML/CSS, Anti-Slop v3.1 & Cross-Page Visual Drift Auditor
 * Runs real static Anti-Slop v3.1 (single-dom-nav, no-inline-literal-color, valid-label-for,
 * Unslop rules), Optical Craft, Input UX, Mobile-Native, and cross-page token drift checks
 * on actual project files (zero external deps).
 *
 * Usage:
 *   node scripts/audit-files.js [file_or_dir ...] [--json] [--no-drift] [--token-sheet=name.css]
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  auditCrossPageVisualDrift,
  auditCssSource,
  auditHtmlSource
} from './anti-ai-dom-auditor.js';

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'screenshots', 'dist', 'build', '.next']);

function collectFiles(inputs) {
  const htmlFiles = [];
  const cssFiles = [];

  const visit = (target) => {
    if (!fs.existsSync(target)) return;
    const stat = fs.statSync(target);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(target)) {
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

export function auditProjectFiles(inputs = [], options = {}) {
  const { checkDrift = true, tokenSheetName = 'anti-ai-reset-and-tokens.css' } = options;

  let resolvedInputs = inputs;
  if (resolvedInputs.length === 0) {
    const defaults = ['index.html', 'showcase.html', 'news.html', 'styles'].filter((p) => fs.existsSync(p));
    resolvedInputs = defaults.length > 0 ? defaults : ['.'];
  }

  const { htmlFiles, cssFiles } = collectFiles(resolvedInputs);
  const allIssues = [];
  const pageReports = [];
  const cssFileRecords = [];

  // Pre-scan CSS files to know whether the stylesheet bundle provides prefers-reduced-motion
  const cssContents = cssFiles.map((file) => ({
    file,
    content: fs.readFileSync(file, 'utf8')
  }));

  const bundleHasReducedMotion = cssContents.some((item) =>
    /@media[^{]*prefers-reduced-motion\s*:\s*reduce/i.test(item.content)
  );

  for (const file of htmlFiles) {
    const content = fs.readFileSync(file, 'utf8');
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

  if (checkDrift && (pageReports.length > 1 || cssFileRecords.length > 1)) {
    const driftResult = auditCrossPageVisualDrift({
      pages: pageReports,
      cssFiles: cssFileRecords,
      tokenSheetName
    });
    allIssues.push(...driftResult.issues);
  }

  const criticalCount = allIssues.filter((i) => i.severity === 'CRITICAL_REJECT').length;
  const highCount = allIssues.filter((i) => i.severity === 'HIGH').length;
  const mediumCount = allIssues.filter((i) => i.severity === 'MEDIUM').length;

  return {
    passed: criticalCount === 0 && highCount === 0,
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
  const checkDrift = !args.includes('--no-drift');
  const tokenArg = args.find((a) => a.startsWith('--token-sheet='));
  const tokenSheetName = tokenArg ? tokenArg.split('=')[1] : 'anti-ai-reset-and-tokens.css';
  const targets = args.filter((a) => !a.startsWith('--'));

  const report = auditProjectFiles(targets, { checkDrift, tokenSheetName });

  if (jsonOutput) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.passed ? 0 : 1);
  }

  console.log('\n============================================================');
  console.log('  WebAtelier v3.1.0 · Auditor CLI Anti-Slop HTML/CSS');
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
      ? '  ✓ APROBADO: Cero bloqueos Anti-Slop v3.1, Single-Nav, Dead UI, Input UX, CLS o deriva crítica.'
      : '  ✗ RECHAZADO: Corrige los hallazgos CRITICAL_REJECT / HIGH antes de entregar.'
  );
  console.log('------------------------------------------------------------\n');

  process.exit(report.passed ? 0 : 1);
}
