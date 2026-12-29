/**
 * Runtime themes: apply a generated theme without a CSS build, keep a user's theme in browser storage,
 * edit it with a settings form, and let visitors pick light, dark or system.
 *
 * @module @ksojecki/purpose-ui/theming
 */
export { themeStyleText } from '../internal/theming/styleText';
export {
  BUILT_IN_PALETTES,
  applyTheme,
  removeTheme,
  type ApplyThemeOptions,
} from '../internal/theming/applyTheme';
export { COLOR_SCHEMES, type ColorScheme } from '../internal/theming/colorScheme';
export {
  clearStoredTheme,
  readStoredTheme,
  storeTheme,
  themeName,
  type StoredTheme,
} from '../internal/theming/storedTheme';
export {
  useStoredTheme,
  type StoredThemeState,
  type UseStoredThemeOptions,
} from '../internal/theming/useStoredTheme';
export {
  ThemeSettings,
  type ThemeSettingsLabels,
  type ThemeSettingsProps,
} from '../internal/theming/ThemeSettings';
export {
  ColorSchemeOptions,
  type ColorSchemeOptionsProps,
} from '../internal/theming/ColorSchemeOptions';
export {
  applyColorScheme,
  readStoredColorScheme,
  storeColorScheme,
} from '../internal/theming/colorSchemePreference';
