import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXIT, runSkillsCli } from './cli';
import { MANIFEST_FILE } from './sync';

let root: string;
let cwd: string;
let out: string[];
let err: string[];

const write = (file: string, content: string) => {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content);
};

const run = (version: string, ...args: string[]) =>
  runSkillsCli(
    args,
    { root, version },
    { cwd, stdout: (line) => out.push(line), stderr: (line) => err.push(line) },
  );

const target = (...parts: string[]) => join(cwd, '.agents/skills', ...parts);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'purpose-ui-package-'));
  cwd = mkdtempSync(join(tmpdir(), 'purpose-ui-consumer-'));
  out = [];
  err = [];
  write(join(root, 'skills/purpose-ui/SKILL.md'), 'usage v1');
  write(join(root, 'skills/purpose-ui-theming/SKILL.md'), 'theming v1');
  write(join(root, 'skills/purpose-ui-theming/references/tokens.md'), 'tokens');
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(cwd, { recursive: true, force: true });
});

describe('purpose-ui-skills', () => {
  it('copies every skill and records the version', () => {
    expect(run('1.0.0', 'sync')).toBe(EXIT.ok);
    expect(readFileSync(target('purpose-ui/SKILL.md'), 'utf8')).toBe('usage v1');
    expect(readFileSync(target('purpose-ui-theming/references/tokens.md'), 'utf8')).toBe('tokens');
    expect(JSON.parse(readFileSync(target(MANIFEST_FILE), 'utf8'))).toEqual({
      version: '1.0.0',
      skills: ['purpose-ui', 'purpose-ui-theming'],
    });
  });

  it('leaves other skills alone', () => {
    write(target('agent-delivery-loop/SKILL.md'), 'local');
    run('1.0.0', 'sync');
    write(join(root, 'skills/purpose-ui/SKILL.md'), 'usage v2');
    run('1.1.0', 'sync');
    expect(readFileSync(target('agent-delivery-loop/SKILL.md'), 'utf8')).toBe('local');
    expect(readFileSync(target('purpose-ui/SKILL.md'), 'utf8')).toBe('usage v2');
  });

  it('replaces a copy instead of merging into it', () => {
    run('1.0.0', 'sync');
    rmSync(join(root, 'skills/purpose-ui-theming/references'), { recursive: true });
    run('1.1.0', 'sync');
    expect(existsSync(target('purpose-ui-theming/references'))).toBe(false);
  });

  it('removes a skill the installed version no longer ships', () => {
    run('1.0.0', 'sync');
    rmSync(join(root, 'skills/purpose-ui-theming'), { recursive: true });
    run('2.0.0', 'sync');
    expect(existsSync(target('purpose-ui-theming'))).toBe(false);
    expect(out).toContain('removed purpose-ui-theming');
  });

  it('--check passes when the copies are current', () => {
    run('1.0.0', 'sync');
    expect(run('1.0.0', 'sync', '--check')).toBe(EXIT.ok);
  });

  it('--check fails on an edited copy and changes nothing', () => {
    run('1.0.0', 'sync');
    write(target('purpose-ui/SKILL.md'), 'edited');
    expect(run('1.0.0', 'sync', '--check')).toBe(EXIT.stale);
    expect(err).toContain('purpose-ui differs');
    expect(readFileSync(target('purpose-ui/SKILL.md'), 'utf8')).toBe('edited');
  });

  it('--check fails after a version bump with identical files', () => {
    run('1.0.0', 'sync');
    expect(run('1.0.1', 'sync', '--check')).toBe(EXIT.stale);
    expect(err).toContain('synced from 1.0.0, installed 1.0.1');
  });

  it('--check fails before the first sync without creating the target', () => {
    expect(run('1.0.0', 'sync', '--check')).toBe(EXIT.stale);
    expect(existsSync(target())).toBe(false);
  });

  it('--check fails when a dropped skill is still present', () => {
    run('1.0.0', 'sync');
    rmSync(join(root, 'skills/purpose-ui-theming'), { recursive: true });
    expect(run('1.0.0', 'sync', '--check')).toBe(EXIT.stale);
    expect(err).toContain('purpose-ui-theming is no longer shipped');
  });

  it('refuses to replace a skill an earlier sync did not make', () => {
    write(target('purpose-ui/SKILL.md'), 'hand-written');
    expect(run('1.0.0', 'sync')).toBe(EXIT.invalid);
    expect(readFileSync(target('purpose-ui/SKILL.md'), 'utf8')).toBe('hand-written');
    expect(existsSync(target(MANIFEST_FILE))).toBe(false);
  });

  it('refuses to replace a broken link in place of a shipped skill', () => {
    mkdirSync(target(), { recursive: true });
    symlinkSync(join(cwd, 'missing'), target('purpose-ui'));
    expect(run('1.0.0', 'sync')).toBe(EXIT.invalid);
    expect(lstatSync(target('purpose-ui')).isSymbolicLink()).toBe(true);
  });

  it('ignores manifest entries that are not skill names', () => {
    write(join(cwd, 'outside/SKILL.md'), 'keep');
    run('1.0.0', 'sync');
    write(
      target(MANIFEST_FILE),
      JSON.stringify({
        version: '1.0.0',
        skills: ['purpose-ui', 'purpose-ui-theming', '../../outside', '/tmp'],
      }),
    );
    expect(run('1.0.0', 'sync')).toBe(EXIT.ok);
    expect(readFileSync(join(cwd, 'outside/SKILL.md'), 'utf8')).toBe('keep');
  });

  it('--check names the target in its fix', () => {
    expect(run('1.0.0', 'sync', '--check', '--target', '.claude/skills')).toBe(EXIT.stale);
    expect(err.at(-1)).toContain('Run purpose-ui-skills sync --target .claude/skills.');
  });

  it('writes to --target', () => {
    expect(run('1.0.0', 'sync', '--target', '.claude/skills')).toBe(EXIT.ok);
    expect(existsSync(join(cwd, '.claude/skills/purpose-ui/SKILL.md'))).toBe(true);
  });

  it('rejects an unknown command or option', () => {
    expect(run('1.0.0', 'install')).toBe(EXIT.invalid);
    expect(run('1.0.0', 'sync', '--force')).toBe(EXIT.invalid);
  });

  describe('catalog', () => {
    beforeEach(() => {
      write(
        join(root, 'dist/catalog.json'),
        JSON.stringify({
          components: [
            { name: 'BackButton', group: 'actions', intents: ['back', 'previous page'] },
            { name: 'BackLink', group: 'navigation', intents: ['back link', 'go back'] },
            { name: 'PrintButton', group: 'actions', intents: ['print'] },
          ],
        }),
      );
    });

    it('prints every entry as JSON', () => {
      expect(run('1.0.0', 'catalog')).toBe(EXIT.ok);
      expect(JSON.parse(out.join('\n'))).toHaveLength(3);
    });

    it('prints the entries whose intents contain the text, ignoring case', () => {
      expect(run('1.0.0', 'catalog', '--intent', 'BACK')).toBe(EXIT.ok);
      const names = (JSON.parse(out.join('\n')) as { name: string }[]).map((entry) => entry.name);
      expect(names).toEqual(['BackButton', 'BackLink']);
    });

    it('prints nothing and exits 1 when no intent matches', () => {
      expect(run('1.0.0', 'catalog', '--intent', 'teleport')).toBe(1);
      expect(out).toEqual([]);
    });

    it('reports a missing catalogue', () => {
      rmSync(join(root, 'dist/catalog.json'));
      expect(run('1.0.0', 'catalog')).toBe(EXIT.invalid);
      expect(err.join('\n')).toContain('No catalogue');
    });

    it('rejects sync options and leaves the target untouched', () => {
      expect(run('1.0.0', 'catalog', '--check')).toBe(EXIT.invalid);
      expect(run('1.0.0', 'catalog', '--target', 'x')).toBe(EXIT.invalid);
      expect(out).toEqual([]);
      expect(existsSync(target())).toBe(false);
    });
  });

  it('rejects --intent on sync without writing', () => {
    expect(run('1.0.0', 'sync', '--intent', 'print')).toBe(EXIT.invalid);
    expect(err.join('\n')).toContain('--intent only applies to the catalog command');
    expect(existsSync(target())).toBe(false);
  });
});
