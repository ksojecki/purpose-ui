// Packs the built library, installs the tarball into an empty project and runs both bins from
// node_modules/.bin, so a missing `dist` file or a wrong `bin` path fails before publishing.
// Also fails when installed `dist` code or types import an optional peer outside its own subpath:
// `react-router` outside `dist/react-router/`, `react-icons` outside `dist/tabler-icons/`.
// Run after `pnpm build`.
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');

function run(command, args, cwd) {
  return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function packLibrary(destination) {
  run('npm', ['pack', '--pack-destination', destination], repoRoot);
  const tarball = readdirSync(destination).find((name) => name.endsWith('.tgz'));
  if (tarball === undefined) {
    throw new Error('npm pack produced no tarball');
  }
  return join(destination, tarball);
}

function expectFile(path) {
  if (!existsSync(path)) {
    throw new Error(`expected ${path} to exist`);
  }
}

function installLibrary(workdir) {
  const tarball = packLibrary(workdir);
  const consumer = join(workdir, 'consumer');
  mkdirSync(consumer);
  writeFileSync(
    join(consumer, 'package.json'),
    JSON.stringify({ name: 'consumer', private: true }),
  );
  run(
    'npm',
    ['install', '--no-audit', '--no-fund', '--ignore-scripts', '--legacy-peer-deps', tarball],
    consumer,
  );
  return consumer;
}

function checkThemeBin(consumer) {
  const themeBin = join(consumer, 'node_modules', '.bin', 'purpose-ui-theme');
  run(themeBin, ['init'], consumer);
  expectFile(join(consumer, 'purpose-ui.theme.json'));
  run(themeBin, ['build', 'purpose-ui.theme.json', '-o', 'smoke.theme.css'], consumer);
  expectFile(join(consumer, 'smoke.theme.css'));
  if (readFileSync(join(consumer, 'smoke.theme.css'), 'utf8').trim() === '') {
    throw new Error('purpose-ui-theme build wrote an empty file');
  }
  run(themeBin, ['check', 'purpose-ui.theme.json', '-o', 'smoke.theme.css'], consumer);
}

function checkSkillsBin(consumer) {
  const skillsBin = join(consumer, 'node_modules', '.bin', 'purpose-ui-skills');
  run(skillsBin, ['sync'], consumer);
  expectFile(join(consumer, '.agents', 'skills'));
  run(skillsBin, ['sync', '--check'], consumer);
  const found = JSON.parse(run(skillsBin, ['catalog', '--intent', 'print'], consumer));
  if (!found.some((entry) => entry.name === 'PrintOnly')) {
    throw new Error('purpose-ui-skills catalog --intent print did not list PrintOnly');
  }
}

function checkCatalogJson(consumer) {
  run(
    'node',
    [
      '-e',
      "JSON.parse(require('node:fs').readFileSync(require.resolve('@ksojecki/purpose-ui/catalog.json'), 'utf8'))",
    ],
    consumer,
  );
}

// Matches `from`, side-effect, dynamic and `import(...)` type imports. The package's own
// `@ksojecki/purpose-ui/react-router` does not match: the quote must come right before the name.
function importPattern(library) {
  return new RegExp(
    String.raw`(?:\bfrom|\bimport|\bimport\s*\()\s*['"]${library}(?:\/[^'"]*)?['"]`,
  );
}

// JSDoc examples in the declarations show imports the code does not make.
function withoutDocComments(source) {
  return source.replace(/^\s*\*.*$/gm, '');
}

// Scans every file, so an import in a shared chunk is caught wherever it is used from.
function checkOptionalPeerImports(consumer, library, subpath) {
  const dist = join(consumer, 'node_modules', '@ksojecki', 'purpose-ui', 'dist');
  const pattern = importPattern(library);
  const offenders = readdirSync(dist, { recursive: true }).filter(
    (file) =>
      !file.startsWith(`${subpath}${sep}`) &&
      (file.endsWith('.js') || file.endsWith('.d.ts')) &&
      pattern.test(withoutDocComments(readFileSync(join(dist, file), 'utf8'))),
  );
  if (offenders.length > 0) {
    throw new Error(
      `${library} imported outside dist/${subpath}/: ${offenders.toSorted().join(', ')}`,
    );
  }
}

function main() {
  const workdir = mkdtempSync(join(tmpdir(), 'purpose-ui-bins-'));
  try {
    const consumer = installLibrary(workdir);
    checkThemeBin(consumer);
    checkSkillsBin(consumer);
    checkCatalogJson(consumer);
    checkOptionalPeerImports(consumer, 'react-router', 'react-router');
    checkOptionalPeerImports(consumer, 'react-icons', 'tabler-icons');
    process.stdout.write('packed bins smoke test passed\n');
  } finally {
    rmSync(workdir, { force: true, recursive: true });
  }
}

main();
