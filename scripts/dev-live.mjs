// MPL-2.0 · Seleciona o Node da aplicação antes de chamar o ciclo de vida instalado.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { delimiter, dirname, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';
import governance from '../.ia.rules/core/runtime/scripts/configuration.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const npm = process.env.npm_execpath;

function selectNode() {
  if (semver.satisfies(process.versions.node, manifest.engines.node)) return process.execPath;

  const pin = readFileSync(new URL('../.node-version', import.meta.url), 'utf8').trim();
  if (semver.valid(pin) !== pin || !semver.satisfies(pin, manifest.engines.node)) {
    throw new Error('A versão de .node-version precisa atender a engines.node.');
  }
  console.log(`dev-live: selecionando Node ${pin} pelo cache do npm (terminal: ${process.version}).`);
  const executable = execFileSync(process.execPath, [npm, 'exec', '--yes', '--prefer-offline',
    '--package=node@' + pin, '--', 'node', '-p', 'process.execPath'], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
  if (!isAbsolute(executable) || execFileSync(executable, ['--version'], { encoding: 'utf8' }).trim() !== 'v' + pin) {
    throw new Error('O npm não disponibilizou o executável da versão fixada.');
  }
  return executable;
}

try {
  if (!npm || !isAbsolute(npm)) throw new Error('Inicie pelo comando npm run dev-live.');
  const node = selectNode();
  const { protocol, host, port } = governance.loadConfiguration(root).devLive;
  const hostname = host.includes(':') && !host.startsWith('[') ? '[' + host + ']' : host;
  console.log(`dev-live: endereço configurado ${protocol}://${hostname}:${port}/ · Ctrl+C para encerrar.`);
  const env = { ...process.env };
  const pathKey = Object.keys(env).find(key => key.toUpperCase() === 'PATH') ?? 'PATH';
  env[pathKey] = dirname(node) + delimiter + (env[pathKey] ?? '');
  const result = spawnSync(node, [npm, 'run', 'shared:dev-live', '--', ...process.argv.slice(2)],
    { cwd: root, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error('dev-live: ' + error.message);
  process.exitCode = 1;
}
