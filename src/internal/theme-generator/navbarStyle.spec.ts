import { describe, expect, it } from 'vitest';
import { oklchOf } from './color';
import { parseThemeConfig, type ContrastTarget } from './config';
import { generateTheme } from './derive';

function themeWith(navbar: 'strong' | 'light' | undefined, contrast: ContrastTarget = 'AA') {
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
  it('keeps the dark navbar by default', () => {
    expect(themeWith(undefined).light['navbar-bg']).toBe(themeWith('strong').light['navbar-bg']);
    expect(lightness(themeWith(undefined).light['navbar-bg'])).toBeLessThan(0.4);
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
});
