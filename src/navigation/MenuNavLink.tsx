import type { ReactNode } from 'react';
import { useRouterAdapter, type To } from '../internal/routerAdapter';

export interface MenuNavLinkProps {
  children: ReactNode;
  /**
   * Match the route only when it is exactly `to`.
   *
   * @default false
   */
  end?: boolean;
  to: To;
}

/**
 * Link in a menu item that gets `menu-active` while its route, or the URL without a router, matches.
 *
 * @example
 * ```tsx
 * <Menu>
 *   <MenuNavLink end to="/">
 *     Overview
 *   </MenuNavLink>
 *   <MenuNavLink to="/invoices">Invoices</MenuNavLink>
 * </Menu>
 * ```
 *
 * @intent menu link, navigation menu item
 */
export function MenuNavLink({ children, end = false, to }: MenuNavLinkProps) {
  const { NavLink } = useRouterAdapter();

  return (
    <li>
      <NavLink className={({ isActive }) => (isActive ? 'menu-active' : '')} end={end} to={to}>
        {children}
      </NavLink>
    </li>
  );
}
