import { hexOf, oklchOf } from './color';
import { parseThemeConfig, type ThemeConfig } from './config';
import { generateTheme } from './derive';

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

function hueGap(a: number | undefined, b: number | undefined) {
  const diff = Math.abs((a ?? 0) - (b ?? 0)) % 360;
  return Math.min(diff, 360 - diff);
}

const harmonyConfig = (base: string, scheme: string, extra: Record<string, unknown> = {}) =>
  parseThemeConfig({ version: 1, name: 'x', harmony: { base, scheme }, ...extra });

const darkPrimaryL = (primary: string) =>
  oklchOf(
    generateTheme({ ...generic, colors: { ...generic.colors, primary } }).dark['color-primary']!,
  ).l;

describe('dark role fills', () => {
  it('keeps a lighter seed lighter in dark', () => {
    const dark = darkPrimaryL;
    expect(dark(hexOf(0.7, 0.08, 220))).toBeGreaterThan(dark(hexOf(0.4, 0.08, 220)));
  });
});

describe('tint', () => {
  const surfaces = [
    'color-base-100',
    'color-base-200',
    'color-base-300',
    'paper-dark',
    'paper-border',
  ] as const;

  it('leaves surfaces grey at 0', () => {
    const theme = generateTheme({ ...generic, tint: 0 });
    for (const token of surfaces) {
      expect(oklchOf(theme.light[token]!).c).toBeLessThan(0.002);
      expect(oklchOf(theme.dark[token]!).c).toBeLessThan(0.002);
    }
  });

  it('tints surfaces along neutral at 100 and keeps every pair passing', () => {
    const neutral = hexOf(0.3, 0.06, 30);
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, neutral }, tint: 100 });
    const base300 = oklchOf(theme.light['color-base-300']!);
    expect(base300.c).toBeGreaterThanOrEqual(0.04);
    expect(hueGap(base300.h, 30)).toBeLessThan(3);
    expect(theme.report.filter((pair) => !pair.pass)).toEqual([]);
  });

  it('keeps the default near the old 0.012 cap', () => {
    const vivid = { ...generic, colors: { ...generic.colors, neutral: '#7a2f9f' } };
    expect(oklchOf(generateTheme(vivid).light['color-base-100']!).c).toBeLessThanOrEqual(0.012);
  });
});

describe('navbar', () => {
  it('takes neutral hue, not primary', () => {
    const neutral = hexOf(0.3, 0.03, 40);
    const theme = generateTheme({
      ...generic,
      navbar: 'strong',
      colors: { ...generic.colors, primary: hexOf(0.5, 0.1, 220), neutral },
    });
    expect(hueGap(oklchOf(theme.light['navbar-bg']!).h, 40)).toBeLessThan(3);
  });

  it('stays grey for a grey neutral', () => {
    const theme = generateTheme({
      ...generic,
      navbar: 'strong',
      colors: { ...generic.colors, neutral: '#808080' },
    });
    expect(oklchOf(theme.light['navbar-bg']!).c).toBeLessThan(0.005);
  });
});

describe('ink tokens', () => {
  it('darkens a light accent until it reads on base-100, base-200 and its soft mix', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, accent: '#f4d35e' } });
    const ink = theme.light['color-accent-ink']!;
    expect(oklchOf(ink).l).toBeLessThan(oklchOf(theme.light['color-accent']!).l);
    const pairs = theme.report.filter(
      (pair) => pair.scheme === 'light' && pair.name.startsWith('accent-ink'),
    );
    expect(pairs.map((pair) => pair.name)).toEqual([
      'accent-ink on base-100',
      'accent-ink on base-200',
      'accent-ink on accent-soft',
    ]);
    expect(pairs.every((pair) => pair.pass)).toBe(true);
  });

  it('keeps link text readable for a pale primary', () => {
    const theme = generateTheme({ ...generic, colors: { ...generic.colors, primary: '#7fc8d8' } });
    const pair = theme.report.find(
      (entry) => entry.scheme === 'light' && entry.name === 'primary-ink on base-100',
    );
    expect(pair?.ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps each role hue within 3 degrees', () => {
    const theme = generateTheme(generic);
    for (const scheme of ['light', 'dark'] as const) {
      for (const role of [
        'primary',
        'secondary',
        'accent',
        'info',
        'success',
        'warning',
        'error',
      ] as const) {
        const fill = oklchOf(theme[scheme][`color-${role}`]!);
        const ink = oklchOf(theme[scheme][`color-${role}-ink`]!);
        // An ink near grey has no meaningful hue, so its gap counts as zero.
        const gap = ink.c > 0.02 ? hueGap(ink.h, fill.h) : 0;
        expect(gap).toBeLessThan(3);
      }
    }
  });
});

const chart = (config: ThemeConfig, scheme: 'light' | 'dark') =>
  [1, 2, 3, 4, 5, 6].map((slot) =>
    oklchOf(generateTheme(config)[scheme][`chart-${slot}` as 'chart-1']!),
  );

describe('chart tokens', () => {
  it('starts with the harmony hues and fills the gaps between them', () => {
    const config = harmonyConfig('#2f6b7a', 'triadic');
    const slots = chart(config, 'light');
    expect(hueGap(slots[0].h, oklchOf(config.colors.primary).h)).toBeLessThan(3);
    expect(hueGap(slots[1].h, oklchOf(config.colors.secondary).h)).toBeLessThan(3);
    expect(hueGap(slots[2].h, oklchOf(config.colors.accent).h)).toBeLessThan(3);
    for (const slot of slots.slice(3)) {
      expect(
        Math.min(...slots.slice(0, 3).map((taken) => hueGap(slot.h, taken.h))),
      ).toBeGreaterThan(40);
    }
  });

  it('gives six distinct hues for a monochromatic harmony', () => {
    const slots = chart(harmonyConfig('#2f6b7a', 'monochromatic'), 'light');
    for (const [index, slot] of slots.entries()) {
      for (const other of slots.slice(index + 1)) {
        expect(hueGap(slot.h, other.h)).toBeGreaterThanOrEqual(12);
      }
    }
  });

  it.each(['analogous', 'complementary', 'triadic', 'monochromatic'])(
    'keeps neighbouring slots 0.06 apart in lightness at AA for %s',
    (scheme) => {
      for (const side of ['light', 'dark'] as const) {
        const slots = chart(harmonyConfig('#2f6b7a', scheme), side);
        for (let index = 1; index < slots.length; index += 1) {
          expect(Math.abs(slots[index].l - slots[index - 1].l)).toBeGreaterThanOrEqual(0.06);
        }
      }
    },
  );

  it('reaches the target for every chart content pair, AA and AAA', () => {
    for (const contrast of ['AA', 'AAA'] as const) {
      const theme = generateTheme({ ...harmonyConfig('#d4419e', 'split-complementary'), contrast });
      const chartPairs = theme.report.filter((pair) => pair.name.startsWith('chart-'));
      expect(chartPairs).toHaveLength(12);
      expect(chartPairs.filter((pair) => !pair.pass)).toEqual([]);
    }
  });
});
