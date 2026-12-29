import { useContext } from 'react';
import { MenuButton, MenuItem } from '../../navigation/Menu';
import { NavMenuColumn } from '../../navigation/NavMenu';
import { COLOR_SCHEMES, type ColorScheme } from './colorScheme';
import {
  ColorSchemeContext,
  requireColorScheme,
  useColorSchemeSettings,
  type ColorSchemeSettings,
} from './colorSchemeSettings';

interface ColorSchemeOptionsBaseProps {
  /** Column title, such as "Theme". */
  title: string;
  /** Text of each option. */
  labels: Record<ColorScheme, string>;
}

interface ProviderColorSchemeSettings {
  palette?: undefined;
  storageKey?: undefined;
}

/** `palette` and `storageKey` go together; without them the settings come from `PurposeUIProvider`. */
export type ColorSchemeOptionsProps = ColorSchemeOptionsBaseProps &
  (ColorSchemeSettings | ProviderColorSchemeSettings);

/**
 * Light, dark and system choice as a titled `NavMenuColumn`, for a parent `NavMenuItem`. The choice is stored and applied to `<html data-theme>`
 * with the `colorScheme` settings of `PurposeUIProvider`, or with `palette` and `storageKey` when you pass both.
 *
 * @intent dark mode toggle, light or dark theme choice, colour scheme menu
 *
 * @example
 * ```tsx
 * <NavMenuItem label="Settings">
 *   <ColorSchemeOptions labels={{ light: 'Light', dark: 'Dark', system: 'System' }} title="Theme" />
 * </NavMenuItem>
 * ```
 */
export function ColorSchemeOptions({
  labels,
  palette,
  storageKey,
  title,
}: ColorSchemeOptionsProps) {
  const ownSettings = palette === undefined ? undefined : { palette, storageKey };
  const ownState = useColorSchemeSettings(ownSettings);
  const providerState = useContext(ColorSchemeContext);
  const { scheme, setScheme } = requireColorScheme(ownState ?? providerState, 'ColorSchemeOptions');

  return (
    <NavMenuColumn title={title}>
      {COLOR_SCHEMES.map((value) => (
        <MenuItem active={value === scheme} key={value}>
          <MenuButton
            aria-pressed={value === scheme}
            onClick={() => {
              setScheme(value);
            }}
          >
            {labels[value]}
          </MenuButton>
        </MenuItem>
      ))}
    </NavMenuColumn>
  );
}
