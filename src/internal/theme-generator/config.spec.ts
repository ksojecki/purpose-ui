import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020';
import { THEME_TOKENS } from './tokens';
import { ThemeConfigError, defaultThemeConfig, parseThemeConfig } from './config';

const minimal = {
  version: 1,
  name: 'acme',
  colors: { primary: '#2f6b7a', secondary: '#5a5f9a', accent: '#a65f33', neutral: '#2f3742' },
};

function issuesOf(input: unknown) {
  try {
    parseThemeConfig(input);
  } catch (error) {
    if (error instanceof ThemeConfigError) {
      return error.issues;
    }
    throw error;
  }
  return [];
}

describe('parseThemeConfig', () => {
  it('accepts the minimal config', () => {
    expect(parseThemeConfig(minimal)).toEqual(minimal);
  });

  it('accepts every optional field and normalises hex', () => {
    const config = parseThemeConfig({
      ...minimal,
      $schema: 'https://sojecki.pl/ui/theme-config.schema.json',
      colors: { ...minimal.colors, primary: '2F6', warning: '#F5D76E' },
      contrast: 'AAA',
      shape: { radius: { selector: 1, field: 0.5, box: 0.75 }, border: 2 },
      overrides: { light: { 'navbar-bg': ' #123456 ' }, dark: {} },
    });
    expect(config.colors.primary).toBe('#22ff66');
    expect(config.colors.warning).toBe('#f5d76e');
    expect(config.overrides?.light?.['navbar-bg']).toBe('#123456');
    expect(config.shape).toEqual({ radius: { selector: 1, field: 0.5, box: 0.75 }, border: 2 });
  });

  it('names a bad colour', () => {
    expect(issuesOf({ ...minimal, colors: { ...minimal.colors, primary: 'teal' } })).toEqual([
      { path: 'colors.primary', message: 'Expected a hex colour such as #2f6b7a.' },
    ]);
  });

  it('rejects an unknown version', () => {
    expect(issuesOf({ ...minimal, version: 2 })).toEqual([
      { path: 'version', message: 'This package version supports config version 1.' },
    ]);
  });

  it.each(['Acme', 'acme-dark', '1acme', 'ac me', ''])('rejects the name %j', (name) => {
    expect(issuesOf({ ...minimal, name }).map((issue) => issue.path)).toEqual(['name']);
  });

  it('names an unknown override token', () => {
    expect(issuesOf({ ...minimal, overrides: { dark: { 'color-brand': '#000000' } } })).toEqual([
      {
        path: 'overrides.dark.color-brand',
        message: 'Not a generated token, such as color-primary or navbar-bg.',
      },
    ]);
  });

  it('lists every invalid field at once', () => {
    const error = (() => {
      try {
        parseThemeConfig({ version: 1, name: 'x', colors: { primary: '#000' }, extra: true });
      } catch (caught) {
        return caught as ThemeConfigError;
      }
      return undefined;
    })();
    expect(error?.issues.map((issue) => issue.path)).toEqual([
      'extra',
      'colors.secondary',
      'colors.accent',
      'colors.neutral',
    ]);
    expect(error?.message).toContain('colors.secondary: Expected a hex colour');
  });

  it('keeps the default config valid', () => {
    expect(parseThemeConfig(defaultThemeConfig)).toEqual(defaultThemeConfig);
  });
});

describe('theme-config.schema.json', () => {
  const schema = JSON.parse(readFileSync('theme-config.schema.json', 'utf8'));
  const validate = new Ajv2020({ allErrors: true }).compile(schema);

  it('lists exactly the generated tokens', () => {
    expect(schema.$defs.token.enum).toEqual([...THEME_TOKENS]);
  });

  const fixtures: [string, unknown][] = [
    ['minimal', minimal],
    ['default', defaultThemeConfig],
    ['short hex without #', { ...minimal, colors: { ...minimal.colors, accent: 'abc' } }],
    [
      'all optional fields',
      {
        ...minimal,
        $schema: 'https://sojecki.pl/ui/theme-config.schema.json',
        colors: {
          ...minimal.colors,
          info: '#3b73b0',
          success: '#3f7d58',
          warning: '#9c6a12',
          error: '#b3433f',
        },
        contrast: 'AA',
        shape: { radius: 'round', border: 1 },
        overrides: {
          light: { 'paper-shadow': '0 1px 2px rgb(0 0 0 / 0.1)' },
          dark: { 'color-primary': '#88ccdd' },
        },
      },
    ],
    ['not an object', []],
    ['missing colors', { version: 1, name: 'acme' }],
    ['bad colour', { ...minimal, colors: { ...minimal.colors, primary: 'teal' } }],
    [
      'missing seed',
      { ...minimal, colors: { primary: '#000000', secondary: '#000000', accent: '#000000' } },
    ],
    ['unknown colour', { ...minimal, colors: { ...minimal.colors, brand: '#000000' } }],
    ['version 2', { ...minimal, version: 2 }],
    ['dark name', { ...minimal, name: 'acme-dark' }],
    ['uppercase name', { ...minimal, name: 'Acme' }],
    ['bad contrast', { ...minimal, contrast: 'A' }],
    ['bad radius preset', { ...minimal, shape: { radius: 'pill' } }],
    ['radius too large', { ...minimal, shape: { radius: { selector: 9, field: 0, box: 0 } } }],
    ['radius missing box', { ...minimal, shape: { radius: { selector: 1, field: 1 } } }],
    ['bad border', { ...minimal, shape: { border: 3 } }],
    ['unknown shape field', { ...minimal, shape: { depth: 1 } }],
    ['unknown override scheme', { ...minimal, overrides: { dim: {} } }],
    ['unknown override token', { ...minimal, overrides: { light: { 'color-brand': '#000000' } } }],
    [
      'override with semicolon',
      { ...minimal, overrides: { light: { 'navbar-bg': 'red; color: blue' } } },
    ],
    ['blank override', { ...minimal, overrides: { light: { 'navbar-bg': '  ' } } }],
    ['unknown top-level field', { ...minimal, theme: 'x' }],
  ];

  it.each(fixtures)('agrees with the parser: %s', (_, input) => {
    expect(validate(input)).toBe(issuesOf(input).length === 0);
  });
});
