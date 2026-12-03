import { describe, expect, it } from 'vitest';
import { oklchOf } from './color';
import { parseThemeConfig, type ContrastTarget } from './config';
import { generateTheme } from './derive';
import type { NavbarColor, NavbarStyle } from './roles';

const COLORS = { primary: '#c2410c', secondary: '#7c3aed', accent: '#0f766e', neutral: '#64748b' };

function themeWith(
  navbarColor: NavbarColor | undefined,
  navbar: NavbarStyle = 'strong',
  contrast: ContrastTarget = 'AA',
) {
  return generateTheme(
    parseThemeConfig({
      version: 1,
      name: 'navbar',
      colors: COLORS,
      contrast,
      navbar,
      ...(navbarColor ? { navbarColor } : {}),
    }),
  );
}

const hueOf = (value: string | undefined) => oklchOf(value ?? '#000').h ?? 0;
const chromaOf = (value: string | undefined) => oklchOf(value ?? '#000').c;
const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

describe('navbar colour', () => {
  it('keeps the neutral navbar by default', () => {
    expect(themeWith(undefined).light['navbar-bg']).toBe(themeWith('neutral').light['navbar-bg']);
  });

  it.each(['primary', 'secondary'] as const)('takes the hue of %s', (role) => {
    const { light, dark } = themeWith(role);
    const seedHue = hueOf(COLORS[role]);
    expect(hueGap(hueOf(light['navbar-bg']), seedHue)).toBeLessThan(8);
    expect(hueGap(hueOf(dark['navbar-bg']), seedHue)).toBeLessThan(8);
    expect(chromaOf(light['navbar-bg'])).toBeGreaterThan(
      chromaOf(themeWith('neutral').light['navbar-bg']),
    );
  });

  it('stays a pale tint for the light style', () => {
    const { light } = themeWith('primary', 'light');
    expect(oklchOf(light['navbar-bg'] ?? '#000').l).toBeGreaterThan(0.9);
    expect(hueGap(hueOf(light['navbar-bg']), hueOf(COLORS.primary))).toBeLessThan(10);
  });

  it.each([
    ['primary', 'strong', 'AA'],
    ['primary', 'light', 'AAA'],
    ['secondary', 'strong', 'AAA'],
    ['secondary', 'light', 'AA'],
  ] as const)('passes the navbar pair with %s %s at %s', (role, style, target) => {
    const pairs = themeWith(role, style, target).report.filter(
      (pair) => pair.name === 'navbar-content on navbar-bg',
    );
    expect(pairs).toHaveLength(2);
    expect(pairs.every((pair) => pair.pass)).toBe(true);
  });
});
