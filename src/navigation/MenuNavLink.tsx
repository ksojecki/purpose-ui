import type { ReactNode } from 'react';
import { NavLink, type To } from 'react-router';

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
 * Router link in a menu item that gets `menu-active` while its route matches.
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
  return (
    <li>
      <NavLink className={({ isActive }) => (isActive ? 'menu-active' : '')} end={end} to={to}>
        {children}
      </NavLink>
    </li>
  );
}
