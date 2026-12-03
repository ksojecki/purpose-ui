import { describe, expect, it } from 'vitest';
import { contrastRatio, mixOver, oklchOf } from './color';
import { parseThemeConfig, type ContrastTarget } from './config';
import { generateTheme } from './derive';
import { NAVBAR_ACTIVE_SHARE } from './navbarTokens';
import type { NavbarColor, NavbarStyle } from './roles';

const NAVBAR_CASES = (['neutral', 'primary', 'secondary'] as const).flatMap((color) =>
  (['strong', 'light'] as const).map((style) => [color, style] as const),
);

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

const starterNavbar = (navbarColor: NavbarColor) =>
  generateTheme(
    parseThemeConfig({
      version: 1,
      name: 'starter',
      harmony: { base: '#2f6b7a', scheme: 'analogous' },
      navbarColor,
    }),
  ).light['navbar-bg'];

const withHeading = (headingColor?: 'neutral' | 'primary' | 'secondary') =>
  generateTheme(
    parseThemeConfig({
      version: 1,
      name: 'headings',
      colors: COLORS,
      ...(headingColor ? { headingColor } : {}),
    }),
  );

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

  it('visibly changes the starter palette, whose seeds share one hue', () => {
    const neutral = oklchOf(starterNavbar('neutral') ?? '#000');
    for (const role of ['primary', 'secondary'] as const) {
      const navbar = oklchOf(starterNavbar(role) ?? '#000');
      const distance = Math.hypot(navbar.l - neutral.l, navbar.c - neutral.c);
      expect(distance).toBeGreaterThan(0.1);
    }
  });

  it('keeps a grey seed grey instead of inventing a hue', () => {
    const { light } = generateTheme(
      parseThemeConfig({
        version: 1,
        name: 'grey',
        colors: { ...COLORS, primary: '#777777' },
        navbarColor: 'primary',
      }),
    );
    expect(chromaOf(light['navbar-bg'])).toBeLessThan(0.02);
  });
});

describe('navbar current link', () => {
  it.each(['AA', 'AAA'] as const)(
    'keeps the current link readable on a strong grey-seed navbar at %s',
    (contrast) => {
      const theme = generateTheme(
        parseThemeConfig({
          version: 1,
          name: 'grey',
          colors: { ...COLORS, primary: '#777777' },
          contrast,
          navbarColor: 'primary',
        }),
      );
      const pairs = theme.report.filter(
        (pair) => pair.name === 'navbar-content on textured navbar and current link',
      );
      expect(pairs).toHaveLength(2);
      expect(pairs.every((pair) => pair.pass)).toBe(true);
    },
  );

  it.each(NAVBAR_CASES)(
    'measures the texture under the current link for %s %s navbars at AAA',
    (navbarColor, navbar) => {
      const theme = themeWith(navbarColor, navbar, 'AAA');
      for (const scheme of ['light', 'dark'] as const) {
        const tokens = theme[scheme];
        const content = tokens['navbar-content'] ?? '';
        const bar = tokens['navbar-bg'] ?? '';
        const pair = theme.report.find(
          (candidate) =>
            candidate.scheme === scheme &&
            candidate.name === 'navbar-content on textured navbar and current link',
        );
        const plainPill = contrastRatio(content, mixOver(content, NAVBAR_ACTIVE_SHARE, bar));
        expect(pair?.ratio).toBeLessThanOrEqual(plainPill);
        expect(pair?.pass).toBe(true);
      }
    },
  );
});

describe('heading colour', () => {
  it('leaves the heading tokens out by default and for neutral', () => {
    expect(withHeading().light['heading-ink']).toBeUndefined();
    expect(withHeading('neutral').dark['nav-marker']).toBeUndefined();
  });

  it('points headings and the side nav marker at the chosen ink', () => {
    const { light, dark } = withHeading('secondary');
    expect(light['heading-ink']).toBe('var(--color-secondary-ink)');
    expect(dark['nav-marker']).toBe('var(--color-secondary-ink)');
  });

  it('checks heading and marker overrides for contrast', () => {
    const theme = generateTheme(
      parseThemeConfig({
        version: 1,
        name: 'headings',
        colors: COLORS,
        overrides: { light: { 'heading-ink': '#ffffff', 'nav-marker': '#fefefe' } },
      }),
    );
    const failing = theme.report
      .filter((pair) => pair.scheme === 'light' && !pair.pass)
      .map((pair) => pair.name);
    expect(failing).toEqual(
      expect.arrayContaining([
        'heading-ink on base-100',
        'heading-ink on base-200',
        'nav-marker on base-100',
      ]),
    );
  });

  it('measures the secondary ink it points headings at', () => {
    const pair = withHeading('secondary').report.find(
      (entry) => entry.scheme === 'dark' && entry.name === 'heading-ink on base-200',
    );
    expect(pair?.pass).toBe(true);
  });
});
