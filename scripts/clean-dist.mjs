// MPL-2.0 · Limpeza exclusiva da saída Vite deste checkout.
import { lstatSync, realpathSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
assert.equal(realpathSync(git('rev-parse', '--show-toplevel')), root);
assert.equal(git('ls-files', '--', 'dist'), '', 'dist contém arquivo versionado.');
const target = join(root, 'dist');
const entry = lstatSync(target, { throwIfNoEntry: false });
if (entry) {
  assert.ok(entry.isDirectory() && realpathSync(target) === target, 'Saída indireta ou inválida.');
  for (const item of readdirSync(target, { recursive: true, withFileTypes: true })) {
    assert.ok(!item.isSymbolicLink() && item.name !== '.git', 'Link ou repositório dentro de dist.');
    assert.ok(resolve(item.parentPath, item.name).startsWith(target + (process.platform === 'win32' ? '\\' : '/')));
  }
  rmSync(target, { recursive: true });
}
console.log('Saída dist limpa.');
