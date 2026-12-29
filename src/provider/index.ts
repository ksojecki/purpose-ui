/**
 * The root provider that gives components their icons, router and colour scheme settings.
 *
 * @module @ksojecki/purpose-ui/provider
 */
export * from './PurposeUIProvider';
export {
  useColorScheme,
  type ColorSchemeSettings,
  type ColorSchemeState,
} from '../internal/theming/colorSchemeSettings';
export type { ColorScheme } from '../internal/theming/colorScheme';
export type { RouterAdapter } from '../internal/routerAdapter';
