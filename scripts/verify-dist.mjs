// MPL-2.0 · Verificação da superfície pública declarada pelo build Vite.
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve('dist');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const manifest = JSON.parse(readFileSync(resolve(root, '.vite/manifest.json'), 'utf8'));
const entry = manifest['index.html'];
assert.ok(entry?.isEntry && entry.css?.length, 'Entrada JS/CSS ausente.');
const assets = new Set();
for (const item of Object.values(manifest)) {
  for (const file of [item.file, ...(item.css ?? []), ...(item.assets ?? [])]) {
    assert.match(file, /^assets\/[\w.-]+$/);
    const location = resolve(root, file);
    assert.ok(lstatSync(location).isFile() && lstatSync(location).size > 0, file);
    assets.add(file);
  }
}
for (const file of [entry.file, ...entry.css]) assert.ok(html.includes('"./' + file + '"'), file);
assert.ok(html.includes('Planejador UberX'));
const expected = new Set(['.vite/manifest.json', 'index.html', ...assets]);
for (const item of readdirSync(root, { recursive: true, withFileTypes: true })) {
  const name = relative(root, resolve(item.parentPath, item.name)).split(sep).join('/');
  if (item.isDirectory()) {
    assert.ok([...expected].some(path => path.startsWith(name + '/')), name);
    continue;
  }
  assert.ok(item.isFile() && expected.has(name), 'Arquivo inesperado em dist: ' + name);
}
console.log('Saída validada com ' + assets.size + ' recursos e caminhos relativos.');
