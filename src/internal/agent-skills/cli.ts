import { mkdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { staleSkills, syncSkills } from './sync';

export const EXIT = { ok: 0, stale: 1, invalid: 2 } as const;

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
  purpose-ui-skills sync --check [--target <dir>]  Fail when the copies differ from the installed version`;

function parse(args: string[]) {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: {
        target: { type: 'string', short: 't', default: '.agents/skills' },
        check: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (error) {
    return error as Error;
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

type Command = { help: true } | { help: false; target: string; check: boolean };

function command(args: string[], io: SkillsCliIo): Command | undefined {
  const parsed = parse(args);
  if (parsed instanceof Error) {
    io.stderr(parsed.message);
  } else if (parsed.values.help) {
    return { help: true };
  } else if (parsed.positionals.length === 1 && parsed.positionals[0] === 'sync') {
    return { help: false, target: parsed.values.target, check: parsed.values.check };
  }
  io.stderr(USAGE);
  return undefined;
}

export function runSkillsCli(args: string[], installed: InstalledPackage, io: SkillsCliIo) {
  const parsed = command(args, io);
  if (!parsed) {
    return EXIT.invalid;
  }
  if (parsed.help) {
    io.stdout(USAGE);
    return EXIT.ok;
  }
  const source = join(installed.root, 'skills');
  const target = resolve(io.cwd, parsed.target);
  return parsed.check
    ? check(source, target, installed.version, io)
    : sync(source, target, installed.version, io);
}
