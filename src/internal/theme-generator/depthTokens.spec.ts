import { readFileSync } from 'node:fs';
import { parseThemeConfig } from './config';
import { generateTheme, RADIUS_PRESET_VALUES } from './derive';

const DEPTH_TOKENS = [
  'paper-shadow',
  'elevation-1',
  'elevation-2',
  'elevation-3',
  'surface-highlight',
] as const;

/** Each palette tints its light shadows with its own neutral, so compare the shape and the alphas only. */
function shadowShape(value: string) {
  return value.replaceAll(/rgb\(\d+ \d+ \d+ \//g, 'rgb(C /');
}

/** The value of a custom property in the light (first) or dark (second) block of a palette file. */
function paletteToken(css: string, scheme: 'light' | 'dark', token: string) {
  const blocks = css.split('@plugin "daisyui/theme"').slice(1);
  const block = scheme === 'light' ? blocks[0] : blocks[1];
  const match = new RegExp(`--${token}: ([^;]+);`).exec(block ?? '');
  return match?.[1];
}

describe('depth tokens', () => {
  const theme = generateTheme(
    parseThemeConfig({
      version: 1,
      name: 'acme',
      colors: { primary: '#2f6b7a', secondary: '#5a5f9a', accent: '#a65f33', neutral: '#2f3742' },
    }),
  );

  it.each(['generic', 'budget', 'traffic', 'roadsign'])(
    'generated themes match the %s palette',
    (palette) => {
      const css = readFileSync(`themes/${palette}.css`, 'utf8');
      for (const token of DEPTH_TOKENS) {
        expect(shadowShape(paletteToken(css, 'light', token) ?? '')).toBe(
          shadowShape(theme.light[token] ?? ''),
        );
        expect(paletteToken(css, 'dark', token)).toBe(theme.dark[token]);
      }
    },
  );

  it('has no paper highlight on surfaces', () => {
    expect(theme.light['surface-highlight']).toBe('transparent');
    expect(theme.dark['surface-highlight']).toBe('transparent');
  });

  it('keeps the built-in radii on the soft preset', () => {
    const css = readFileSync('themes/generic.css', 'utf8');
    expect(paletteToken(css, 'light', 'radius-field')).toBe(
      `${RADIUS_PRESET_VALUES.soft.field}rem`,
    );
    expect(paletteToken(css, 'light', 'radius-box')).toBe(`${RADIUS_PRESET_VALUES.soft.box}rem`);
  });
});
