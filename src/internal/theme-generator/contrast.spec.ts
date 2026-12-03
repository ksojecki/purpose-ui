import { contrastRatio, mixOklab } from './color';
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

function pairNamed(config: ThemeConfig, scheme: 'light' | 'dark', name: string) {
  return generateTheme(config).report.find(
    (entry) => entry.scheme === scheme && entry.name === name,
  );
}

function withHighlightShare(value: string): ThemeConfig {
  return { ...generic, overrides: { dark: { 'highlight-share': value } } };
}

describe('mixed backgrounds in the contrast report', () => {
  it('follows an aliased soft share to its percentage', () => {
    const config: ThemeConfig = {
      ...generic,
      overrides: {
        light: { 'role-soft-share': 'var(--highlight-share)', 'highlight-share': '100%' },
      },
    };
    const theme = generateTheme(config);
    const pair = pairNamed(config, 'light', 'secondary-ink on secondary-soft');
    expect(pair?.background).toBe(theme.light['color-secondary']);
    expect(pair?.pass).toBe(false);
  });

  it('fails a share it cannot read instead of treating it as 0%', () => {
    const config: ThemeConfig = {
      ...generic,
      overrides: { light: { 'role-soft-share': 'calc(10% + 6%)' } },
    };
    const pair = pairNamed(config, 'light', 'primary-ink on primary-soft');
    expect(pair?.ratio).toBe(0);
    expect(pair?.pass).toBe(false);
  });

  it.each(['.5%', '+0.5%', '5e-1%'])('reads %s as the same share as 0.5%%', (share) => {
    const pair = pairNamed(withHighlightShare(share), 'dark', 'base-content on highlight');
    const plain = pairNamed(withHighlightShare('0.5%'), 'dark', 'base-content on highlight');
    expect(pair?.ratio).toBe(plain?.ratio);
    expect(pair?.ratio ?? 0).toBeGreaterThan(0);
  });

  it('measures the unrounded mix the browser paints', () => {
    const theme = generateTheme(generic);
    const pair = pairNamed(generic, 'light', 'error-ink on error-soft');
    const painted = mixOklab(theme.light['color-error']!, 0.16, theme.light['color-base-100']!);
    expect(pair?.ratio).toBe(contrastRatio(theme.light['color-error-ink']!, painted));
  });

  it('checks selected text on the highlight and lowers the share to pass AAA on a white base', () => {
    const config = parseThemeConfig({
      version: 1,
      name: 'white',
      contrast: 'AAA',
      harmony: { base: '#ffffff', scheme: 'analogous' },
    });
    const theme = generateTheme(config);
    for (const scheme of ['light', 'dark'] as const) {
      const pair = theme.report.find(
        (entry) => entry.scheme === scheme && entry.name === 'base-content on highlight',
      );
      expect(pair?.pass).toBe(true);
    }
  });

  it('reports a highlight share override that makes selected text unreadable', () => {
    const config: ThemeConfig = {
      ...generic,
      overrides: { dark: { 'highlight-share': '100%' } },
    };
    expect(pairNamed(config, 'dark', 'base-content on highlight')?.pass).toBe(false);
  });

  it('fails a highlight that is the page background, which hides the selection', () => {
    const config: ThemeConfig = {
      ...generic,
      overrides: {
        light: {
          'color-base-100': '#fff',
          'color-base-200': '#fff',
          'color-base-300': '#fff',
          'color-base-content': '#767676',
          'color-accent': '#000',
        },
      },
    };
    const theme = generateTheme(config);
    expect(theme.light['highlight-share']).toBe('0%');
    expect(pairNamed(config, 'light', 'base-content on highlight')?.pass).toBe(false);
  });
});
