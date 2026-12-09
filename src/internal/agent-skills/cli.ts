import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { staleSkills, syncSkills } from './sync';

export const EXIT = { ok: 0, stale: 1, noMatch: 1, invalid: 2 } as const;

export interface SkillsCliIo {
  cwd: string;
  stdout: (line: string) => void;
  stderr: (line: string) => void;
}

export interface InstalledPackage {
  root: string;
  version: string;
}

const USAGE = `Usage:
  purpose-ui-skills sync [--target <dir>]      Copy the installed version's agent skills (default .agents/skills)
  purpose-ui-skills sync --check [--target <dir>]  Fail when the copies differ from the installed version
  purpose-ui-skills catalog [--intent <text>]  Print the component catalogue as JSON, or the entries whose intents contain the text`;

function parse(args: string[]) {
  try {
    return {
      ok: true as const,
      ...parseArgs({
        args,
        allowPositionals: true,
        options: {
          target: { type: 'string', short: 't' },
          check: { type: 'boolean' },
          intent: { type: 'string' },
          help: { type: 'boolean', short: 'h', default: false },
        },
      }),
    };
  } catch (error) {
    return { ok: false as const, message: (error as Error).message };
  }
}

function check(source: string, target: string, version: string, io: SkillsCliIo) {
  const fix = `purpose-ui-skills sync --target ${relative(io.cwd, target) || '.'}`;
  const problems = staleSkills(source, target, version);
  for (const problem of problems) {
    io.stderr(problem);
  }
  if (problems.length > 0) {
    io.stderr(`Skills in ${target} are stale. Run ${fix}.`);
    return EXIT.stale;
  }
  io.stdout(`Skills in ${target} match @ksojecki/purpose-ui ${version}.`);
  return EXIT.ok;
}

function sync(source: string, target: string, version: string, io: SkillsCliIo) {
  mkdirSync(target, { recursive: true });
  const { copied, removed, conflicts } = syncSkills(source, target, version);
  if (conflicts.length > 0) {
    io.stderr(
      `${conflicts.join(', ')} in ${target} not made by purpose-ui-skills. Remove or rename it, then sync again.`,
    );
    return EXIT.invalid;
  }
  for (const name of removed) {
    io.stdout(`removed ${name}`);
  }
  io.stdout(`Synced ${copied.join(', ')} from @ksojecki/purpose-ui ${version} to ${target}.`);
  return EXIT.ok;
}

type ParsedCommand =
  | { kind: 'help' }
  | { kind: 'sync'; target: string; check: boolean }
  | { kind: 'catalog'; intent: string | undefined }
  | { kind: 'error'; message?: string };

interface OptionValues {
  target?: string;
  check?: boolean;
  intent?: string;
}

function syncCommand({ target, check: checkOnly, intent }: OptionValues): ParsedCommand {
  if (intent !== undefined) {
    return { kind: 'error', message: '--intent only applies to the catalog command' };
  }
  return { kind: 'sync', target: target ?? '.agents/skills', check: checkOnly ?? false };
}

function catalogCommand({ target, check: checkOnly, intent }: OptionValues): ParsedCommand {
  if (target !== undefined || checkOnly !== undefined) {
    return { kind: 'error', message: '--target and --check only apply to the sync command' };
  }
  return { kind: 'catalog', intent };
}

function parseCommand(args: string[]): ParsedCommand {
  const parsed = parse(args);
  if (!parsed.ok) {
    return { kind: 'error', message: parsed.message };
  }
  if (parsed.values.help) {
    return { kind: 'help' };
  }
  const command = parsed.positionals.length === 1 ? parsed.positionals[0] : undefined;
  if (command === 'sync') {
    return syncCommand(parsed.values);
  }
  if (command === 'catalog') {
    return catalogCommand(parsed.values);
  }
  return { kind: 'error' };
}

interface CatalogEntry {
  name: string;
  intents: string[];
}

function catalog(root: string, intent: string | undefined, io: SkillsCliIo) {
  const file = join(root, 'dist/catalog.json');
  if (!existsSync(file)) {
    io.stderr(`No catalogue at ${file}. Reinstall @ksojecki/purpose-ui.`);
    return EXIT.invalid;
  }
  const { components } = JSON.parse(readFileSync(file, 'utf8')) as { components: CatalogEntry[] };
  const wanted = intent?.trim().toLowerCase();
  const matches = wanted
    ? components.filter((entry) => entry.intents.some((word) => word.includes(wanted)))
    : components;
  if (matches.length === 0) {
    return EXIT.noMatch;
  }
  io.stdout(JSON.stringify(matches, null, 2));
  return EXIT.ok;
}

export function runSkillsCli(args: string[], installed: InstalledPackage, io: SkillsCliIo) {
  const parsed = parseCommand(args);
  if (parsed.kind === 'error') {
    if (parsed.message) {
      io.stderr(parsed.message);
    }
    io.stderr(USAGE);
    return EXIT.invalid;
  }
  if (parsed.kind === 'help') {
    io.stdout(USAGE);
    return EXIT.ok;
  }
  if (parsed.kind === 'catalog') {
    return catalog(installed.root, parsed.intent, io);
  }
  const source = join(installed.root, 'skills');
  const target = resolve(io.cwd, parsed.target);
  return parsed.check
    ? check(source, target, installed.version, io)
    : sync(source, target, installed.version, io);
}
