import { describe, expect, it } from 'vitest';
import { parseThemeConfig } from './config';
import { generateTheme } from './derive';

describe('highlight share with overrides', () => {
  it('sizes the highlight for an overridden base-content', () => {
    const config = parseThemeConfig({
      version: 1,
      name: 'grey-text',
      harmony: { base: '#2f6b7a', scheme: 'analogous' },
      overrides: { dark: { 'color-base-content': '#b4b4b4' } },
    });
    const highlight = generateTheme(config).report.find(
      (pair) => pair.scheme === 'dark' && pair.name === 'base-content on highlight',
    );
    expect(highlight?.pass).toBe(true);
  });

  it('keeps an overridden highlight share', () => {
    const config = parseThemeConfig({
      version: 1,
      name: 'fixed-share',
      harmony: { base: '#2f6b7a', scheme: 'analogous' },
      overrides: { dark: { 'color-base-content': '#b4b4b4', 'highlight-share': '34%' } },
    });
    expect(generateTheme(config).dark['highlight-share']).toBe('34%');
  });
});
