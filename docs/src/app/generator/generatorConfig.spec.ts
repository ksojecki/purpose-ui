import { readFileSync } from 'node:fs';
import { generateTheme, parseThemeConfig, themeCss } from '@ksojecki/purpose-ui/theme-generator';
import { resolve } from 'node:path';
import { PACKAGE_VERSION } from '../projectConfig';
import {
  configFromHash,
  configJson,
  exportedConfig,
  generated,
  previewStyle,
  readConfigText,
  shareHash,
  STARTER_CONFIG,
} from './generatorConfig';

const pinned = { ...STARTER_CONFIG, colors: { accent: '#a65f33' } };

describe('generator config', () => {
  it('exports the harmony and only pinned seeds', () => {
    expect(exportedConfig({ ...STARTER_CONFIG, colors: {} })).not.toHaveProperty('colors');
    expect(JSON.parse(configJson(pinned))).toEqual(pinned);
  });

  it('round-trips a share link', () => {
    expect(configFromHash(shareHash(pinned))).toEqual({ ok: true, config: pinned });
    expect(configFromHash('#other=1')).toBeUndefined();
  });

  it.each([undefined, 'tactile'] as const)('round-trips saved and shared style %s', (style) => {
    const config = { ...pinned, ...(style ? { style } : {}) };
    expect(readConfigText(configJson(config))).toEqual({ ok: true, config });
    expect(configFromHash(shareHash(config))).toEqual({ ok: true, config });
  });

  it('exports Tactile CSS in the CLI format from the saved config', () => {
    const config = { ...pinned, style: 'tactile' } as const;
    const parsed = parseThemeConfig(JSON.parse(configJson(config)));
    expect(generated(config).css).toBe(
      themeCss(generateTheme(parsed), { version: PACKAGE_VERSION }),
    );
    expect(generated(config).css?.match(/--action-shadow:/g)).toHaveLength(2);
  });

  it('reports located errors for an invalid file', () => {
    expect(readConfigText('{')).toEqual({ ok: false, errors: ['The file is not valid JSON.'] });
    const result = readConfigText(
      JSON.stringify({ ...STARTER_CONFIG, harmony: { base: '#2f6b7a', scheme: 'spiral' } }),
    );
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors[0]).toMatch(/^harmony\.scheme: /);
    expect(readConfigText(JSON.stringify({ ...STARTER_CONFIG, name: 'budget' }))).toEqual({
      ok: false,
      errors: ['name: "budget" is a built-in palette.'],
    });
  });

  it('refuses a built-in name typed into the generator', () => {
    expect(generated({ ...STARTER_CONFIG, name: 'traffic' })).toEqual({
      theme: undefined,
      css: undefined,
      errors: ['name: "traffic" is a built-in palette.'],
    });
  });

  it('starts unset status colours at their generated fill and keeps harmony seeds raw', () => {
    const { theme, seeds } = generated(pinned);
    expect(seeds?.error).toBe(theme!.light['color-error']);
    expect(seeds?.accent).toBe(pinned.colors?.accent);
  });

  it('locates an empty name on the name field', () => {
    expect(generated({ ...STARTER_CONFIG, name: '' }).errors[0]).toMatch(/^name:/);
  });

  it('scopes preview tokens to the pane', () => {
    const { theme } = generated(pinned);
    const style = previewStyle(theme!.dark, 'dark') as Record<string, string>;
    expect(style['--color-accent']).toBe(theme!.dark['color-accent']);
    expect(style.colorScheme).toBe('dark');
  });
});

const read = (path: string) => readFileSync(resolve(import.meta.dirname, '../../..', path), 'utf8');

describe('public copies', () => {
  it.each([
    ['public/theme-config.schema.json', '../theme-config.schema.json'],
    ['public/purpose-ui-theme-init.js', '../theme-init.js'],
  ])('%s matches the package file', (copy, original) => {
    expect(read(copy)).toBe(read(original));
  });
});
