#!/usr/bin/env node
/**
 * Loupe v1.1.0 - Antigravity Native Plugin, Skills, Subagent, Hooks & Theme Validator
 * Validates all Antigravity customization contracts (schema, token budgets, 24KB body limits,
 * hook stdin/stdout camelCase contracts, read-only subagent tools, references, and adaptive themes).
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { auditAntigravityThemeFile } from './audit-wcag.js';

const errors = [];
const warnings = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

function warn(condition, message) {
  if (!condition) warnings.push(message);
}

function parseFrontmatter(mdText) {
  const match = mdText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return null;
  const yamlBlock = match[1];
  const body = match[2];

  const data = {};
  const lines = yamlBlock.split(/\r?\n/);
  let currentKey = null;
  let blockMode = null;

  for (const line of lines) {
    if (blockMode && (/^\s+/.test(line) || line.trim() === '')) {
      if (blockMode === 'list') {
        const listItem = line.match(/^\s*-\s*(.+)$/);
        if (listItem) data[currentKey].push(listItem[1].trim());
      } else {
        data[currentKey] = (data[currentKey] ? `${data[currentKey]} ` : '') + line.trim();
      }
      continue;
    }

    blockMode = null;
    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    currentKey = kv[1];
    const rawVal = kv[2].trim();

    if (rawVal === '>' || rawVal === '>-' || rawVal === '|' || rawVal === '|-') {
      data[currentKey] = '';
      blockMode = 'scalar';
    } else if (rawVal === '') {
      data[currentKey] = [];
      blockMode = 'list';
    } else if (rawVal === 'true') {
      data[currentKey] = true;
    } else if (rawVal === 'false') {
      data[currentKey] = false;
    } else if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      data[currentKey] = rawVal
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      data[currentKey] = rawVal.replace(/^["']|["']$/g, '');
    }
  }

  return { data, body };
}

function validatePluginManifest() {
  const manifestPath = '.antigravity-plugin/plugin.json';
  check(fs.existsSync(manifestPath), `Falta ${manifestPath}`);
  if (!fs.existsSync(manifestPath)) return;

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    errors.push(`${manifestPath} no es JSON válido: ${err.message}`);
    return;
  }

  check(manifest.name === 'loupe', `plugin.json: name debe ser "loupe" (actual: "${manifest.name}")`);
  check(
    typeof manifest.displayName === 'string' &&
      manifest.displayName.length > 0 &&
      !/^(Antigravity|Gemini|Claude|Cursor)\b/i.test(manifest.displayName),
    'plugin.json: displayName inválido (no debe comenzar con nombres de cliente)'
  );
  check(manifest.version === '1.1.0', `plugin.json: version debe ser "1.1.0" (actual: "${manifest.version}")`);
  check(typeof manifest.description === 'string' && manifest.description.length > 10, 'plugin.json: falta description');
  check(
    !manifest.suggestedPrompts || (Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3),
    'plugin.json: suggestedPrompts admite máximo 3 elementos'
  );

  for (const field of ['skills', 'rules', 'agents', 'hooks', 'themes']) {
    if (Array.isArray(manifest[field])) {
      for (const rel of manifest[field]) {
        check(fs.existsSync(rel), `plugin.json: la ruta declarada "${rel}" en "${field}" no existe`);
      }
    }
  }
}

function validateWorkspaceDiscovery() {
  for (const [manifestFile, expectedDir] of [
    ['.agents/skills.json', 'skills'],
    ['.agents/agents.json', 'agents']
  ]) {
    check(fs.existsSync(manifestFile), `Falta ${manifestFile}`);
    if (!fs.existsSync(manifestFile)) continue;
    const json = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    check(
      Array.isArray(json.entries) && json.entries.some((e) => e.path === expectedDir),
      `${manifestFile}: debe declarar {"path": "${expectedDir}"} en entries`
    );
  }
}

function validateSkills() {
  const skillFiles = [
    { path: 'SKILL.md', expectedName: 'loupe' },
    { path: 'skills/loupe/SKILL.md', expectedName: 'loupe' },
    { path: 'skills/loupe-audit/SKILL.md', expectedName: 'loupe-audit' },
    { path: 'skills/loupe-mem/SKILL.md', expectedName: 'loupe-mem' }
  ];

  for (const item of skillFiles) {
    check(fs.existsSync(item.path), `Falta skill obligatoria: ${item.path}`);
    if (!fs.existsSync(item.path)) continue;

    const raw = fs.readFileSync(item.path, 'utf8');
    const parsed = parseFrontmatter(raw);
    check(Boolean(parsed), `${item.path}: frontmatter YAML inválido o ausente`);
    if (!parsed) continue;

    const { data, body } = parsed;
    check(data.name === item.expectedName, `${item.path}: name "${data.name}" no coincide con "${item.expectedName}"`);
    check(
      typeof data.description === 'string' && data.description.length >= 20 && data.description.length <= 1024,
      `${item.path}: description debe tener entre 20 y 1024 caracteres (actual: ${(data.description || '').length})`
    );
    check(
      /don't use|do not use|no usar/i.test(data.description || ''),
      `${item.path}: description debe incluir negative triggers explícitos`
    );

    const bodyBytes = Buffer.byteLength(body, 'utf8');
    check(
      bodyBytes < 24000,
      `${item.path}: el cuerpo Markdown (${bodyBytes} bytes) supera el límite de 24,000 bytes de Antigravity`
    );
    warn(
      bodyBytes < 16000,
      `${item.path}: el cuerpo (${bodyBytes} bytes) supera el presupuesto recomendado de 16,000 bytes`
    );
  }
}

function validateRules() {
  for (const rulePath of ['AGENTS.md', 'rules/AGENTS.md']) {
    check(fs.existsSync(rulePath), `Falta archivo de reglas: ${rulePath}`);
    if (!fs.existsSync(rulePath)) continue;
    const size = fs.statSync(rulePath).size;
    check(size > 100, `${rulePath}: está vacío o incompleto (${size} bytes)`);
    check(size < 24000, `${rulePath}: supera el límite de 24,000 bytes por archivo de reglas (${size} bytes)`);
  }
}

function validateSubagent() {
  const agentPath = 'agents/loupe-auditor.md';
  check(fs.existsSync(agentPath), `Falta subagente: ${agentPath}`);
  if (!fs.existsSync(agentPath)) return;

  const parsed = parseFrontmatter(fs.readFileSync(agentPath, 'utf8'));
  check(Boolean(parsed), `${agentPath}: frontmatter YAML inválido`);
  if (!parsed) return;

  const { data } = parsed;
  check(data.name === 'loupe-auditor', `${agentPath}: name debe ser "loupe-auditor"`);
  check(data.subagent === true, `${agentPath}: debe declarar subagent: true`);
  check(typeof data.description === 'string' && data.description.length > 20, `${agentPath}: falta description`);

  const tools = Array.isArray(data.tools) ? data.tools : [];
  check(
    !tools.includes('read_file'),
    `${agentPath}: herramienta inválida "read_file" (Antigravity requiere la herramienta nativa "view_file")`
  );
  check(
    tools.includes('view_file') && tools.includes('send_message'),
    `${agentPath}: tools debe incluir la herramienta nativa view_file y send_message`
  );
  const writeTools = [
    'write_to_file',
    'write_file',
    'edit_file',
    'replace_file_content',
    'multi_replace_file_content'
  ];
  check(
    !tools.some((t) => writeTools.includes(t)),
    `${agentPath}: el auditor debe ser estrictamente solo lectura (sin herramientas de escritura)`
  );
}

function validateThemes() {
  const expectedThemes = [
    { path: 'themes/loupe-optical-light.json', light: true },
    { path: 'themes/loupe-optical-dark.json', light: false }
  ];

  for (const item of expectedThemes) {
    check(fs.existsSync(item.path), `Falta tema Antigravity: ${item.path}`);
    if (!fs.existsSync(item.path)) continue;
    const theme = JSON.parse(fs.readFileSync(item.path, 'utf8'));
    check(typeof theme.name === 'string' && theme.name.length > 0, `${item.path}: falta name`);
    check(theme.light === item.light, `${item.path}: light debe ser ${item.light}`);
    check(Boolean(theme.colors && theme.colors.bg && theme.colors.fg && theme.colors.accent), `${item.path}: faltan colores base (bg, fg, accent)`);

    const wcag = auditAntigravityThemeFile(item.path);
    check(wcag.passed, `${item.path}: falló validación de contraste WCAG 2.2 AA`);
  }
}

function runHookSmokeTest(scriptPath, stdinObj) {
  const stdout = execFileSync(process.execPath, [scriptPath], {
    input: JSON.stringify(stdinObj),
    encoding: 'utf8',
    timeout: 5000
  }).trim();
  return JSON.parse(stdout);
}

function validateHooks() {
  check(fs.existsSync('hooks.json'), 'Falta hooks.json en la raíz del plugin');
  if (!fs.existsSync('hooks.json')) return;

  const hooksJson = JSON.parse(fs.readFileSync('hooks.json', 'utf8'));
  const validEvents = new Set(['SessionStart', 'PreToolUse', 'PostToolUse', 'PreInvocation', 'PostInvocation', 'Stop']);
  const seenEvents = new Set();

  for (const [hookName, spec] of Object.entries(hooksJson)) {
    for (const [eventName, entries] of Object.entries(spec)) {
      if (eventName === 'enabled') continue;
      check(validEvents.has(eventName), `hooks.json (${hookName}): evento desconocido "${eventName}"`);
      seenEvents.add(eventName);
      check(Array.isArray(entries) && entries.length > 0, `hooks.json (${hookName}.${eventName}): debe ser array no vacío`);

      if (eventName === 'PreToolUse' || eventName === 'PostToolUse') {
        for (const group of entries) {
          check(typeof group.matcher === 'string', `hooks.json (${hookName}.${eventName}): falta matcher`);
          check(Array.isArray(group.hooks) && group.hooks.length > 0, `hooks.json (${hookName}.${eventName}): falta array hooks`);
        }
      }
    }
  }

  for (const reqEvent of ['SessionStart', 'PostToolUse', 'Stop']) {
    check(seenEvents.has(reqEvent), `hooks.json: falta configurar evento obligatorio ${reqEvent}`);
  }

  // Live smoke tests of hook scripts with camelCase stdin contracts
  const cwd = process.cwd();
  const sessionOut = runHookSmokeTest('./scripts/hooks/session-start.js', {
    hookEventName: 'SessionStart',
    cwd,
    workspacePaths: [cwd]
  });
  check(
    Array.isArray(sessionOut.injectSteps) &&
      typeof sessionOut.injectSteps[0]?.systemMessage?.systemMessage === 'string',
    'session-start.js: debe emitir {"injectSteps":[{"systemMessage":{"systemMessage":"..."}}]}'
  );

  // PostToolUse test on temporary bad CSS, ignored CSS, and clean CSS files
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'loupe-hook-test-'));
  try {
    const badCss = path.join(tmpDir, 'bad.css');
    const ignoredCss = path.join(tmpDir, 'ignored.css');
    const goodCss = path.join(tmpDir, 'good.css');
    fs.writeFileSync(badCss, '.card { box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); }\n', 'utf8');
    fs.writeFileSync(
      ignoredCss,
      '/* loupe-ignore-start */\n.specimen { box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); }\n/* loupe-ignore-end */\n',
      'utf8'
    );
    fs.writeFileSync(goodCss, '.card { box-shadow: 0 4px 12px rgba(20, 21, 24, 0.08); }\n', 'utf8');

    const badOut = runHookSmokeTest('./scripts/hooks/post-tool-use.js', {
      hookEventName: 'PostToolUse',
      cwd: tmpDir,
      toolCall: { id: 't1', name: 'write_to_file', args: { TargetFile: badCss } }
    });
    check(
      typeof badOut.overwriteResult === 'string' && badOut.overwriteResult.includes('CRITICAL_REJECT'),
      'post-tool-use.js: debe reportar CRITICAL_REJECT en overwriteResult para CSS con halo neón imposible'
    );

    const ignoredOut = runHookSmokeTest('./scripts/hooks/post-tool-use.js', {
      hookEventName: 'PostToolUse',
      cwd: tmpDir,
      toolCall: { id: 't2', name: 'write_to_file', args: { TargetFile: ignoredCss } }
    });
    check(
      Object.keys(ignoredOut).length === 0,
      'post-tool-use.js: debe respetar /* loupe-ignore-start */ ... /* loupe-ignore-end */ sin falsos positivos'
    );

    const goodOut = runHookSmokeTest('./scripts/hooks/post-tool-use.js', {
      hookEventName: 'PostToolUse',
      cwd: tmpDir,
      toolCall: { id: 't3', name: 'write_to_file', args: { TargetFile: goodCss } }
    });
    check(
      Object.keys(goodOut).length === 0,
      'post-tool-use.js: debe devolver {} en archivos limpios para no sobrescribir el resultado'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Stop hook continuationActive loop-prevention test
  const stopLoopOut = runHookSmokeTest('./scripts/hooks/stop-gate.js', {
    hookEventName: 'Stop',
    cwd,
    terminationReason: 'NO_TOOL_CALL',
    continuationActive: true
  });
  check(
    stopLoopOut.decision === 'allow',
    'stop-gate.js: debe devolver {"decision":"allow"} cuando continuationActive es true'
  );
}

