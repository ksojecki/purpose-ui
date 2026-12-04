import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXIT, runCli } from './cli';

let cwd: string;
let out: string[];
let err: string[];

const run = (...args: string[]) =>
  runCli(args, '9.9.9', {
    cwd,
    stdout: (line) => out.push(line),
    stderr: (line) => err.push(line),
  });

const read = (file: string) => readFileSync(join(cwd, file), 'utf8');

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'purpose-ui-theme-'));
  out = [];
  err = [];
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('purpose-ui-theme', () => {
  it('init writes a starter config that build accepts', async () => {
    expect(await run('init')).toBe(EXIT.ok);
    const config = JSON.parse(read('purpose-ui.theme.json'));
    expect(config.$schema).toBe('https://sojecki.pl/ui/theme-config.schema.json');
    expect(config.colors.primary).toBe('#2f6b7a');
    expect(await run('build', 'purpose-ui.theme.json', '-o', 'theme.css')).toBe(EXIT.ok);
    expect(read('theme.css')).toContain("name: 'custom-dark';");
    expect(read('theme.css')).toContain('purpose-ui-theme 9.9.9');
  });

  it.each([undefined, 'default', 'tactile'])('builds style %s', async (style) => {
    const config = {
      version: 1,
      name: 'studio',
      style,
      harmony: { base: '#2f6b7a', scheme: 'triadic' },
    };
    writeFileSync(join(cwd, 'studio.json'), JSON.stringify(config));
    expect(await run('build', 'studio.json', '-o', 'theme.css')).toBe(EXIT.ok);
    expect(read('theme.css').match(/--action-shadow:/g) ?? []).toHaveLength(
      style === 'tactile' ? 2 : 0,
    );
  });

  it('rejects an unsupported style in a config', async () => {
    const config = {
      version: 1,
      name: 'studio',
      style: 'glossy',
      harmony: { base: '#2f6b7a', scheme: 'triadic' },
    };
    writeFileSync(join(cwd, 'studio.json'), JSON.stringify(config));
    expect(await run('build', 'studio.json', '-o', 'theme.css')).toBe(EXIT.invalid);
    expect(err.join('\n')).toContain('style: Expected');
  });

  it('build accepts a harmony-only config', async () => {
    writeFileSync(
      join(cwd, 'harmony.json'),
      JSON.stringify({ version: 1, name: 'acme', harmony: { base: '#2f6b7a', scheme: 'triadic' } }),
    );
    expect(await run('build', 'harmony.json', '-o', 'theme.css')).toBe(EXIT.ok);
    expect(read('theme.css')).toContain("name: 'acme-dark';");
  });

  it('init refuses to overwrite a file', async () => {
    writeFileSync(join(cwd, 'purpose-ui.theme.json'), '{}');
    expect(await run('init')).toBe(EXIT.invalid);
    expect(read('purpose-ui.theme.json')).toBe('{}');
  });

  it('build rejects an invalid config with a located error and writes nothing', async () => {
    writeFileSync(join(cwd, 'theme.css'), 'old');
    writeFileSync(
      join(cwd, 'bad.json'),
      JSON.stringify({
        version: 1,
        name: 'acme',
        colors: { primary: 'teal', secondary: '#000', accent: '#000', neutral: '#000' },
      }),
    );
    expect(await run('build', 'bad.json', '-o', 'theme.css')).toBe(EXIT.invalid);
    expect(err.join('\n')).toContain('colors.primary: Expected a hex colour');
    expect(read('theme.css')).toBe('old');
  });

  it('build refuses a failing pair unless allowed, and leaves the old file', async () => {
    await run('init');
    const config = JSON.parse(read('purpose-ui.theme.json'));
    config.overrides = { light: { 'color-primary-content': '#6a8f99' } };
    writeFileSync(join(cwd, 'purpose-ui.theme.json'), JSON.stringify(config));
    writeFileSync(join(cwd, 'theme.css'), 'old');
    expect(await run('build', 'purpose-ui.theme.json', '-o', 'theme.css')).toBe(EXIT.contrast);
    expect(err.join('\n')).toContain('FAIL  light  primary-content on primary');
    expect(read('theme.css')).toBe('old');
    expect(
      await run('build', 'purpose-ui.theme.json', '-o', 'theme.css', '--allow-contrast-failures'),
    ).toBe(EXIT.ok);
    expect(read('theme.css')).toContain('--color-primary-content: #6a8f99;');
  });

  it('check passes for current output and fails when stale or missing', async () => {
    await run('init');
    expect(await run('check', 'purpose-ui.theme.json', '-o', 'theme.css')).toBe(EXIT.stale);
    expect(err.at(-1)).toContain('theme.css is missing; run purpose-ui-theme build');
    await run('build', 'purpose-ui.theme.json', '-o', 'theme.css');
    expect(await run('check', 'purpose-ui.theme.json', '-o', 'theme.css')).toBe(EXIT.ok);
    const config = JSON.parse(read('purpose-ui.theme.json'));
    config.colors.accent = '#336699';
    writeFileSync(join(cwd, 'purpose-ui.theme.json'), JSON.stringify(config));
    const before = read('theme.css');
    expect(await run('check', 'purpose-ui.theme.json', '-o', 'theme.css')).toBe(EXIT.stale);
    expect(err.at(-1)).toContain('theme.css is out of date');
    expect(read('theme.css')).toBe(before);
  });

  it('refuses to overwrite the config with the CSS', async () => {
    await run('init');
    expect(await run('build', 'purpose-ui.theme.json', '-o', './purpose-ui.theme.json')).toBe(
      EXIT.invalid,
    );
    expect(JSON.parse(read('purpose-ui.theme.json')).version).toBe(1);
  });

  it('refuses to overwrite the config through a symlink to it', async () => {
    expect(await run('init')).toBe(EXIT.ok);
    symlinkSync('purpose-ui.theme.json', join(cwd, 'link.json'));
    expect(await run('build', 'link.json', '-o', 'purpose-ui.theme.json')).toBe(EXIT.invalid);
    expect(JSON.parse(read('purpose-ui.theme.json')).colors.primary).toBe('#2f6b7a');
  });

  it('reports a write error as invalid usage, not a contrast failure', async () => {
    await run('init');
    expect(await run('build', 'purpose-ui.theme.json', '-o', 'missing/dir/theme.css')).toBe(
      EXIT.invalid,
    );
    expect(err.join('\n')).toContain('Cannot write');
  });

  it('prints usage for a bad command', async () => {
    expect(await run('make')).toBe(EXIT.invalid);
    expect(await run('build', 'x.json')).toBe(EXIT.invalid);
    expect(err.join('\n')).toContain('Usage:');
  });
});
