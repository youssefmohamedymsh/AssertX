#!/usr/bin/env node
// Keeps the packaging for each AI tool in step with the one source, skills/.
//   node scripts/build.mjs          rebuild chatgpt-project/ from skills/
//   node scripts/build.mjs --check  fail if chatgpt-project/ or a manifest is out of date
// No dependencies.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const check = process.argv.includes('--check');
const problems = [];

// 1. Every manifest carries the same name and version.
const main = JSON.parse(read('.claude-plugin/plugin.json'));
for (const p of ['.codex-plugin/plugin.json', '.cursor-plugin/plugin.json']) {
  const m = JSON.parse(read(p));
  for (const k of ['name', 'version', 'description']) {
    if (m[k] !== main[k]) problems.push(`${p}: ${k} differs from .claude-plugin/plugin.json`);
  }
}

// 2. Every reference file a skill mentions exists.
const roles = ['planner', 'designer', 'implementer'];
for (const role of [...roles, 'using-assertx']) {
  for (const [, ref] of read(`skills/${role}/SKILL.md`).matchAll(/`(references\/[\w-]+\.md)`/g)) {
    if (!existsSync(join(root, 'skills', role, ref))) problems.push(`skills/${role}: missing ${ref}`);
  }
}

// 3. The ChatGPT Project files: one file per role, made of the skill and its references.
const out = {};
for (const role of roles) {
  const skill = read(`skills/${role}/SKILL.md`).replace(/^---\n[\s\S]*?\n---\n+/, '');
  const dir = `skills/${role}/references`;
  const refs = readdirSync(join(root, dir)).filter((f) => f.endsWith('.md')).sort();
  out[`assertx-${role}.md`] =
    `<!-- Made by scripts/build.mjs from skills/${role}. Edit the skill, not this file. -->\n\n` +
    `Where this file says \`references/<name>.md\`, read the part below headed "Reference: <name>.md".\n\n` +
    skill.trim() + '\n' +
    refs.map((f) => `\n---\n\n# Reference: ${f}\n\n${read(`${dir}/${f}`).trim()}\n`).join('');
}
out['instructions.txt'] = read('scripts/chatgpt-instructions.txt').trim() + '\n';

for (const [name, text] of Object.entries(out)) {
  const p = join('chatgpt-project', name);
  if (check) {
    if (!existsSync(join(root, p)) || read(p) !== text) problems.push(`${p} is out of date: run node scripts/build.mjs`);
  } else {
    mkdirSync(join(root, 'chatgpt-project'), { recursive: true });
    writeFileSync(join(root, p), text);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(check ? `OK: version ${main.version}, all packaging in step` : `Built chatgpt-project/ for version ${main.version}`);
