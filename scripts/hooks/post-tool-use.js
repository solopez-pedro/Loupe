#!/usr/bin/env node
/**
 * WebAtelier v3.0.0 - Antigravity PostToolUse Hook
 * Runs fast static Anti-Slop v3.0 checks whenever an HTML or CSS file is written/edited.
 * Leaves clean tool results untouched ({}); reports CRITICAL_REJECT or HIGH findings inline.
 */
import fs from 'node:fs';
import path from 'node:path';
import { auditCssSource, auditHtmlSource } from '../anti-ai-dom-auditor.js';

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8').trim();
}

function extractTargetFile(payload) {
  const args = payload?.toolCall?.args || {};
  const candidate =
    args.TargetFile ||
    args.targetFile ||
    args.target_file ||
    args.filePath ||
    args.path ||
    '';
  if (!candidate || typeof candidate !== 'string') return '';
  if (path.isAbsolute(candidate)) return candidate;
  const base =
    payload.cwd ||
    (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) ||
    process.cwd();
  return path.resolve(base, candidate);
}

async function main() {
  try {
    const raw = await readStdin();
    const payload = raw ? JSON.parse(raw) : {};
    if (payload.error) {
      process.stdout.write('{}');
      return;
    }

    const targetFile = extractTargetFile(payload);
    if (!targetFile || !fs.existsSync(targetFile)) {
      process.stdout.write('{}');
      return;
    }

    const ext = path.extname(targetFile).toLowerCase();
    if (!['.html', '.htm', '.css'].includes(ext)) {
      process.stdout.write('{}');
      return;
    }

    const content = fs.readFileSync(targetFile, 'utf8');
    const relPath = payload.cwd ? path.relative(payload.cwd, targetFile) : path.basename(targetFile);
    const result =
      ext === '.css'
        ? auditCssSource(content, relPath)
        : auditHtmlSource(content, relPath);

    const blocking = result.issues.filter(
      (issue) => issue.severity === 'CRITICAL_REJECT' || issue.severity === 'HIGH'
    );

    if (blocking.length === 0) {
      process.stdout.write('{}');
      return;
    }

    const summaryLines = [
      `File saved (${relPath}), BUT WebAtelier Anti-AI PostToolUse Hook detected ${blocking.length} blocking issue(s):`,
      ...blocking.slice(0, 8).map(
        (issue) =>
          `- [${issue.severity}] ${issue.dimension}${issue.line ? ` (line ${issue.line})` : ''}: ${issue.reason}`
      ),
      'Resolve these Anti-AI / Optical Craft findings at the root cause before completing the turn.'
    ];

    process.stdout.write(JSON.stringify({ overwriteResult: summaryLines.join('\n') }));
  } catch {
    process.stdout.write('{}');
  }
}

main();
