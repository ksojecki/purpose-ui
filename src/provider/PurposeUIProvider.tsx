import { useContext, type ReactNode } from 'react';
import { IconSetContext, type IconSet } from '../internal/Icon';
import { RouterAdapterContext, type RouterAdapter } from '../internal/routerAdapter';
import {
  ColorSchemeContext,
  useColorSchemeSettings,
  type ColorSchemeSettings,
} from '../internal/theming/colorSchemeSettings';

export interface PurposeUIProviderProps {
  /** The app. */
  children: ReactNode;
  /** A component for every icon name. Declare it outside render so the icons are not remounted. */
  icons: IconSet;
  /**
   * `reactRouter` from `@ksojecki/purpose-ui/react-router`, for an app on React Router. Without it
   * links are plain anchors.
   */
  router?: RouterAdapter;
  /**
   * Palette and storage key of the visitor's light, dark or system choice. Set it once, at the root.
   * Leave it out when the app sets `data-theme` itself or with `useStoredTheme`.
   */
  colorScheme?: ColorSchemeSettings;
}

/**
 * Sets up the components for an app: their icons, its router and the visitor's colour scheme. Put it
 * at the root, above error boundaries. Components that draw an icon of their own throw without it.
 *
 * @example
 * ```tsx
 * <PurposeUIProvider
 *   colorScheme={{ palette: 'ocean', storageKey: 'my-app-theme' }}
 *   icons={tablerIcons}
 *   router={reactRouter}
 * >
 *   <App />
 * </PurposeUIProvider>
 * ```
 *
 * @intent app setup, root provider, icon set, router, colour scheme
 */
export function PurposeUIProvider({
  children,
  colorScheme,
  icons,
  router,
}: PurposeUIProviderProps) {
  const outerRouter = useContext(RouterAdapterContext);
  const outerColorScheme = useContext(ColorSchemeContext);
  const ownColorScheme = useColorSchemeSettings(colorScheme);

  return (
    <IconSetContext.Provider value={icons}>
      <RouterAdapterContext.Provider value={router ?? outerRouter}>
        <ColorSchemeContext.Provider value={ownColorScheme ?? outerColorScheme}>
          {children}
        </ColorSchemeContext.Provider>
      </RouterAdapterContext.Provider>
    </IconSetContext.Provider>
  );
}
