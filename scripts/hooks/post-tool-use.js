#!/usr/bin/env node
/**
 * Loupe v1.0.0 - Antigravity PostToolUse Hook
 * Runs fast static Anti-Slop & Optical Craft checks whenever an HTML or CSS file is written/edited.
 * Honors <!-- loupe-ignore -->, /* loupe-ignore-start * /, and data-loupe-ignore="true".
 * Leaves clean tool results untouched ({}); reports CRITICAL_REJECT or HIGH findings inline.
 */
import fs from 'node:fs';
import path from 'node:path';
import { auditCssSource, auditHtmlSource } from '../loupe-auditor.js';

const SHARED_TOKEN_SHEET = 'loupe-tokens.css';

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8').trim();
}

function resolveWorkspaceDir(payload) {
  return (
    payload.cwd ||
    (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) ||
    process.cwd()
  );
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
  return path.resolve(resolveWorkspaceDir(payload), candidate);
}

function hasSharedReducedMotionGuard(targetFile, workspaceDir) {
  const resolvedTarget = path.resolve(targetFile);
  const targetDir = path.dirname(resolvedTarget);
  const candidates = Array.from(
    new Set([
      path.join(targetDir, SHARED_TOKEN_SHEET),
      path.join(workspaceDir, 'styles', SHARED_TOKEN_SHEET),
      path.join(workspaceDir, 'css', SHARED_TOKEN_SHEET),
      path.join(workspaceDir, 'src', 'styles', SHARED_TOKEN_SHEET),
      path.join(workspaceDir, SHARED_TOKEN_SHEET)
    ])
  );

  for (const candidate of candidates) {
    if (path.resolve(candidate) === resolvedTarget) continue;
    if (!fs.existsSync(candidate)) continue;
    try {
      const sheetContent = fs.readFileSync(candidate, 'utf8');
      if (/@media[^{]*prefers-reduced-motion\s*:\s*reduce/i.test(sheetContent)) {
        return true;
      }
    } catch {
      // Ignore unreadable candidate and keep searching
    }
  }

  return false;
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

    const workspaceDir = resolveWorkspaceDir(payload);
    const content = fs.readFileSync(targetFile, 'utf8');
    const relPath = payload.cwd ? path.relative(payload.cwd, targetFile) : path.basename(targetFile);
    const result =
      ext === '.css'
        ? auditCssSource(content, relPath, {
            checkReducedMotion: !hasSharedReducedMotionGuard(targetFile, workspaceDir)
          })
        : auditHtmlSource(content, relPath);

    const blocking = result.issues.filter(
      (issue) => issue.severity === 'CRITICAL_REJECT' || issue.severity === 'HIGH'
    );

    if (blocking.length === 0) {
      process.stdout.write('{}');
      return;
    }

    const summaryLines = [
      `File saved (${relPath}), BUT Loupe v1.0.0 PostToolUse Hook detected ${blocking.length} blocking issue(s):`,
      ...blocking.slice(0, 8).map(
        (issue) =>
          `- [${issue.severity}] ${issue.dimension}${issue.line ? ` (line ${issue.line})` : ''}: ${issue.reason}`
      ),
      'Resolve these Loupe Anti-Slop / Optical Craft findings at the root cause before completing the turn.'
    ];

    process.stdout.write(JSON.stringify({ overwriteResult: summaryLines.join('\n') }));
  } catch {
    process.stdout.write('{}');
  }
}

main();
