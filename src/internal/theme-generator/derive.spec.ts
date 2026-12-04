import { readFileSync } from 'node:fs';
import { contrastRatio, deltaOklab, hexOf, mixOver, oklchOf } from './color';
import { parseThemeConfig, type ThemeConfig } from './config';
import { FOCUS_RING_SHARE } from './contrast';
import { generateTheme, RADIUS_PRESET_VALUES } from './derive';

const generic: ThemeConfig = {
  version: 1,
  name: 'generic',
  colors: {
    primary: '#2f6b7a',
    secondary: '#5a5f9a',
    accent: '#a65f33',
    neutral: '#2f3742',
    info: '#3b73b0',
    success: '#3f7d58',
    warning: '#9c6a12',
    error: '#b3433f',
  },
};

const genericCss = readFileSync('themes/generic.css', 'utf8');
const [genericLight, genericDark] = genericCss.split("name: 'generic-dark'");

function declaredTokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/^\s+--([a-z0-9-]+):\s*(.+);$/gm)].map((match) => [match[1], match[2]]),
  );
}

function hueDistance(a: number, b: number) {
  const distance = Math.abs(a - b) % 360;
  return Math.min(distance, 360 - distance);
}

function failing(config: ThemeConfig) {
  return generateTheme(config).report.filter((pair) => !pair.pass);
}

