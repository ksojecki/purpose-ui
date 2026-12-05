import {
  applyThemeChoice,
  currentThemeChoice,
  isBuiltInTheme,
  STORAGE_KEY,
  themeName,
} from './themeChoice';

afterEach(() => localStorage.clear());

describe('themeChoice', () => {
  it('names built-in and custom themes', () => {
    expect(themeName({ palette: 'budget', scheme: 'dark' })).toBe('budget-dark');
    expect(themeName({ palette: 'custom', scheme: 'dark' }, 'mine')).toBe('mine-dark');
    expect(themeName({ palette: 'custom', scheme: 'light' })).toBe('generic');
  });

  it('reads the custom palette from data-theme', () => {
    expect(currentThemeChoice('mine-dark', 'mine')).toEqual({ palette: 'custom', scheme: 'dark' });
    expect(currentThemeChoice('mine', 'mine')).toEqual({ palette: 'custom', scheme: 'light' });
    expect(currentThemeChoice('mine')).toEqual({ palette: 'generic', scheme: 'light' });
    expect(currentThemeChoice('traffic-dark', 'mine')).toEqual({
      palette: 'traffic',
      scheme: 'dark',
    });
  });

  it('tells built-in themes apart', () => {
    expect(isBuiltInTheme('roadsign-dark')).toBe(true);
    expect(isBuiltInTheme('mine')).toBe(false);
  });

  it('stores custom only when a custom theme exists', () => {
    const root = document.createElement('html');
    applyThemeChoice({ palette: 'custom', scheme: 'dark' }, 'mine', root);
    expect(root.dataset.theme).toBe('mine-dark');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '')).toEqual({
      palette: 'custom',
      scheme: 'dark',
    });
    applyThemeChoice({ palette: 'custom', scheme: 'light' }, undefined, root);
    expect(root.dataset.theme).toBe('generic');
  });

  it('sets and clears data-style with the choice and stores it', () => {
    const root = document.createElement('html');
    applyThemeChoice({ palette: 'budget', scheme: 'light', style: 'tactile' }, undefined, root);
    expect(root.dataset.style).toBe('tactile');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '')).toEqual({
      palette: 'budget',
      scheme: 'light',
      style: 'tactile',
    });
    applyThemeChoice({ palette: 'budget', scheme: 'light', style: 'default' }, undefined, root);
    expect(root.dataset.style).toBeUndefined();
  });
});
