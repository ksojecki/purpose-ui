export const PALETTES = ['generic', 'budget', 'traffic', 'roadsign'] as const;
export const SCHEMES = ['light', 'dark'] as const;

export const STYLES = ['default', 'tactile'] as const;

export type BuiltInPalette = (typeof PALETTES)[number];
/** `custom` is the theme saved from the theme generator, stored under `CUSTOM_THEME_KEY`. */
export type Palette = BuiltInPalette | 'custom';
export type Scheme = (typeof SCHEMES)[number];
export type Style = (typeof STYLES)[number];

/** Also read by `public/theme-init.js`, which applies the choice before first paint. */
export const STORAGE_KEY = 'ui-docs-theme';
/** `storeTheme` entry of the custom theme; `public/purpose-ui-theme-init.js` installs its CSS. */
export const CUSTOM_THEME_KEY = 'ui-docs-custom-theme';

export interface ThemeChoice {
  palette: Palette;
  scheme: Scheme;
  /** Depth of the built-in palettes; omitted means Default. A custom theme keeps its own style. */
  style?: Style;
}

export const DEFAULT_THEME_CHOICE: ThemeChoice = { palette: 'generic', scheme: 'light' };

/** `data-theme` of a choice; `customName` is the stored custom theme's name. */
export function themeName({ palette, scheme }: ThemeChoice, customName?: string) {
  const name = palette === 'custom' ? (customName ?? 'generic') : palette;
  return scheme === 'dark' ? `${name}-dark` : name;
}

/** The palette and scheme of a `data-theme` value such as `budget-dark`. */
export function currentThemeChoice(theme: string, customName?: string): ThemeChoice {
  if (customName !== undefined) {
    if (theme === `${customName}-dark`) {
      return { palette: 'custom', scheme: 'dark' };
    }
    if (theme === customName) {
      return { palette: 'custom', scheme: 'light' };
    }
  }
  const scheme: Scheme = theme.endsWith('-dark') ? 'dark' : 'light';
  const palette = PALETTES.find((name) => themeName({ palette: name, scheme }) === theme);
  return { palette: palette ?? 'generic', scheme };
}

/** Whether `theme` is one of the built-in light or dark themes. */
export function isBuiltInTheme(theme: string) {
  return SCHEMES.some((scheme) =>
    PALETTES.some((palette) => themeName({ palette, scheme }) === theme),
  );
}

export function applyThemeChoice(
  choice: ThemeChoice,
  customName?: string,
  root: HTMLElement = document.documentElement,
) {
  const applied: ThemeChoice =
    choice.palette === 'custom' && customName === undefined
      ? { ...choice, palette: 'generic' }
      : choice;
  root.dataset.theme = themeName(applied, customName);
  if (applied.style === 'tactile') {
    root.dataset.style = 'tactile';
  } else {
    delete root.dataset.style;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applied));
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}
