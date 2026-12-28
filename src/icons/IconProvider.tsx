import type { ReactNode } from 'react';
import { IconSetContext, type IconSet } from '../internal/Icon';

export interface IconProviderProps {
  /** The app, or the part of it that draws these icons. */
  children: ReactNode;
  /** A component for every icon name. Declare it outside render so the icons are not remounted. */
  icons: IconSet;
}

/**
 * Gives the components their icons. Components that draw an icon of their own throw without it,
 * so place it at the root, above error boundaries. Pass `tablerIcons`, a copy of it with some
 * icons replaced, or a set of your own.
 *
 * @example
 * ```tsx
 * import { IconProvider } from '@ksojecki/purpose-ui/icons';
 * import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';
 *
 * <IconProvider icons={tablerIcons}>
 *   <App />
 * </IconProvider>
 * ```
 *
 * @intent icons, icon set, custom icons, icon provider
 */
export function IconProvider({ children, icons }: IconProviderProps) {
  return <IconSetContext.Provider value={icons}>{children}</IconSetContext.Provider>;
}
