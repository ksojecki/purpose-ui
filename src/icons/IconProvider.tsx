import type { ReactNode } from 'react';
import { IconSetContext, type IconSet } from '../internal/Icon';

export interface IconProviderProps {
  /** The app, or the part of it that draws these icons. */
  children: ReactNode;
  /** A component for every icon name. Declare it outside render so the icons are not remounted. */
  icons: IconSet;
}

/**
 * Changes the icons for one part of an app. Set the app's own icons with `icons` on
 * `PurposeUIProvider`; an app that needs only icons can use this provider at the root instead.
 * Components that draw an icon of their own throw without either.
 *
 * @example
 * ```tsx
 * const editorIcons = { ...tablerIcons, trash: TbTrashFilled };
 *
 * <IconProvider icons={editorIcons}>
 *   <Editor />
 * </IconProvider>
 * ```
 *
 * @intent icons, icon set, custom icons, icon provider
 */
export function IconProvider({ children, icons }: IconProviderProps) {
  return <IconSetContext.Provider value={icons}>{children}</IconSetContext.Provider>;
}
