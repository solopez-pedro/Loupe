#!/usr/bin/env node
/**
 * WebAtelier v3.1.0 - Zero-Dependency Multi-Agent Installer & Memory Scaffolder
 * Supports Google Antigravity (Plugin + Skills + Themes), Claude Code, Cursor, Codex, and Pi.
 *
 * Usage:
 *   node scripts/install.js --target antigravity|claude|cursor|codex|pi|all --scope global|project [--dest <dir>] [--init-memory] [--force] [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const VALID_TARGETS = new Set(['antigravity', 'claude', 'cursor', 'codex', 'pi', 'all']);
const VALID_SCOPES = new Set(['global', 'project']);
const COPY_SKIP = new Set(['.git', 'node_modules', 'screenshots', '.github', 'bun.lock', 'odd']);

function printHelp() {
  console.log(`
WebAtelier v3.1.0 · Instalador Multi-Agente (sin dependencias)

Uso:
  node scripts/install.js [opciones]

Opciones:
  --target <nombre>   antigravity | claude | cursor | codex | pi | all (defecto: antigravity)
  --scope <alcance>   global | project (defecto: global)
  --dest <ruta>       Directorio del proyecto cuando --scope project o --init-memory (defecto: cwd)
  --init-memory       Inicializa plantilla de memoria persistente (AGENTS.md, HANDOFF.md, DESIGN-SPEC.md, docs/memory/)
  --force             Sobrescribe archivos de memoria existentes al usar --init-memory
  --dry-run           Muestra las acciones planificadas sin escribir en disco
  --help, -h          Muestra esta ayuda

Ejemplos:
  node scripts/install.js --target antigravity --scope global
  node scripts/install.js --target all --scope project --dest ../mi-web --init-memory
  node scripts/install.js --init-memory --dest ../mi-web
`);
}

function parseArgs(argv) {
  const opts = {
    target: null,
    scope: 'global',
    dest: process.cwd(),
    initMemory: false,
    force: false,
    dryRun: false,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--init-memory') opts.initMemory = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--target' && argv[i + 1]) opts.target = argv[++i].toLowerCase();
    else if (arg.startsWith('--target=')) opts.target = arg.split('=')[1].toLowerCase();
    else if (arg === '--scope' && argv[i + 1]) opts.scope = argv[++i].toLowerCase();
    else if (arg.startsWith('--scope=')) opts.scope = arg.split('=')[1].toLowerCase();
    else if (arg === '--dest' && argv[i + 1]) opts.dest = path.resolve(argv[++i]);
    else if (arg.startsWith('--dest=')) opts.dest = path.resolve(arg.split('=')[1]);
  }

  if (!opts.target && !opts.initMemory) {
    opts.target = 'antigravity';
  }

  return opts;
}

function copyFilteredDir(srcDir, destDir, dryRun) {
  if (dryRun) {
    console.log(`  [dry-run] copiar directorio ${srcDir} -> ${destDir}`);
    return;
  }
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (COPY_SKIP.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, dstPath, false);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function copySingleFile(srcFile, destFile, dryRun) {
  if (dryRun) {
    console.log(`  [dry-run] copiar archivo ${srcFile} -> ${destFile}`);
    return;
  }
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.copyFileSync(srcFile, destFile);
}

function writeFileIfNeeded(filePath, content, { force, dryRun }) {
  const exists = fs.existsSync(filePath);
  if (exists && !force) {
    console.log(`  [omitido] ${filePath} ya existe (usa --force para sobrescribir)`);
    return;
  }
  if (dryRun) {
    console.log(`  [dry-run] escribir ${filePath}`);
    return;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`  ✓ creado ${filePath}`);
}

function initProjectMemory(destDir, { force, dryRun }) {
  const today = new Date().toISOString().slice(0, 10);
  console.log(`\nInicializando memoria persistente WebAtelier v3.1.0 en: ${destDir}`);

  const templates = {
    'AGENTS.md': `# AGENTS.md — Contrato del Proyecto

## Stack y Comandos
- **Stack:** (definir framework, CSS y runtime)
- **Pruebas / Auditoría:** \`npm test\` · \`npm run audit:files\` · \`npm run audit:wcag\`

## Protocolo de Memoria WebAtelier (v3.1.0)
Antes de escribir código UI, leer en este orden:
1. \`AGENTS.md\`
2. Últimas 3 entradas de \`HANDOFF.md\`
3. \`DESIGN-SPEC.md\`
4. \`docs/memory/decisions.md\`, \`components.md\`, \`open-questions.md\`, \`known-issues.md\`

## Guardarraíles No Negociables (Anti-Slop v3.0 / v3.1)
- Fuente de luz única arriba-izquierda, Liquid Glass físico de 4 capas (≤ 10 superficies \`backdrop-filter: blur()\` por vista) y radios concéntricos estrictos.
- Cero \`background-clip: text\` en H1–H6, cero emojis en titulares, cero halos neón imposibles, cero Dead UI (\`href="#"\`) y cero \`style="..."\` con colores literales.
- Anti-Slop v3.0/v3.1: cero bordes laterales cromáticos >= 3px en tarjetas/filas, \`CLS = 0\` (\`width\`+\`height\` o \`aspect-ratio\`), cero modales anidados, badges solo en excepciones, filas completas clickeables, copy llano (Pase Sustractivo en 2 rondas), un único \`<nav>\` primario en el DOM y \`<label for>\` apuntando solo a controles etiquetables.
- Contraste WCAG 2.2 AA verificado en claro y oscuro, targets >= 44×44px, \`@media (hover: hover)\` y \`prefers-reduced-motion\`.
`,
    'HANDOFF.md': `# HANDOFF.md — Bitácora de Sesiones (Append-Only)

## ${today} · Sesión 1
**Objetivo:** Inicializar estructura de memoria persistente de WebAtelier v3.1.0.
**Cambios:** \`AGENTS.md\`, \`HANDOFF.md\`, \`DESIGN-SPEC.md\`, \`docs/memory/*\`.
**Decisiones:** Adoptar el protocolo de memoria versionada en repositorio (\`references/agent-memory.md\`) y las puertas Anti-Slop v3.1.
**Verificación:** \`node scripts/install.js --init-memory\` ✅
**Pendiente:** Completar Fase 1 (Brainstorming) y aprobar \`DESIGN-SPEC.md\` antes de programar.
**Riesgo:** none
`,
    'DESIGN-SPEC.md': `# DESIGN-SPEC.md

- **Estado:** Borrador (pendiente de aprobación en Hard Gate de Fase 1)
- **Arquetipo Visual:** (Apple Minimalist / Swiss / Nordic / Warm Luxury / Luminous Atmospheric Glass / Spatial Studio Glass)
- **Tokens y Paleta (60-30-10):** (definir tras Fase 1 en una única hoja canónica de tokens)
- **Factores de Forma:** Móvil (375–414px), Tableta (768px), Escritorio (1280px+), Smart TV (10-Foot UI >= 1920px).
- **Invariantes Anti-Slop v3.1:** Un único \`<nav>\` en DOM, ≤ 10 superficies \`backdrop-filter: blur()\`, \`CLS = 0\`, WCAG 2.2 AA claro/oscuro, cero Dead UI y Pase Sustractivo obligatorio.
`,
    'docs/memory/decisions.md': `# Decisiones Arquitectónicas (ADR Ligero)

<!-- Añadir entradas ### ADR-001 · Título cuando una decisión sea costosa de revertir -->
`,
    'docs/memory/components.md': `# Inventario de Componentes Reutilizables

| Componente | Ruta | Variantes | Uso |
| :--- | :--- | :--- | :--- |
`,
    'docs/memory/glossary.md': `# Glosario del Dominio

| Término | Definición Exacta |
| :--- | :--- |
`,
    'docs/memory/open-questions.md': `# Preguntas Abiertas

| Pregunta | Responsable | Estado | Fecha |
| :--- | :--- | :--- | :--- |
`,
    'docs/memory/known-issues.md': `# Defectos Conocidos

| Defecto | Reproducción | Severidad | Estado |
| :--- | :--- | :--- | :--- |
`
  };

  for (const [relPath, content] of Object.entries(templates)) {
    writeFileIfNeeded(path.join(destDir, relPath), content, { force, dryRun });
  }
}

function installForTargets({ target, scope, dest, dryRun }) {
  const home = os.homedir();
  const targets =
    target === 'all' ? ['antigravity', 'claude', 'cursor'] : [target];

  const seenDestinations = new Set();

  for (const t of targets) {
    if (t === 'antigravity') {
      if (scope === 'global') {
        const pluginDest = path.join(home, '.gemini', 'config', 'plugins', 'web-atelier');
        console.log(`\n[Antigravity · Global Plugin] -> ${pluginDest}`);
        copyFilteredDir(REPO_ROOT, pluginDest, dryRun);

        const cliThemesDir = path.join(home, '.gemini', 'antigravity-cli', 'themes');
        for (const themeFile of ['webatelier-optical-light.json', 'webatelier-optical-dark.json']) {
          const src = path.join(REPO_ROOT, 'themes', themeFile);
          if (fs.existsSync(src)) {
            copySingleFile(src, path.join(cliThemesDir, themeFile), dryRun);
          }
        }
        console.log('  ✓ Plugin Antigravity (skills, rules, webatelier-auditor, hooks, themes) instalado.');
      } else {
        const pluginDest = path.join(dest, '.agents', 'plugins', 'web-atelier');
        console.log(`\n[Antigravity · Project Plugin] -> ${pluginDest}`);
        copyFilteredDir(REPO_ROOT, pluginDest, dryRun);
        console.log('  ✓ Plugin de workspace instalado en .agents/plugins/web-atelier.');
      }
      continue;
    }

    if (t === 'claude') {
      const claudeDest =
        scope === 'global'
          ? path.join(home, '.claude', 'skills', 'web-atelier')
          : path.join(dest, '.claude', 'skills', 'web-atelier');
      if (!seenDestinations.has(claudeDest)) {
        seenDestinations.add(claudeDest);
        console.log(`\n[Claude Code · ${scope}] -> ${claudeDest}`);
        copyFilteredDir(REPO_ROOT, claudeDest, dryRun);
        console.log('  ✓ Skill WebAtelier instalada para Claude Code.');
      }
      continue;
    }

    if (t === 'cursor' || t === 'codex' || t === 'pi') {
      const openDest =
        scope === 'global'
          ? path.join(home, '.agents', 'skills', 'web-atelier')
          : path.join(dest, '.agents', 'skills', 'web-atelier');
      if (!seenDestinations.has(openDest)) {
        seenDestinations.add(openDest);
        console.log(`\n[Open Agent Skills (${t}) · ${scope}] -> ${openDest}`);
        copyFilteredDir(REPO_ROOT, openDest, dryRun);
        console.log('  ✓ Skill WebAtelier instalada en estándar abierto (.agents/skills).');
      }
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (opts.target && !VALID_TARGETS.has(opts.target)) {
    console.error(`Error: --target inválido "${opts.target}". Valores permitidos: antigravity, claude, cursor, codex, pi, all.`);
    process.exit(1);
  }

  if (!VALID_SCOPES.has(opts.scope)) {
    console.error(`Error: --scope inválido "${opts.scope}". Valores permitidos: global, project.`);
    process.exit(1);
  }

  console.log('\n============================================================');
  console.log('  WebAtelier v3.1.0 · Instalador Multi-Agente');
  console.log('============================================================');

  if (opts.target) {
    installForTargets(opts);
  }

  if (opts.initMemory) {
    initProjectMemory(opts.dest, opts);
  }

  console.log('\n✓ Operación completada.\n');
}

main();
