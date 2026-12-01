// Run by the release jobs after `pnpm docs:build`: checks the docs package matches the library
// and strips the build-only fields so the published manifest has no dependencies.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const docsRoot = resolve(import.meta.dirname, '..');
const manifestPath = resolve(docsRoot, 'package.json');

function readJson(path: string) {
  return JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
}

const library = readJson(resolve(docsRoot, '..', 'package.json'));
const docs = readJson(manifestPath);
const versionPath = resolve(docsRoot, 'dist/client/version.json');
const built = existsSync(versionPath) ? readJson(versionPath).version : undefined;

const problems = [
  docs.version === library.version
    ? undefined
    : `docs version ${String(docs.version)} differs from library version ${String(library.version)}`,
  built === docs.version
    ? undefined
    : `dist/client/version.json has ${String(built)}, expected ${String(docs.version)}; run pnpm docs:build after versioning`,
  ...['dependencies', 'peerDependencies', 'optionalDependencies'].map((field) =>
    docs[field] === undefined ? undefined : `docs package must not declare ${field}`,
  ),
].filter((problem) => problem !== undefined);

if (problems.length > 0) {
  process.stderr.write(problems.map((problem) => `::error::${problem}\n`).join(''));
  process.exit(1);
}

delete docs.devDependencies;
delete docs.scripts;
writeFileSync(manifestPath, `${JSON.stringify(docs, null, 2)}\n`);
process.stdout.write(`${String(docs.name)}@${String(docs.version)} is ready to publish.\n`);
