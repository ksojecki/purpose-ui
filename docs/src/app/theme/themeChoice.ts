export const PALETTES = ['generic', 'budget', 'traffic', 'roadsign'] as const;
export const SCHEMES = ['light', 'dark'] as const;

export type Palette = (typeof PALETTES)[number];
export type Scheme = (typeof SCHEMES)[number];

/** Also read by `public/theme-init.js`, which applies the choice before first paint. */
export const STORAGE_KEY = 'ui-docs-theme';

export interface ThemeChoice {
  palette: Palette;
  scheme: Scheme;
}

export const DEFAULT_THEME_CHOICE: ThemeChoice = { palette: 'generic', scheme: 'light' };

export function themeName({ palette, scheme }: ThemeChoice) {
  return scheme === 'dark' ? `${palette}-dark` : palette;
}

/** The palette and scheme of a `data-theme` value such as `budget-dark`. */
export function currentThemeChoice(theme: string): ThemeChoice {
  const scheme: Scheme = theme.endsWith('-dark') ? 'dark' : 'light';
  const palette = PALETTES.find((name) => themeName({ palette: name, scheme }) === theme);
  return { palette: palette ?? 'generic', scheme };
}

export function applyThemeChoice(
  choice: ThemeChoice,
  root: HTMLElement = document.documentElement,
) {
  root.dataset.theme = themeName(choice);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}
