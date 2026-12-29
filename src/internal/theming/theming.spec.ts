import { readFileSync } from 'node:fs';
import { generateTheme } from '../theme-generator/derive';
import { parseThemeConfig, type ThemeConfigInput } from '../theme-generator/config';
import { THEME_SHEET_PROPERTY, applyTheme, removeTheme } from './applyTheme';
import { PACKAGE_VERSION } from './packageVersion';
import {
  clearStoredTheme,
  readStoredTheme,
  storeTheme,
  storedThemeSnapshot,
  themeName,
} from './storedTheme';
import { themeStyleText } from './styleText';

const input: ThemeConfigInput = {
  version: 1,
  name: 'mine',
  harmony: { base: '#2f6b7a', scheme: 'triadic' },
  colors: { accent: '#a65f33' },
};
const theme = generateTheme(parseThemeConfig(input));
const sheets = () => document.adoptedStyleSheets;

afterEach(() => {
  removeTheme();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('themeStyleText', () => {
  it('writes a light and a dark rule with every token in order', () => {
    const css = themeStyleText(theme);
    expect(css).toMatch(
      /^\[data-theme="mine"\] \{\n {2}color-scheme: light;\n {2}--color-primary: #2f6b7a;/,
    );
    expect(css).toContain('[data-theme="mine-dark"] {\n  color-scheme: dark;');
    expect(css).toContain(
      '--focus-ring-color: color-mix(in srgb, var(--color-primary) 70%, transparent);',
    );
    expect(css.indexOf('--color-primary:')).toBeLessThan(css.indexOf('--color-base-100:'));
  });
});

describe('applyTheme', () => {
  it('keeps one adopted sheet and replaces it', () => {
    applyTheme(theme);
    applyTheme(generateTheme(parseThemeConfig({ ...input, name: 'other' })));
    expect(sheets()).toHaveLength(1);
    const text = [...sheets()[0].cssRules].map((rule) => rule.cssText).join('\n');
    expect(text).toContain('[data-theme="other"]');
    expect(text).not.toContain('[data-theme="mine"]');
  });

  it('removes the sheet', () => {
    applyTheme(theme);
    removeTheme();
    expect(sheets()).toHaveLength(0);
    expect(THEME_SHEET_PROPERTY in document).toBe(false);
  });

  it.each(['generic', 'ocean', 'forest', 'ember'])('refuses the built-in name %s', (name) => {
    expect(() => applyTheme({ ...theme, name })).toThrow('built-in palette');
  });
});

describe('stored theme', () => {
  it('round-trips the config as written', () => {
    storeTheme('key', input, 'dark');
    const stored = readStoredTheme('key');
    expect(stored).toMatchObject({
      version: 1,
      generator: PACKAGE_VERSION,
      config: input,
      scheme: 'dark',
    });
    expect(stored?.css).toBe(themeStyleText(theme));
  });

  it.each([
    'not json',
    '{"version":2}',
    JSON.stringify({
      version: 1,
      generator: 'x',
      scheme: 'dark',
      css: '',
      config: { version: 1, name: 'mine' },
    }),
  ])('returns null for a corrupt entry: %s', (raw) => {
    localStorage.setItem('raw', raw);
    expect(readStoredTheme('raw')).toBeNull();
  });

  it('keeps the theme for this page when storage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => storeTheme('blocked', input, 'light')).not.toThrow();
    expect(readStoredTheme('blocked')?.config).toEqual(input);
    clearStoredTheme('blocked');
    expect(readStoredTheme('blocked')).toBeNull();
  });

  it('regenerates CSS from another version without writing storage', () => {
    const stale = JSON.stringify({
      version: 1,
      generator: '0.0.1',
      config: input,
      scheme: 'light',
      css: 'old',
    });
    localStorage.setItem('stale', stale);
    expect(readStoredTheme('stale')?.css).toBe(themeStyleText(theme));
    expect(localStorage.getItem('stale')).toBe(stale);
    expect(storedThemeSnapshot('stale')).toBe(stale);
  });

  it('names the light and dark theme', () => {
    expect(themeName(input, 'light', true)).toBe('mine');
    expect(themeName(input, 'dark', false)).toBe('mine-dark');
    expect(themeName(input, 'system', true)).toBe('mine-dark');
    expect(themeName(input, 'system', false)).toBe('mine');
  });
});

describe('theme-init.js', () => {
  const source = readFileSync('theme-init.js', 'utf8');

  function runInit(dataset: Record<string, string>) {
    const script = document.createElement('script');
    Object.assign(script.dataset, dataset);
    vi.spyOn(document, 'currentScript', 'get').mockReturnValue(script);
    // The file is a classic script, as browsers run it.
    new Function(source)();
  }

  beforeEach(() => document.documentElement.removeAttribute('data-theme'));

  it('applies the stored CSS and data-theme like storeTheme and applyTheme', () => {
    storeTheme('init', input, 'dark');
    runInit({ storageKey: 'init', applyTheme: '' });
    expect(document.documentElement.dataset.theme).toBe('mine-dark');
    expect(sheets()).toHaveLength(1);
    applyTheme(readStoredTheme('init')!);
    expect(sheets()).toHaveLength(1);
  });

  it('leaves data-theme alone without data-apply-theme', () => {
    storeTheme('init', input, 'dark');
    runInit({ storageKey: 'init' });
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(sheets()).toHaveLength(1);
  });

  it.each([undefined, 'corrupt'])('does nothing for entry %s', (raw) => {
    if (raw) {
      localStorage.setItem('init', raw);
    }
    runInit({ storageKey: 'init', applyTheme: '' });
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(sheets()).toHaveLength(0);
  });

  it.each([
    ['light', 'ocean'],
    ['dark', 'ocean-dark'],
    [null, null],
    ['sepia', null],
  ])('with data-palette applies the stored choice %s as %s', (choice, expected) => {
    document.documentElement.setAttribute('data-theme', 'generic');
    if (choice !== null) {
      localStorage.setItem('init', choice);
    }
    runInit({ storageKey: 'init', palette: 'ocean' });
    expect(document.documentElement.getAttribute('data-theme')).toBe(expected);
    expect(sheets()).toHaveLength(0);
  });

  it('with data-palette treats blocked storage as system', () => {
    document.documentElement.setAttribute('data-theme', 'ocean');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    runInit({ storageKey: 'init', palette: 'ocean' });
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
