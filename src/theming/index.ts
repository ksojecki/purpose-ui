/**
 * Runtime themes: apply a generated theme without a CSS build, keep a user's theme in browser storage,
 * and edit it with a settings form.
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
export {
  COLOR_SCHEMES,
  clearStoredTheme,
  readStoredTheme,
  storeTheme,
  themeName,
  type ColorScheme,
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
