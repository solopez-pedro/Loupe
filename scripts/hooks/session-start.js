#!/usr/bin/env node
/**
 * WebAtelier v2.8.0 - Antigravity SessionStart Hook
 * Checks for project memory artifacts (AGENTS.md, HANDOFF.md, DESIGN-SPEC.md, docs/memory/)
 * and injects a concise reading-protocol reminder into the session startup trajectory.
 */
import fs from 'node:fs';
import path from 'node:path';

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8').trim();
}

async function main() {
  try {
    const raw = await readStdin();
    const payload = raw ? JSON.parse(raw) : {};
    const workspaceDir =
      payload.cwd ||
      (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) ||
      process.cwd();

    const memoryFiles = [
      { rel: 'AGENTS.md', label: 'AGENTS.md' },
      { rel: 'HANDOFF.md', label: 'HANDOFF.md' },
      { rel: 'DESIGN-SPEC.md', label: 'DESIGN-SPEC.md' },
      { rel: path.join('docs', 'memory'), label: 'docs/memory/' }
    ];

    const present = [];
    const missing = [];

    for (const item of memoryFiles) {
      const fullPath = path.join(workspaceDir, item.rel);
      if (fs.existsSync(fullPath)) {
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory() || stat.size > 0) {
          present.push(item.label);
        } else {
          missing.push(`${item.label} (vacío)`);
        }
      } else {
        missing.push(item.label);
      }
    }

    const lines = [
      'WebAtelier v2.8.0 Memory Protocol (SessionStart):',
      present.length > 0
        ? `- Memoria presente en el workspace: ${present.join(', ')}. Lee AGENTS.md, las últimas 3 entradas de HANDOFF.md, DESIGN-SPEC.md y docs/memory/ antes de escribir código UI.`
        : '- No se detectó memoria persistente de WebAtelier en este workspace.',
      missing.length > 0
        ? `- Archivos faltantes o vacíos: ${missing.join(', ')}. Si trabajas con WebAtelier, inicializa la memoria con /web-atelier-memory o node scripts/install.js --init-memory antes de la Fase 3.`
        : '- Memoria completa detectada. Recuerda cerrar cada unidad de trabajo UI actualizando HANDOFF.md.'
    ];

    process.stdout.write(
      JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage: lines.join('\n')
            }
          }
        ]
      })
    );
  } catch {
    process.stdout.write('{}');
  }
}

main();
