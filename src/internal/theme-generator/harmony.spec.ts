import { HARMONY_SCHEMES, harmonySeeds, type HarmonyScheme } from './harmony';
import { oklchOf } from './color';
import { generateTheme } from './derive';

const BASE = '#2f6b7a';

function hueDistance(a: number, b: number) {
  const diff = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(diff, 360 - diff);
}

const offsets: [HarmonyScheme, number, number][] = [
  ['analogous', 30, -30],
  ['complementary', 0, 180],
  ['split-complementary', 150, 210],
  ['triadic', 120, 240],
  ['tetradic', 90, 180],
];

describe('harmonySeeds', () => {
  it.each(offsets)('rotates the hue for %s', (scheme, secondary, accent) => {
    const seeds = harmonySeeds(BASE, scheme);
    const base = oklchOf(BASE).h ?? 0;
    expect(seeds.primary).toBe(BASE);
    expect(hueDistance(oklchOf(seeds.secondary).h ?? 0, base + secondary)).toBeLessThan(3);
    expect(hueDistance(oklchOf(seeds.accent).h ?? 0, base + accent)).toBeLessThan(3);
  });

  it('makes secondary calmer and lighter and accent louder than primary', () => {
    const seeds = harmonySeeds(BASE, 'analogous');
    const primary = oklchOf(seeds.primary);
    const secondary = oklchOf(seeds.secondary);
    const accent = oklchOf(seeds.accent);
    expect(secondary.l - primary.l).toBeCloseTo(0.06, 2);
    expect(secondary.c).toBeLessThan(primary.c);
    expect(accent.c).toBeGreaterThan(primary.c);
    expect(accent.l).toBeCloseTo(primary.l, 2);
  });

  it('halves secondary chroma for complementary', () => {
    const seeds = harmonySeeds(BASE, 'complementary');
    expect(oklchOf(seeds.secondary).c / oklchOf(BASE).c).toBeCloseTo(0.5, 1);
  });

  it('keeps a vivid accent in sRGB at its offset hue', () => {
    const base = '#ff0066';
    const accent = oklchOf(harmonySeeds(base, 'triadic').accent);
    expect(accent.c).toBeLessThanOrEqual(0.3);
    expect(hueDistance(accent.h ?? 0, (oklchOf(base).h ?? 0) + 240)).toBeLessThan(3);
  });

  it('steps lightness for monochromatic, keeping the hue', () => {
    const seeds = harmonySeeds(BASE, 'monochromatic');
    const base = oklchOf(BASE);
    const secondary = oklchOf(seeds.secondary);
    const accent = oklchOf(seeds.accent);
    expect(secondary.l - base.l).toBeCloseTo(0.12, 2);
    expect(base.l - accent.l).toBeCloseTo(0.12, 2);
    expect(hueDistance(secondary.h ?? 0, base.h ?? 0)).toBeLessThan(3);
    expect(hueDistance(accent.h ?? 0, base.h ?? 0)).toBeLessThan(3);
  });

  it.each(['#ffffff', '#000000', '#f5f0d0', '#101820'])(
    'keeps monochromatic seeds 0.1 apart in lightness for %s',
    (base) => {
      const [p, s, a] = Object.values(harmonySeeds(base, 'monochromatic')).map(
        (seed) => oklchOf(seed).l,
      );
      expect(Math.abs(p - s)).toBeGreaterThanOrEqual(0.1);
      expect(Math.abs(p - a)).toBeGreaterThanOrEqual(0.1);
      expect(Math.abs(s - a)).toBeGreaterThanOrEqual(0.1);
    },
  );

  it('tints neutral with the base hue at low chroma', () => {
    const neutral = oklchOf(harmonySeeds(BASE, 'triadic').neutral);
    expect(neutral.l).toBeCloseTo(0.3, 2);
    expect(neutral.c).toBeLessThanOrEqual(0.021);
    expect(hueDistance(neutral.h ?? 0, oklchOf(BASE).h ?? 0)).toBeLessThan(5);
  });

  it.each(HARMONY_SCHEMES)('keeps a grey base achromatic for %s', (scheme) => {
    const seeds = harmonySeeds('#808080', scheme);
    for (const seed of Object.values(seeds)) {
      expect(oklchOf(seed).c).toBeLessThan(0.005);
    }
    expect(
      generateTheme({ version: 1, name: 'grey', colors: seeds }).report.filter(
        (pair) => !pair.pass,
      ),
    ).toEqual([]);
  });

  // About 1,200 full themes: it took 4.6 s of the default 5 s on CI runners, so it gets its own budget.
  it('meets AA for random bases in every scheme', { timeout: 20_000 }, () => {
    let seed = 42;
    const random = () => {
      seed = (seed * 1_103_515_245 + 12_345) % 2 ** 31;
      return seed / 2 ** 31;
    };
    const failing: string[] = [];
    for (let i = 0; i < 200; i += 1) {
      const base = `#${Math.floor(random() * 0xffffff)
        .toString(16)
        .padStart(6, '0')}`;
      for (const scheme of HARMONY_SCHEMES) {
        const theme = generateTheme({ version: 1, name: 'x', colors: harmonySeeds(base, scheme) });
        if (theme.report.some((pair) => !pair.pass)) {
          failing.push(`${base} ${scheme}`);
        }
      }
    }
    expect(failing).toEqual([]);
  });
});
