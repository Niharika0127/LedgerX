import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const sourceRoot = path.join(root, 'src');
const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(full);
  }
}
await walk(sourceRoot);
assert.ok(files.length > 0, 'src must contain JavaScript/JSX files');
const missing = [];
const importPattern = /(?:from\s*|import\s*)["'](\.{1,2}\/[^"']+)["']/g;
for (const file of files) {
  const source = await readFile(file, 'utf8');
  let match;
  while ((match = importPattern.exec(source))) {
    const target = path.resolve(path.dirname(file), match[1]);
    const candidates = [target, `${target}.js`, `${target}.jsx`, `${target}.mjs`, path.join(target, 'index.js'), path.join(target, 'index.jsx')];
    let found = false;
    for (const candidate of candidates) {
      try { await access(candidate); found = true; break; } catch {}
    }
    if (!found) missing.push(`${path.relative(root, file)} -> ${match[1]}`);
  }
}
assert.deepEqual(missing, [], `Missing relative imports:\n${missing.join('\n')}`);
console.log(`PASS: source integrity (${files.length} JS/JSX files; all relative imports resolve).`);
