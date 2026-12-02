import { converter, formatHex } from 'culori';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { generated, exportedConfig, STARTER_CONFIG } from './generatorConfig';
import {
  baseLightness,
  resetRole,
  resetToHarmony,
  setRoleColor,
  turnHarmony,
  wheelHandles,
  withBaseLightness,
} from './colourRoles';

const seedsOf = (config: typeof STARTER_CONFIG) => generated(config).seeds;

const toOklch = converter('oklch');
const oklch = (hex: string | undefined) => {
  const color = toOklch(hex ?? '#000000');
  return { l: color?.l ?? 0, c: color?.c ?? 0, h: color?.h ?? 0 };
};
const hueGap = (a: number, b: number) => ((a - b + 540) % 360) - 180;
const triadic: ThemeConfigInput = {
  ...STARTER_CONFIG,
  harmony: { base: '#2f6b7a', scheme: 'triadic' },
};
const accentOf = (config: ThemeConfigInput) => wheelHandles(config, seedsOf(config))[2];
const shifted = (hex: string, turn: number, scale: number) => {
  const color = oklch(hex);
  return formatHex({ mode: 'oklch', l: color.l, c: color.c * scale, h: color.h + turn });
};

describe('colour roles', () => {
  it('draws primary as the main handle and the harmony seeds as linked', () => {
    const handles = wheelHandles(STARTER_CONFIG, seedsOf(STARTER_CONFIG));
    expect(handles.map((handle) => [handle.id, handle.kind])).toEqual([
      ['primary', 'main'],
      ['secondary', 'linked'],
      ['accent', 'linked'],
    ]);
    expect(handles[0]?.value).toBe(STARTER_CONFIG.harmony?.base);
  });

  it('moves the harmony base when primary is dragged, without pinning', () => {
    const next = setRoleColor(STARTER_CONFIG, 'primary', '#7a2f4b');
    expect(next.harmony?.base).toBe('#7a2f4b');
    expect(exportedConfig(next)).not.toHaveProperty('colors');
    expect(wheelHandles(next, seedsOf(next))[1]?.value).not.toBe(
      wheelHandles(STARTER_CONFIG, seedsOf(STARTER_CONFIG))[1]?.value,
    );
  });

  it('pins a dragged accent and resets it', () => {
    const pinned = setRoleColor(STARTER_CONFIG, 'accent', '#a65f33');
    expect(wheelHandles(pinned, seedsOf(pinned))[2]).toMatchObject({
      kind: 'free',
      value: '#a65f33',
    });
    expect(exportedConfig(pinned)).toEqual({
      ...STARTER_CONFIG,
      colors: { accent: '#a65f33' },
    });
    expect(exportedConfig(resetRole(pinned, 'accent'))).not.toHaveProperty('colors');
  });

  it('resets seeds to the harmony and keeps status colours', () => {
    const pinned = setRoleColor(
      setRoleColor(STARTER_CONFIG, 'accent', '#a65f33'),
      'error',
      '#cc0000',
    );
    expect(resetToHarmony(pinned).colors).toEqual({
      error: '#cc0000',
    });
  });

  it('changes the base lightness and keeps the hue', () => {
    const lighter = withBaseLightness(STARTER_CONFIG, 0.7);
    expect(baseLightness(lighter)).toBeCloseTo(0.7, 2);
    expect(lighter.harmony?.base).toMatch(/^#[0-9a-f]{6}$/);
  });

  describe('turning the harmony from a linked handle', () => {
    it('turns the base and every linked seed by the dragged hue, pinning nothing', () => {
      const accent = accentOf(triadic)?.value ?? '';
      const next = turnHarmony(triadic, seedsOf(triadic), 'accent', shifted(accent, 20, 1));
      // Hex rounding moves a low-chroma hue by about a degree.
      expect(Math.abs(hueGap(oklch(next.harmony?.base).h, oklch('#2f6b7a').h) - 20)).toBeLessThan(
        2,
      );
      expect(next.colors).toBeUndefined();
      expect(accentOf(next)?.kind).toBe('linked');
      const secondaryBefore = oklch(wheelHandles(triadic, seedsOf(triadic))[1]?.value).h;
      const secondaryAfter = oklch(wheelHandles(next, seedsOf(next))[1]?.value).h;
      expect(hueGap(secondaryAfter, secondaryBefore)).toBeCloseTo(20, -1);
    });

    it('scales the base chroma by the dragged chroma and keeps the base lightness', () => {
      const secondary = wheelHandles(triadic, seedsOf(triadic))[1]?.value ?? '';
      const next = turnHarmony(triadic, seedsOf(triadic), 'secondary', shifted(secondary, 0, 1.25));
      expect(oklch(next.harmony?.base).c / oklch('#2f6b7a').c).toBeCloseTo(1.25, 1);
      expect(oklch(next.harmony?.base).l).toBeCloseTo(oklch('#2f6b7a').l, 2);
    });

    it('adds chroma when the dragged seed was grey', () => {
      const grey: ThemeConfigInput = {
        ...triadic,
        harmony: { base: '#777777', scheme: 'triadic' },
      };
      const next = turnHarmony(grey, seedsOf(grey), 'accent', '#7f7468');
      expect(oklch(next.harmony?.base).c).toBeGreaterThan(0.01);
    });

    it('turns a monochromatic harmony directly', () => {
      const mono: ThemeConfigInput = {
        ...STARTER_CONFIG,
        harmony: { base: '#2f6b7a', scheme: 'monochromatic' },
      };
      const accent = accentOf(mono)?.value ?? '';
      const next = turnHarmony(mono, seedsOf(mono), 'accent', shifted(accent, -30, 1));
      expect(Math.abs(hueGap(oklch(next.harmony?.base).h, oklch('#2f6b7a').h) + 30)).toBeLessThan(
        2,
      );
    });
  });
});
