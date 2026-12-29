#!/usr/bin/env node
/**
 * Loupe v1.0.0 - Antigravity Stop Hook
 * Reminds the agent to run the Loupe Anti-Slop / WCAG / Token-Sync audits and update HANDOFF.md
 * after UI file edits, strictly guarded by continuationActive so it never enters an infinite loop.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const UI_EXTENSIONS = new Set(['.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte']);

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8').trim();
}

function getModifiedFiles(cwd) {
  try {
    const out = execFileSync('git', ['status', '--porcelain'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    return out
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.slice(3).trim().replace(/^"|"$/g, ''));
  } catch {
    return [];
  }
}

async function main() {
  try {
    const raw = await readStdin();
    const payload = raw ? JSON.parse(raw) : {};

    // Never loop when a Stop hook continuation is already active or turn did not finish normally
    if (payload.continuationActive === true) {
      process.stdout.write(JSON.stringify({ decision: 'allow' }));
      return;
    }

    if (payload.terminationReason && payload.terminationReason !== 'NO_TOOL_CALL') {
      process.stdout.write(JSON.stringify({ decision: 'allow' }));
      return;
    }

    const cwd =
      payload.cwd ||
      (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) ||
      process.cwd();

    const handoffPath = path.join(cwd, 'HANDOFF.md');
    const hasMemoryContract = fs.existsSync(handoffPath) || fs.existsSync(path.join(cwd, 'DESIGN-SPEC.md'));
    if (!hasMemoryContract) {
      process.stdout.write(JSON.stringify({ decision: 'allow' }));
      return;
    }

    const modified = getModifiedFiles(cwd);
    const modifiedUi = modified.filter((file) => UI_EXTENSIONS.has(path.extname(file).toLowerCase()));
    const handoffUpdated = modified.some((file) => path.basename(file) === 'HANDOFF.md');

    if (modifiedUi.length > 0 && !handoffUpdated) {
      const sample = modifiedUi.slice(0, 5).join(', ');
      process.stdout.write(
        JSON.stringify({
          decision: 'continue',
          reason: `Loupe v1.0.0 Stop Gate: se detectaron cambios en archivos de interfaz (${sample}) sin actualización de HANDOFF.md. Antes de cerrar el turno, ejecuta las puertas Loupe (npm run audit:files -- --changed, npm run audit:wcag, npm run audit:tokens si aplica) y registra la entrada de 6 campos en HANDOFF.md.`
        })
      );
      return;
    }

    process.stdout.write(JSON.stringify({ decision: 'allow' }));
  } catch {
    process.stdout.write(JSON.stringify({ decision: 'allow' }));
  }
}

main();
