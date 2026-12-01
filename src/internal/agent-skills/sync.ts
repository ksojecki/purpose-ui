import {
  cpSync,
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

export const MANIFEST_FILE = '.purpose-ui-skills.json';

interface Manifest {
  version: string;
  skills: string[];
}

/** Names of the skill directories (each with a `SKILL.md`) in `source`. */
export function listSkills(source: string) {
  const names = readdirSync(source, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(source, entry.name, 'SKILL.md')))
    .map((entry) => entry.name);
  names.sort();
  return names;
}

/** True for any entry at `path`, including a symlink whose destination is missing. */
function present(path: string) {
  return lstatSync(path, { throwIfNoEntry: false }) !== undefined;
}

const SKILL_NAME = /^[a-z0-9][a-z0-9-]*$/;

/** A skill directory name; rejects paths so a manifest cannot point outside the target. */
function isSkillName(name: unknown): name is string {
  return typeof name === 'string' && SKILL_NAME.test(name);
}

export function readManifest(target: string): Manifest | undefined {
  const file = join(target, MANIFEST_FILE);
  if (!existsSync(file)) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as Partial<Manifest>;
    const skills = Array.isArray(parsed.skills) ? parsed.skills : [];
    return { version: String(parsed.version ?? ''), skills: skills.filter(isSkillName) };
  } catch {
    return undefined;
  }
}

function files(dir: string) {
  const names = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((name) =>
    statSync(join(dir, name)).isFile(),
  );
  names.sort();
  return names;
}

function sameTree(a: string, b: string) {
  if (!existsSync(b)) {
    return false;
  }
  const names = files(a);
  const other = files(b);
  return (
    names.length === other.length &&
    names.every(
      (name: string, index: number) =>
        name === other[index] && readFileSync(join(a, name)).equals(readFileSync(join(b, name))),
    )
  );
}

function versionProblem(manifest: Manifest | undefined, version: string) {
  return manifest?.version === version
    ? []
    : [`synced from ${manifest?.version || 'nothing'}, installed ${version}`];
}

/** Problems that make `target` differ from the skills in `source` at `version`; empty when current. */
export function staleSkills(source: string, target: string, version: string) {
  const manifest = readManifest(target);
  const skills = listSkills(source);
  const differing = skills
    .filter((name) => !sameTree(join(source, name), join(target, name)))
    .map((name) => `${name} differs`);
  const dropped = (manifest?.skills ?? [])
    .filter((name) => !skills.includes(name) && present(join(target, name)))
    .map((name) => `${name} is no longer shipped`);
  return [...versionProblem(manifest, version), ...differing, ...dropped];
}

function replaceSkills(source: string, target: string, skills: string[], removed: string[]) {
  for (const name of [...removed, ...skills]) {
    rmSync(join(target, name), { recursive: true, force: true });
  }
  for (const name of skills) {
    cpSync(join(source, name), join(target, name), { recursive: true });
  }
}

/**
 * Replaces the copies an earlier sync made with the skills in `source`; other directories stay.
 * Changes nothing and returns `conflicts` when a shipped skill's directory exists but no earlier sync made it.
 */
export function syncSkills(source: string, target: string, version: string) {
  const skills = listSkills(source);
  const previous = readManifest(target)?.skills ?? [];
  const conflicts = skills.filter(
    (name) => !previous.includes(name) && present(join(target, name)),
  );
  if (conflicts.length > 0) {
    return { copied: [], removed: [], conflicts };
  }
  const removed = previous.filter((name) => !skills.includes(name) && present(join(target, name)));
  replaceSkills(source, target, skills, removed);
  const manifest: Manifest = { version, skills };
  writeFileSync(join(target, MANIFEST_FILE), `${JSON.stringify(manifest, undefined, 2)}\n`);
  return { copied: skills, removed, conflicts };
}
