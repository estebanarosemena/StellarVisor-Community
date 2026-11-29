// Builds catalog.json from viewers/<id>/ (run from the repository's root: node tools/catalog.mjs). With --check it
// only verifies that catalog.json is up to date and every viewer is valid, and fails otherwise (CI runs it on every
// pull request). StellarVisor installs a viewer only if each file's SHA-256 matches the catalog.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const check = process.argv.includes('--check');
const FILES = ['viewer.html', 'manifest.json', 'icon.svg', 'icon.png'];
const MAX = 4 * 1024 * 1024;
const fail = []; const viewers = [];
for (const id of readdirSync('viewers').sort()) {
  const dir = join('viewers', id);
  if (!statSync(dir).isDirectory()) continue;
  if (!/^[a-z0-9][a-z0-9-]{0,47}$/.test(id)) { fail.push(`${id}: the folder name is the id: lowercase letters, digits and -`); continue; }
  for (const f of readdirSync(dir)) if (!FILES.includes(f)) fail.push(`${id}/${f}: only ${FILES.join(', ')} are allowed`);
  if (!existsSync(join(dir, 'viewer.html')) || !existsSync(join(dir, 'manifest.json'))) { fail.push(`${id}: needs viewer.html and manifest.json`); continue; }
  let m; try { m = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')); } catch (e) { fail.push(`${id}/manifest.json: ${e.message}`); continue; }
  if (m.id !== id) fail.push(`${id}/manifest.json: "id" must be "${id}"`);
  for (const k of ['name', 'version', 'author', 'description', 'license']) if (typeof m[k] !== 'string' || !m[k].trim()) fail.push(`${id}/manifest.json: "${k}" is missing`);
  if (!Array.isArray(m.extensions) || !m.extensions.length || !m.extensions.every(e => /^([a-z0-9]{1,12}|\*)$/.test(e))) fail.push(`${id}/manifest.json: "extensions" lists the extensions it reads (lowercase, no dot), or "*"`);
  const html = readFileSync(join(dir, 'viewer.html'), 'utf8');
  if (/<script[^>]+src=|<link[^>]+href=["']https?:|@import|fetch\(|XMLHttpRequest|WebSocket/i.test(html)) fail.push(`${id}/viewer.html: a viewer is one self-contained file and never goes online (StellarVisor blocks it anyway)`);
  const files = {};
  for (const f of FILES) {
    const p = join(dir, f); if (!existsSync(p)) continue;
    const b = readFileSync(p); if (b.length > MAX) fail.push(`${id}/${f}: larger than 4 MB`);
    files[f] = createHash('sha256').update(b).digest('hex');
  }
  viewers.push({ id, name: m.name, version: m.version, author: m.author, authorUrl: m.authorUrl, license: m.license, description: m.description,
    extensions: m.extensions, issue: Number.isInteger(m.issue) ? m.issue : undefined, i18n: m.i18n, path: `viewers/${id}`, files });
}
const catalog = JSON.stringify({ version: 1, viewers }, null, 2) + '\n';
if (check) {
  if (!existsSync('catalog.json') || readFileSync('catalog.json', 'utf8').replace(/\r\n/g, '\n') !== catalog) fail.push('catalog.json is out of date: run node tools/catalog.mjs and commit it');
} else if (!fail.length) writeFileSync('catalog.json', catalog);
if (fail.length) { console.error(fail.map(f => `✗ ${f}`).join('\n')); process.exit(1); }
console.log(`✓ ${viewers.length} viewers${check ? ', catalog up to date' : ' written to catalog.json'}`);
