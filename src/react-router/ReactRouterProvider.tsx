import type { ReactNode } from 'react';
import { RouterAdapterContext } from '../internal/routerAdapter';
import { reactRouter } from './reactRouter';

export interface ReactRouterProviderProps {
  /** The app, or the part of it whose links React Router handles. */
  children: ReactNode;
}

/**
 * Connects the links, active states, `SideNav` drawer and `PublicLayout` outlet to React Router.
 * Most apps pass `router={reactRouter}` to `PurposeUIProvider` instead; use this one for a part of an
 * app. Place it above or below the router; the components that take `to` must still render inside one.
 *
 * @example
 * ```tsx
 * <ReactRouterProvider>
 *   <RouterProvider router={router} />
 * </ReactRouterProvider>
 * ```
 *
 * @intent react router, client-side navigation, router provider
 */
export function ReactRouterProvider({ children }: ReactRouterProviderProps) {
  return (
    <RouterAdapterContext.Provider value={reactRouter}>{children}</RouterAdapterContext.Provider>
  );
}
