import type { ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import {
  RouterAdapterContext,
  useLocationChange,
  type LocationWatcherProps,
  type RouterAdapter,
} from '../internal/routerAdapter';

function RouterLocationWatcher({ onChange }: LocationWatcherProps) {
  useLocationChange(useLocation().key, onChange);

  return null;
}

// A constant keeps component types and hook order the same between renders.
const REACT_ROUTER_ADAPTER: RouterAdapter = {
  Link,
  NavLink,
  Outlet,
  LocationWatcher: RouterLocationWatcher,
};

export interface ReactRouterProviderProps {
  /** The app, or the part of it whose links React Router handles. */
  children: ReactNode;
}

/**
 * Connects the links, active states, `SideNav` drawer and `PublicLayout` outlet to React Router.
 * Apps on React Router need it: without it every link loads a new page. Place it above or below
 * the router; the components that take `to` must still render inside one.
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
    <RouterAdapterContext.Provider value={REACT_ROUTER_ADAPTER}>
      {children}
    </RouterAdapterContext.Provider>
  );
}
