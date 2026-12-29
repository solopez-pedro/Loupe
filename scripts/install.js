#!/usr/bin/env node
/**
 * Loupe v1.0.0 - Zero-Dependency Multi-Agent Installer, Legacy Cleaner & Memory Scaffolder
 * Supports Google Antigravity (Plugin + Skills + Subagent + Themes), Claude Code, Cursor, Codex, and Pi.
 *
 * Usage:
 *   node scripts/install.js --target antigravity|claude|cursor|codex|pi|all --scope global|project [--dest <dir>] [--init-memory] [--clean-legacy] [--force] [--dry-run]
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
Loupe v1.0.0 · Instalador Multi-Agente (sin dependencias)

Uso:
  node scripts/install.js [opciones]

Opciones:
  --target <nombre>   antigravity | claude | cursor | codex | pi | all (defecto: antigravity)
  --scope <alcance>   global | project (defecto: global)
  --dest <ruta>       Directorio del proyecto cuando --scope project o --init-memory (defecto: cwd)
  --init-memory       Inicializa plantilla de memoria persistente (AGENTS.md, HANDOFF.md, DESIGN-SPEC.md, docs/memory/)
  --clean-legacy      Elimina instalaciones legadas previas (web-atelier / webatelier-auditor) en el alcance elegido
  --force             Sobrescribe archivos de memoria existentes al usar --init-memory
  --dry-run           Muestra las acciones planificadas sin escribir ni borrar en disco
  --help, -h          Muestra esta ayuda

Ejemplos:
  node scripts/install.js --target antigravity --scope global
  node scripts/install.js --target all --scope global --clean-legacy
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
    cleanLegacy: false,
    force: false,
    dryRun: false,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--init-memory') opts.initMemory = true;
    else if (arg === '--clean-legacy') opts.cleanLegacy = true;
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

function collectLegacyPaths({ target, scope, dest }) {
  const home = os.homedir();
  const base = scope === 'global' ? home : dest;
  const targets = target === 'all' ? ['antigravity', 'claude', 'cursor'] : [target || 'antigravity'];
  const candidates = [];

  for (const t of targets) {
    if (t === 'antigravity') {
      if (scope === 'global') {
        candidates.push(
          path.join(home, '.gemini', 'config', 'plugins', 'web-atelier'),
          path.join(home, '.gemini', 'antigravity-cli', 'themes', 'webatelier-optical-light.json'),
          path.join(home, '.gemini', 'antigravity-cli', 'themes', 'webatelier-optical-dark.json')
        );
      } else {
        candidates.push(path.join(dest, '.agents', 'plugins', 'web-atelier'));
      }
    } else if (t === 'claude') {
      candidates.push(
        path.join(base, '.claude', 'skills', 'web-atelier'),
        path.join(base, '.claude', 'skills', 'web-atelier-audit'),
        path.join(base, '.claude', 'skills', 'web-atelier-memory'),
        path.join(base, '.claude', 'agents', 'webatelier-auditor.md')
      );
    } else if (t === 'cursor' || t === 'codex' || t === 'pi') {
      candidates.push(
        path.join(base, '.agents', 'skills', 'web-atelier'),
        path.join(base, '.agents', 'skills', 'web-atelier-audit'),
        path.join(base, '.agents', 'skills', 'web-atelier-memory'),
        path.join(base, '.agents', 'agents', 'webatelier-auditor.md')
      );
    }
  }

  return Array.from(new Set(candidates)).filter((p) => fs.existsSync(p));
}

function handleLegacyMigration(opts) {
  const found = collectLegacyPaths(opts);
  if (found.length === 0) {
    if (opts.cleanLegacy) {
      console.log('\n[Limpieza legada] No se encontraron instalaciones previas en el alcance seleccionado.');
    }
    return;
  }

  if (opts.cleanLegacy) {
    console.log(`\n[Limpieza legada] Eliminando ${found.length} ruta(s) previa(s):`);
    for (const legacyPath of found) {
      if (opts.dryRun) {
        console.log(`  [dry-run] eliminar ${legacyPath}`);
      } else {
        fs.rmSync(legacyPath, { recursive: true, force: true });
        console.log(`  ✓ eliminado ${legacyPath}`);
      }
    }
  } else {
    console.log(`\n[Aviso de migración] Se detectaron ${found.length} ruta(s) legada(s) en este alcance:`);
    found.forEach((p) => console.log(`  - ${p}`));
    console.log('  Ejecuta de nuevo con --clean-legacy para retirarlas de forma segura.');
  }
}

function initProjectMemory(destDir, { force, dryRun }) {
  const today = new Date().toISOString().slice(0, 10);
  console.log(`\nInicializando memoria persistente Loupe v1.0.0 en: ${destDir}`);

  const templates = {
    'AGENTS.md': `# AGENTS.md — Contrato del Proyecto

## Stack y Comandos
- **Stack:** (definir framework, CSS y runtime)
- **Pruebas / Auditoría:** \`npm test\` · \`npm run audit:files\` · \`npm run audit:wcag\` · \`npm run audit:tokens\`

## Protocolo de Memoria Loupe (v1.0.0)
Antes de escribir código UI, leer en este orden:
1. \`AGENTS.md\`
2. Últimas 3 entradas de \`HANDOFF.md\`
3. \`DESIGN-SPEC.md\`
4. \`docs/memory/decisions.md\`, \`components.md\`, \`open-questions.md\`, \`known-issues.md\`

## Guardarraíles No Negociables (Loupe Optical Craft & Anti-Slop)
- Fuente de luz única arriba-izquierda, Liquid Glass físico de 4 capas (≤ 10 superficies \`backdrop-filter: blur()\` por vista) y radios concéntricos verificados (\`audit-concentric\`: \`R_inner <= max(4, R_outer - pad) + 2px\`).
- Cero \`background-clip: text\` en H1–H6, cero emojis en titulares, cero halos neón imposibles, cero Dead UI (\`href="#"\`) y cero \`style="..."\` con colores literales.
- Anti-Slop: cero bordes laterales cromáticos >= 3px en tarjetas/filas, \`CLS = 0\` (\`width\`+\`height\` o \`aspect-ratio\`), cero modales anidados, badges solo en excepciones, filas completas clickeables, copy llano (Pase Sustractivo en 2 rondas), un único \`<nav>\` primario en el DOM y \`<label for>\` apuntando solo a controles etiquetables.
- Contraste WCAG 2.2 AA verificado en claro y oscuro, sincronía 3-way de tokens (\`loupe-tokens.css\` = \`theme.json\` = \`loupe-optical-*.json\`), targets >= 44×44px, \`@media (hover: hover)\` y \`prefers-reduced-motion\`.
`,
    'HANDOFF.md': `# HANDOFF.md — Bitácora de Sesiones (Append-Only)

## ${today} · Sesión 1
**Objetivo:** Inicializar estructura de memoria persistente de Loupe v1.0.0.
**Cambios:** \`AGENTS.md\`, \`HANDOFF.md\`, \`DESIGN-SPEC.md\`, \`docs/memory/*\`.
**Decisiones:** Adoptar el protocolo de memoria versionada en repositorio (\`references/agent-memory.md\`) y las puertas deterministas de Loupe v1.0.0.
**Verificación:** \`node scripts/install.js --init-memory\` ✅
**Pendiente:** Completar Fase 1 (Brainstorming) y aprobar \`DESIGN-SPEC.md\` antes de programar.
**Riesgo:** none
`,
    'DESIGN-SPEC.md': `# DESIGN-SPEC.md

- **Estado:** Borrador (pendiente de aprobación en Hard Gate de Fase 1)
- **Arquetipo Visual:** (Apple Minimalist / Swiss / Nordic / Warm Luxury / Luminous Atmospheric Glass / Spatial Studio Glass)
- **Tokens y Paleta (60-30-10):** (definir tras Fase 1 en \`styles/loupe-tokens.css\` sincronizado con \`configs/theme.json\`)
- **Factores de Forma:** Móvil (375–414px), Tableta (768px), Escritorio (1280px+), Smart TV (10-Foot UI >= 1920px).
- **Invariantes Loupe v1.0.0:** Un único \`<nav>\` en DOM, ≤ 10 superficies \`backdrop-filter: blur()\`, \`CLS = 0\`, \`audit-concentric\`, WCAG 2.2 AA claro/oscuro, sincronía de tokens, cero Dead UI y Pase Sustractivo obligatorio.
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

function installModularExtras(skillsBaseDir, agentsBaseDir, dryRun) {
  for (const extraSkill of ['loupe-audit', 'loupe-mem']) {
    const srcSkillDir = path.join(REPO_ROOT, 'skills', extraSkill);
    if (fs.existsSync(srcSkillDir)) {
      copyFilteredDir(srcSkillDir, path.join(skillsBaseDir, extraSkill), dryRun);
    }
  }
  const auditorSrc = path.join(REPO_ROOT, 'agents', 'loupe-auditor.md');
  if (fs.existsSync(auditorSrc)) {
    copySingleFile(auditorSrc, path.join(agentsBaseDir, 'loupe-auditor.md'), dryRun);
  }
}

function installForTargets({ target, scope, dest, dryRun }) {
  const home = os.homedir();
  const targets = target === 'all' ? ['antigravity', 'claude', 'cursor'] : [target];
  const seenDestinations = new Set();

  for (const t of targets) {
    if (t === 'antigravity') {
      if (scope === 'global') {
        const pluginDest = path.join(home, '.gemini', 'config', 'plugins', 'loupe');
        console.log(`\n[Antigravity · Global Plugin] -> ${pluginDest}`);
        copyFilteredDir(REPO_ROOT, pluginDest, dryRun);

        const cliThemesDir = path.join(home, '.gemini', 'antigravity-cli', 'themes');
        for (const themeFile of ['loupe-optical-light.json', 'loupe-optical-dark.json']) {
          const src = path.join(REPO_ROOT, 'themes', themeFile);
          if (fs.existsSync(src)) {
            copySingleFile(src, path.join(cliThemesDir, themeFile), dryRun);
          }
        }
        console.log('  ✓ Plugin Antigravity Loupe (skills /loupe, /loupe-audit, /loupe-mem, rules, loupe-auditor, hooks, themes) instalado.');
      } else {
        const pluginDest = path.join(dest, '.agents', 'plugins', 'loupe');
        console.log(`\n[Antigravity · Project Plugin] -> ${pluginDest}`);
        copyFilteredDir(REPO_ROOT, pluginDest, dryRun);
        console.log('  ✓ Plugin de workspace instalado en .agents/plugins/loupe.');
      }
      continue;
    }

    if (t === 'claude') {
      const baseDir = scope === 'global' ? path.join(home, '.claude') : path.join(dest, '.claude');
      const claudeDest = path.join(baseDir, 'skills', 'loupe');
      if (!seenDestinations.has(claudeDest)) {
        seenDestinations.add(claudeDest);
        console.log(`\n[Claude Code · ${scope}] -> ${claudeDest}`);
        copyFilteredDir(REPO_ROOT, claudeDest, dryRun);
        installModularExtras(path.join(baseDir, 'skills'), path.join(baseDir, 'agents'), dryRun);
        console.log('  ✓ Skills Loupe (loupe, loupe-audit, loupe-mem) y subagente loupe-auditor instalados para Claude Code.');
      }
      continue;
    }

    if (t === 'cursor' || t === 'codex' || t === 'pi') {
      const baseDir = scope === 'global' ? path.join(home, '.agents') : path.join(dest, '.agents');
      const openDest = path.join(baseDir, 'skills', 'loupe');
      if (!seenDestinations.has(openDest)) {
        seenDestinations.add(openDest);
        console.log(`\n[Open Agent Skills (${t}) · ${scope}] -> ${openDest}`);
        copyFilteredDir(REPO_ROOT, openDest, dryRun);
        installModularExtras(path.join(baseDir, 'skills'), path.join(baseDir, 'agents'), dryRun);
        console.log('  ✓ Skills Loupe (loupe, loupe-audit, loupe-mem) y loupe-auditor instalados en estándar abierto (.agents/).');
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
  console.log('  Loupe v1.0.0 · Instalador Multi-Agente');
  console.log('============================================================');

  if (opts.target) {
    installForTargets(opts);
    handleLegacyMigration(opts);
  }

  if (opts.initMemory) {
    initProjectMemory(opts.dest, opts);
  }

  console.log('\n✓ Operación completada.\n');
}

main();
