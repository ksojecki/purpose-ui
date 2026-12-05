import { useEffect, useState } from 'react';
import { MenuButton, MenuItem } from '../../navigation/Menu';
import { NavMenuColumn } from '../../navigation/NavMenu';
import { COLOR_SCHEMES, type ColorScheme } from './storedTheme';
import { applyColorScheme, readStoredColorScheme, storeColorScheme } from './colorSchemePreference';

export interface ColorSchemeOptionsProps {
  /** Palette name; its dark theme is `<palette>-dark`. */
  palette: string;
  /** localStorage key that keeps an explicit light or dark choice. */
  storageKey: string;
  /** Column title, such as "Theme". */
  title: string;
  /** Text of each option. */
  labels: Record<ColorScheme, string>;
}

/**
 * Light, dark and system choice as a titled `NavMenuColumn`, for a parent `NavMenuItem`. The choice is stored under `storageKey` and applied to `<html data-theme>`.
 *
 * @intent dark mode toggle, light or dark theme choice, colour scheme menu
 *
 * @example
 * ```tsx
 * <NavMenuItem label="Settings">
 *   <ColorSchemeOptions
 *     labels={{ light: 'Light', dark: 'Dark', system: 'System' }}
 *     palette="roadsign"
 *     storageKey="my-app-theme"
 *     title="Theme"
 *   />
 * </NavMenuItem>
 * ```
 */
export function ColorSchemeOptions({
  labels,
  palette,
  storageKey,
  title,
}: ColorSchemeOptionsProps) {
  const [scheme, setScheme] = useState<ColorScheme>(() => readStoredColorScheme(storageKey));

  useEffect(() => {
    applyColorScheme(palette, scheme);
  }, [palette, scheme]);

  function choose(value: ColorScheme) {
    storeColorScheme(storageKey, value);
    setScheme(value);
  }

  return (
    <NavMenuColumn title={title}>
      {COLOR_SCHEMES.map((value) => (
        <MenuItem active={value === scheme} key={value}>
          <MenuButton
            aria-pressed={value === scheme}
            onClick={() => {
              choose(value);
            }}
          >
            {labels[value]}
          </MenuButton>
        </MenuItem>
      ))}
    </NavMenuColumn>
  );
}
