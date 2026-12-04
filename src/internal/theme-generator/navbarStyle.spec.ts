import { describe, expect, it } from 'vitest';
import { oklchOf } from './color';
import { parseThemeConfig, type ContrastTarget } from './config';
import { generateTheme } from './derive';

function themeWith(
  navbar: 'plain' | 'strong' | 'light' | undefined,
  contrast: ContrastTarget = 'AA',
) {
  return generateTheme(
    parseThemeConfig({
      version: 1,
      name: 'navbar',
      harmony: { base: '#2f6b7a', scheme: 'analogous' },
      contrast,
      ...(navbar ? { navbar } : {}),
    }),
  );
}

const lightness = (value: string | undefined) => oklchOf(value ?? '#000').l;

describe('navbar style', () => {
  it('is plain by default: the page colours in both schemes, whatever navbarColor says', () => {
    for (const theme of [themeWith(undefined), themeWith('plain')]) {
      for (const tokens of [theme.light, theme.dark]) {
        expect(tokens['navbar-bg']).toBe(tokens['color-base-100']);
        expect(tokens['navbar-content']).toBe(tokens['color-base-content']);
      }
    }
  });

  it('follows overridden page colours and keeps an explicit navbar override', () => {
    const theme = generateTheme(
      parseThemeConfig({
        version: 1,
        name: 'navbar',
        harmony: { base: '#2f6b7a', scheme: 'analogous' },
        overrides: {
          light: { 'color-base-100': '#ffffff', 'color-base-content': '#111111' },
          dark: { 'color-base-100': '#101010', 'navbar-bg': '#202020' },
        },
      }),
    );
    expect(theme.light['navbar-bg']).toBe('#ffffff');
    expect(theme.light['navbar-content']).toBe('#111111');
    expect(theme.dark['navbar-bg']).toBe('#202020');
    expect(theme.dark['navbar-content']).toBe(theme.dark['color-base-content']);
    const lightBar = theme.report.find(
      (pair) => pair.scheme === 'light' && pair.name === 'navbar-content on navbar-bg',
    );
    expect(lightBar?.background).toBe('#ffffff');
  });

  it('copies resolved page colours, so a page alias to the navbar cannot loop', () => {
    const plain = themeWith('plain');
    const theme = generateTheme(
      parseThemeConfig({
        version: 1,
        name: 'navbar',
        harmony: { base: '#2f6b7a', scheme: 'analogous' },
        overrides: {
          light: { 'color-base-100': 'var(--navbar-bg)' },
          dark: { 'color-base-content': 'var(--color-primary-content)' },
        },
      }),
    );
    expect(theme.light['navbar-bg']).toBe(plain.light['navbar-bg']);
    expect(theme.dark['navbar-content']).toBe(theme.dark['color-primary-content']);
    for (const pair of theme.report.filter((entry) => entry.name.startsWith('navbar-content'))) {
      expect(pair.background).toMatch(/^#/);
      expect(pair.foreground).toMatch(/^#/);
    }
  });

  it('keeps the dark navbar when asked', () => {
    expect(lightness(themeWith('strong').light['navbar-bg'])).toBeLessThan(0.4);
  });

  it('gives a pale navbar with dark text in the light scheme', () => {
    const { light } = themeWith('light');
    expect(lightness(light['navbar-bg'])).toBeGreaterThan(0.9);
    expect(lightness(light['navbar-bg'])).toBeGreaterThan(lightness(light['color-base-200']));
    expect(lightness(light['navbar-content'])).toBeLessThan(lightness(light['navbar-bg']));
  });

  it('raises the navbar above base-100 in the dark scheme', () => {
    const { dark } = themeWith('light');
    expect(lightness(dark['navbar-bg'])).toBeGreaterThan(lightness(dark['color-base-100']));
  });

  it('keeps neutral hue', () => {
    const theme = themeWith('light');
    const navbarHue = oklchOf(theme.light['navbar-bg'] ?? '#000').h ?? 0;
    const neutralHue = oklchOf(theme.light['color-neutral'] ?? '#000').h ?? 0;
    expect(Math.abs(navbarHue - neutralHue)).toBeLessThan(5);
  });

  it.each(['AA', 'AAA'] as const)('passes the navbar pair at %s in both schemes', (target) => {
    const pairs = themeWith('light', target).report.filter(
      (pair) => pair.name === 'navbar-content on navbar-bg',
    );
    expect(pairs).toHaveLength(2);
    expect(pairs.every((pair) => pair.pass)).toBe(true);
  });

  it.each(['plain', 'light', 'strong'] as const)(
    'reports two navbar pairs per scheme for a %s navbar',
    (navbar) => {
      const { report } = themeWith(navbar);
      for (const scheme of ['light', 'dark'] as const) {
        const names = report
          .filter((pair) => pair.scheme === scheme && pair.name.startsWith('navbar-content'))
          .map((pair) => pair.name);
        expect(names).toEqual(['navbar-content on navbar-bg', 'navbar-content on current link']);
      }
    },
  );
});
