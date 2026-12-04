import { defaultThemeConfig, parseThemeConfig } from './config';
import { generateTheme } from './derive';

describe('Tactile theme', () => {
  it('keeps palette tokens and applies depth defaults separately in light and dark', () => {
    const baseline = generateTheme(defaultThemeConfig);
    const tactile = generateTheme({ ...defaultThemeConfig, style: 'tactile' });
    expect(tactile.light['action-shadow']).toBeDefined();
    expect(tactile.dark['recessed-shadow']).toBeDefined();
    expect(tactile.light['surface-highlight']).not.toBe(tactile.dark['surface-highlight']);
    expect(tactile.light['color-primary']).toBe(baseline.light['color-primary']);
    expect(tactile.dark['color-primary']).toBe(baseline.dark['color-primary']);
    expect(tactile.report).toEqual(baseline.report);
  });

  it.each(['default', 'tactile'] as const)('applies each scheme’s overrides in %s', (style) => {
    const config = parseThemeConfig({
      ...defaultThemeConfig,
      name: 'studio',
      style,
      colors: { ...defaultThemeConfig.colors, primary: '#714b72' },
      navbar: 'strong',
      navbarColor: 'primary',
      overrides: {
        light: { 'action-shadow': 'none', 'control-border': '#ffffff' },
        dark: { 'action-shadow': '0 1px 2px black', 'control-border': '#aaaaaa' },
      },
    });
    const theme = generateTheme(config);
    expect(theme.light['action-shadow']).toBe('none');
    expect(theme.dark['action-shadow']).toBe('0 1px 2px black');
    const boundaries = theme.report.filter((pair) => pair.name === 'control-border on base-100');
    expect(boundaries).toEqual([
      expect.objectContaining({ scheme: 'light', foreground: '#ffffff', pass: false }),
      expect.objectContaining({ scheme: 'dark', foreground: '#aaaaaa', pass: true }),
    ]);
  });
});