function validateReferences() {
  const requiredRefs = [
    'references/liquid-lens-motion.md',
    'references/animation-handbook.md',
    'scripts/animation-catalog.js',
    'scripts/loupe-motion.js'
  ];
  for (const refPath of requiredRefs) {
    check(fs.existsSync(refPath), `Falta referencia/módulo obligatorio v1.1.0: ${refPath}`);
    if (!fs.existsSync(refPath)) continue;
    const size = fs.statSync(refPath).size;
    check(size > 100, `${refPath}: está vacío o incompleto (${size} bytes)`);
  }
}

validatePluginManifest();
validateWorkspaceDiscovery();
validateSkills();
validateReferences();
validateRules();
validateSubagent();
validateThemes();
validateHooks();

console.log('\n============================================================');
console.log('  Loupe v1.1.0 · Validador de Compatibilidad Antigravity');
console.log('============================================================\n');

if (warnings.length > 0) {
  console.log('Avisos:');
  warnings.forEach((w) => console.log(`  ! ${w}`));
  console.log('');
}

if (errors.length === 0) {
  console.log('✓ .antigravity-plugin/plugin.json válido (name: "loupe", version: "1.1.0")');
  console.log('✓ .agents/skills.json y .agents/agents.json válidos');
  console.log('✓ 4 archivos SKILL.md (< 24 KB, description <= 1024 chars, negative triggers)');
  console.log('✓ Referencias obligatorias (liquid-lens-motion.md, animation-handbook.md, animation-catalog.js, loupe-motion.js) verificadas');
  console.log('✓ AGENTS.md y rules/AGENTS.md válidos (< 24 KB)');
  console.log('✓ Subagente solo lectura agents/loupe-auditor.md válido (view_file, sin read_file)');
  console.log('✓ Temas adaptativos Loupe Optical Light & Dark válidos (WCAG 2.2 AA)');
  console.log('✓ Hooks SessionStart, PostToolUse y Stop verificados en vivo (camelCase + anti-bucle)');
  console.log('\n✓ Validación Antigravity Native 100% APROBADA.\n');
  process.exit(0);
} else {
  console.error(`✗ Fallaron ${errors.length} comprobación(es):`);
  errors.forEach((e) => console.error(`  - ${e}`));
  console.error('');
  process.exit(1);
}
