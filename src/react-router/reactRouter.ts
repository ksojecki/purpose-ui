import { Link, NavLink, Outlet, useLocation } from 'react-router';
import {
  useLocationChange,
  type LocationWatcherProps,
  type RouterAdapter,
} from '../internal/routerAdapter';

function RouterLocationWatcher({ onChange }: LocationWatcherProps) {
  useLocationChange(useLocation().key, onChange);

  return null;
}

/** React Router for the `router` prop of `PurposeUIProvider`. */
// A constant keeps component types and hook order the same between renders.
export const reactRouter: RouterAdapter = {
  Link,
  NavLink,
  Outlet,
  LocationWatcher: RouterLocationWatcher,
};
