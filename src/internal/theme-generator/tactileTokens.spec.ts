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

  it('adds a light rim and a deeper recess in dark only', () => {
    const tactile = generateTheme({ ...defaultThemeConfig, style: 'tactile' });
    const rim = '0 0 0 1px rgb(255 255 255 / 0.05)';
    expect(tactile.dark['paper-shadow']).toContain(rim);
    expect(tactile.light['paper-shadow']).not.toContain(rim);
    expect(tactile.dark['panel-shadow']).not.toContain(rim);
    expect(tactile.dark['recessed-shadow']).toMatch(/^inset 0 2px 4px /);
    expect(tactile.light['recessed-shadow']).toMatch(/^inset 0 1px 2px /);
  });

  it('lifts hovered actions above their resting shadow', () => {
    const tactile = generateTheme({ ...defaultThemeConfig, style: 'tactile' });
    for (const scheme of ['light', 'dark'] as const) {
      expect(tactile[scheme]['action-shadow']).toContain('var(--elevation-1)');
      expect(tactile[scheme]['action-hover-shadow']).toContain('var(--elevation-2)');
    }
  });

  it('leaves the hover token unset in Default', () => {
    const baseline = generateTheme(defaultThemeConfig);
    expect(baseline.light['action-hover-shadow']).toBeUndefined();
    expect(baseline.dark['action-hover-shadow']).toBeUndefined();
  });

  it('accepts a hover override', () => {
    const config = parseThemeConfig({
      ...defaultThemeConfig,
      style: 'tactile',
      overrides: { light: { 'action-hover-shadow': 'none' } },
    });
    expect(generateTheme(config).light['action-hover-shadow']).toBe('none');
  });

  it('switches Range to the knob in Tactile only', () => {
    const tactile = generateTheme({ ...defaultThemeConfig, style: 'tactile' });
    const baseline = generateTheme(defaultThemeConfig);
    for (const scheme of ['light', 'dark'] as const) {
      expect(tactile[scheme]['range-knob']).toBe('1');
      expect(baseline[scheme]['range-knob']).toBeUndefined();
    }
  });

  it('keeps the Default Range shape in one scheme when overridden', () => {
    const config = parseThemeConfig({
      ...defaultThemeConfig,
      style: 'tactile',
      overrides: { light: { 'range-knob': '0' } },
    });
    const theme = generateTheme(config);
    expect(theme.light['range-knob']).toBe('0');
    expect(theme.dark['range-knob']).toBe('1');
  });

  it('turns choice thumbs into caps in Tactile only', () => {
    const tactile = generateTheme({ ...defaultThemeConfig, style: 'tactile' });
    const baseline = generateTheme(defaultThemeConfig);
    for (const scheme of ['light', 'dark'] as const) {
      expect(tactile[scheme]['choice-cap']).toBe('1');
      expect(baseline[scheme]['choice-cap']).toBeUndefined();
    }
    const config = parseThemeConfig({
      ...defaultThemeConfig,
      style: 'tactile',
      overrides: { dark: { 'choice-cap': '0' } },
    });
    expect(generateTheme(config).dark['choice-cap']).toBe('0');
  });
});
