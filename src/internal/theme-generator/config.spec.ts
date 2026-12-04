import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020';
import { THEME_TOKENS } from './tokens';
import { ThemeConfigError, defaultThemeConfig, harmonySeeds, parseThemeConfig } from './config';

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

  it.each(['default', 'tactile'])('keeps style %s', (style) => {
    expect(parseThemeConfig({ ...minimal, style }).style).toBe(style);
  });

  it.each(['glossy', null, 2])('locates invalid style %s', (style) => {
    expect(issuesOf({ ...minimal, style }).map((issue) => issue.path)).toEqual(['style']);
  });

  it('names a bad colour', () => {
    expect(issuesOf({ ...minimal, colors: { ...minimal.colors, primary: 'teal' } })).toEqual([
      { path: 'colors.primary', message: 'Expected a hex colour such as #2f6b7a.' },
    ]);
  });

  it('keeps a tint and names one out of range', () => {
    expect(parseThemeConfig({ ...minimal, tint: 60 }).tint).toBe(60);
    expect(issuesOf({ ...minimal, tint: 140 })).toEqual([
      { path: 'tint', message: 'Expected a whole number from 0 to 100.' },
    ]);
  });

  it('keeps a navbar style and names an unknown one', () => {
    expect(parseThemeConfig({ ...minimal, navbar: 'light' }).navbar).toBe('light');
    expect(parseThemeConfig({ ...minimal, navbar: 'plain' }).navbar).toBe('plain');
    expect(parseThemeConfig(minimal).navbar).toBeUndefined();
    expect(issuesOf({ ...minimal, navbar: 'brand' })).toEqual([
      { path: 'navbar', message: 'Expected "plain", "light" or "strong".' },
    ]);
  });

  it('keeps a navbar colour and names an unknown one', () => {
    expect(parseThemeConfig({ ...minimal, navbarColor: 'primary' }).navbarColor).toBe('primary');
    expect(parseThemeConfig(minimal).navbarColor).toBeUndefined();
    expect(issuesOf({ ...minimal, navbarColor: 'accent' })).toEqual([
      { path: 'navbarColor', message: 'Expected "neutral", "primary" or "secondary".' },
    ]);
  });

  it('keeps a heading colour and names an unknown one', () => {
    expect(parseThemeConfig({ ...minimal, headingColor: 'secondary' }).headingColor).toBe(
      'secondary',
    );
    expect(issuesOf({ ...minimal, headingColor: 'accent' })).toEqual([
      { path: 'headingColor', message: 'Expected "neutral", "primary" or "secondary".' },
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

  it('derives missing seeds from a harmony', () => {
    const config = parseThemeConfig({
      version: 1,
      name: 'acme',
      harmony: { base: '#2F6B7A', scheme: 'triadic' },
    });
    expect(config.harmony).toEqual({ base: '#2f6b7a', scheme: 'triadic' });
    expect(config.colors).toEqual(harmonySeeds('#2f6b7a', 'triadic'));
  });

  it('keeps a pinned seed over the harmony', () => {
    const config = parseThemeConfig({
      version: 1,
      name: 'acme',
      harmony: { base: '#2f6b7a', scheme: 'analogous' },
      colors: { accent: '#A65F33', error: '#b3433f' },
    });
    const derived = harmonySeeds('#2f6b7a', 'analogous');
    expect(config.colors).toEqual({ ...derived, accent: '#a65f33', error: '#b3433f' });
  });

  it('requires the seeds without a harmony', () => {
    expect(issuesOf({ version: 1, name: 'acme' }).map((issue) => issue.path)).toEqual(['colors']);
  });

  it('names an unknown harmony scheme', () => {
    expect(
      issuesOf({ version: 1, name: 'acme', harmony: { base: '#2f6b7a', scheme: 'square' } }),
    ).toEqual([{ path: 'harmony.scheme', message: expect.stringContaining('triadic') }]);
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
    ['explicit Default', { ...minimal, style: 'default' }],
    ['Tactile', { ...minimal, style: 'tactile' }],
    ['unknown style', { ...minimal, style: 'glossy' }],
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
        tint: 40,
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
    ['tint 0', { ...minimal, tint: 0 }],
    ['tint 100', { ...minimal, tint: 100 }],
    ['tint too large', { ...minimal, tint: 140 }],
    ['tint negative', { ...minimal, tint: -1 }],
    ['fractional tint', { ...minimal, tint: 12.5 }],
    ['tint as text', { ...minimal, tint: '25' }],
    ['strong navbar', { ...minimal, navbar: 'strong' }],
    ['light navbar', { ...minimal, navbar: 'light' }],
    ['unknown navbar', { ...minimal, navbar: 'brand' }],
    ['primary navbar', { ...minimal, navbarColor: 'primary' }],
    ['unknown navbar colour', { ...minimal, navbarColor: 'accent' }],
    ['secondary headings', { ...minimal, headingColor: 'secondary' }],
    ['unknown heading colour', { ...minimal, headingColor: 'accent' }],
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
    ['harmony only', { version: 1, name: 'acme', harmony: { base: '#2f6b7a', scheme: 'triadic' } }],
    [
      'harmony with a pinned seed',
      {
        version: 1,
        name: 'acme',
        harmony: { base: '2f6b7a', scheme: 'analogous' },
        colors: { accent: '#a65f33' },
      },
    ],
    ['harmony and full colours', { ...minimal, harmony: { base: '#2f6b7a', scheme: 'tetradic' } }],
    [
      'unknown harmony scheme',
      { version: 1, name: 'acme', harmony: { base: '#2f6b7a', scheme: 'square' } },
    ],
    [
      'bad harmony base',
      { version: 1, name: 'acme', harmony: { base: 'teal', scheme: 'triadic' } },
    ],
    ['harmony missing scheme', { version: 1, name: 'acme', harmony: { base: '#2f6b7a' } }],
    [
      'unknown harmony field',
      { version: 1, name: 'acme', harmony: { base: '#2f6b7a', scheme: 'triadic', count: 3 } },
    ],
    [
      'harmony with a bad pinned seed',
      {
        version: 1,
        name: 'acme',
        harmony: { base: '#2f6b7a', scheme: 'triadic' },
        colors: { accent: 'x' },
      },
    ],
  ];

  it.each(fixtures)('agrees with the parser: %s', (_, input) => {
    expect(validate(input)).toBe(issuesOf(input).length === 0);
  });
});