describe('generateTheme', () => {
  it('defines the same tokens as the built-in generic palette', () => {
    const theme = generateTheme(generic);
    expect(new Set(Object.keys(theme.light))).toEqual(
      new Set(Object.keys(declaredTokens(genericLight))),
    );
    expect(new Set(Object.keys(theme.dark))).toEqual(
      new Set(Object.keys(declaredTokens(genericDark))),
    );
  });

  it('stays close to the hand-written generic palette for its seeds', () => {
    const theme = generateTheme(generic);
    for (const [scheme, block] of [
      ['light', genericLight],
      ['dark', genericDark],
    ] as const) {
      const expected = declaredTokens(block);
      for (const role of [
        'primary',
        'secondary',
        'accent',
        'neutral',
        'info',
        'success',
        'warning',
        'error',
      ]) {
        expect(
          deltaOklab(theme[scheme][`color-${role}` as 'color-primary']!, expected[`color-${role}`]),
        ).toBeLessThan(0.07);
      }
      for (const step of ['100', '200', '300', 'content']) {
        expect(
          deltaOklab(
            theme[scheme][`color-base-${step}` as 'color-base-100']!,
            expected[`color-base-${step}`],
          ),
        ).toBeLessThan(0.03);
      }
    }
  });

  it('keeps the primary hue within 3 degrees in both schemes', () => {
    const theme = generateTheme(generic);
    const seedHue = oklchOf('#2f6b7a').h!;
    for (const scheme of ['light', 'dark'] as const) {
      expect(hueDistance(oklchOf(theme[scheme]['color-primary']!).h!, seedHue)).toBeLessThanOrEqual(
        3,
      );
    }
  });

  it('keeps a vivid orange primary hue within 3 degrees', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, primary: '#ee8822' } });
    const seedHue = oklchOf('#ee8822').h ?? 0;
    for (const scheme of ['light', 'dark'] as const) {
      expect(
        hueDistance(oklchOf(theme[scheme]['color-primary'] ?? '').h ?? 0, seedHue),
      ).toBeLessThanOrEqual(3);
    }
  });

  it('fails a bare hex override, which CSS cannot read', () => {
    const theme = generateTheme({
      ...generic,
      overrides: { light: { 'color-primary-content': 'fff' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'primary-content on primary',
    );
    expect(pair?.pass).toBe(false);
  });

  it('checks navbar text against a pinned navbar background', () => {
    const theme = generateTheme({
      ...generic,
      navbar: 'strong',
      overrides: { light: { 'navbar-bg': '#ffffff' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'navbar-content on navbar-bg',
    );
    expect(pair?.pass).toBe(false);
  });

  it('keeps an in-gamut seed such as pure blue unchanged', () => {
    const blue = oklchOf('#0000ff');
    expect(hexOf(blue.l, blue.c, blue.h)).toBe('#0000ff');
  });

  it('measures a var() alias through the referenced token', () => {
    const theme = generateTheme({
      ...generic,
      navbar: 'strong',
      overrides: { light: { 'navbar-bg': 'var(--color-neutral)' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'navbar-content on navbar-bg',
    );
    expect(pair?.background).toBe(theme.light['color-neutral']);
    expect(pair?.pass).toBe(true);
  });

  it('measures a var() alias with a fallback through the referenced token', () => {
    const theme = generateTheme({
      ...generic,
      navbar: 'strong',
      overrides: { light: { 'navbar-bg': 'var(--color-neutral, rgb(255 255 255))' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'navbar-content on navbar-bg',
    );
    expect(pair?.background).toBe(theme.light['color-neutral']);
    expect(pair?.pass).toBe(true);
  });

  it('fails a var() alias to a non-theme variable instead of measuring its fallback', () => {
    const theme = generateTheme({
      ...generic,
      overrides: { light: { 'navbar-bg': 'var(--overlay-backdrop, #000000)' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'navbar-content on navbar-bg',
    );
    expect(pair?.pass).toBe(false);
  });

  it.each([
    ['an unclosed fallback', 'var(--color-neutral, rgb(255 255 255)'],
    ['a var() in the fallback', 'var(--color-neutral, var(--navbar-bg))'],
    ['an uppercase VAR() in the fallback', 'var(--color-neutral, VAR(--navbar-bg))'],
    ['an unmatched bracket in the fallback', 'var(--color-neutral, #ffffff])'],
  ])('fails a var() alias with %s', (_case, value) => {
    const theme = generateTheme({ ...generic, overrides: { light: { 'navbar-bg': value } } });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'navbar-content on navbar-bg',
    );
    expect(pair?.pass).toBe(false);
  });

  it('measures the focus ring through aliased primary and base colours', () => {
    const theme = generateTheme({
      ...generic,
      overrides: {
        light: {
          'color-base-100': 'var( --color-base-200 )',
          'color-primary': 'var(--color-neutral)',
        },
      },
    });
    const base = theme.light['color-base-200'] ?? '';
    const ring = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'focus ring on base-100',
    );
    expect(ring?.background).toBe(base);
    expect(ring?.ratio).toBeCloseTo(
      contrastRatio(mixOver(theme.light['color-neutral'] ?? '', FOCUS_RING_SHARE, base), base),
    );
  });

  it('does not treat a non-breaking space in var() as whitespace', () => {
    const theme = generateTheme({
      ...generic,
      overrides: { light: { 'navbar-bg': 'var(--color-neutral\u00a0)' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'navbar-content on navbar-bg',
    );
    expect(pair?.pass).toBe(false);
  });

  it('measures the focus ring before rounding', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, primary: '#abcdef' } });
    const ring = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'focus ring on base-100',
    );
    expect(ring?.ratio).toBeGreaterThanOrEqual(3);
  });

  it('meets AA for the generic seeds', () => {
    expect(failing(generic)).toEqual([]);
  });

  it('adjusts a light yellow warning seed until its pair passes', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, warning: '#f5d76e' } });
    expect(
      contrastRatio(theme.light['color-warning']!, theme.light['color-warning-content']!),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps both the primary text pair and the focus ring for a mid-grey primary', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, primary: '#888888' } });
    for (const scheme of ['light', 'dark'] as const) {
      const tokens = theme[scheme];
      expect(
        contrastRatio(tokens['color-primary']!, tokens['color-primary-content']!),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(
          mixOver(tokens['color-primary']!, 0.7, tokens['color-base-100']!),
          tokens['color-base-100']!,
        ),
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('reaches 3:1 for the focus ring with a light primary seed', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, primary: '#9fd3e0' } });
    const ring = theme.report.find(
      (pair) => pair.scheme === 'light' && pair.name === 'focus ring on base-100',
    );
    expect(ring?.ratio).toBeGreaterThanOrEqual(3);
  });

  it('checks muted text on both bases in dark, where base-100 is the lighter one', () => {
    const theme = generateTheme(generic);
    for (const base of ['color-base-100', 'color-base-200'] as const) {
      expect(contrastRatio(theme.dark['ink-muted']!, theme.dark[base]!)).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it('meets 7:1 for every text pair with the AAA target', () => {
    const report = generateTheme({ ...generic, contrast: 'AAA' }).report;
    for (const pair of report.filter((entry) => entry.kind === 'text')) {
      expect({ pair: `${pair.scheme} ${pair.name}`, passes: pair.ratio >= 7 }).toEqual({
        pair: `${pair.scheme} ${pair.name}`,
        passes: true,
      });
    }
  });

  it('applies an override verbatim and leaves the rest unchanged', () => {
    const base = generateTheme(generic);
    const pinned = generateTheme({ ...generic, overrides: { light: { 'navbar-bg': '#123456' } } });
    expect(pinned.light['navbar-bg']).toBe('#123456');
    expect({ ...pinned.light, 'navbar-bg': base.light['navbar-bg'] }).toEqual(base.light);
    expect(pinned.dark).toEqual(base.dark);
  });

  it('reports an override that fails contrast', () => {
    const theme = generateTheme({
      ...generic,
      overrides: { light: { 'color-primary-content': '#6a8f99' } },
    });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'primary-content on primary',
    );
    expect(pair).toMatchObject({ pass: false, threshold: 4.5 });
    expect(pair?.ratio).toBeLessThan(4.5);
  });

  it('meets AA for random seed sets', () => {
    let seed = 42;
    const random = () => {
      seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
      return seed / 2_147_483_648;
    };
    const hex = () =>
      `#${Math.floor(random() * 0xffffff)
        .toString(16)
        .padStart(6, '0')}`;
    for (let i = 0; i < 200; i += 1) {
      const config = parseThemeConfig({
        version: 1,
        name: 'random',
        colors: { primary: hex(), secondary: hex(), accent: hex(), neutral: hex(), warning: hex() },
      });
      expect({ colors: config.colors, failing: failing(config) }).toEqual({
        colors: config.colors,
        failing: [],
      });
    }
  });
});

describe('RADIUS_PRESET_VALUES', () => {
  it('is frozen, so callers cannot change the generated presets', () => {
    expect(Object.isFrozen(RADIUS_PRESET_VALUES)).toBe(true);
    expect(Object.isFrozen(RADIUS_PRESET_VALUES.soft)).toBe(true);
  });
});
