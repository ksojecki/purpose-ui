import type { ReactNode } from 'react';
import { useRouterAdapter, type To } from '../internal/routerAdapter';

export interface DockItem {
  /** Icon shown above the label. It is hidden from assistive technology. */
  icon: ReactNode;
  /** Text of the link. */
  label: string;
  /** Route the item opens, as for a `react-router` `NavLink`, or a URL without a router. */
  to: To;
  /**
   * Match the route only when it is exactly `to`.
   *
   * @default false
   */
  end?: boolean;
}

export interface DockProps {
  /** Classes for the navigation landmark, such as a z-index. */
  className?: string;
  /** Links in the bar. Three to five fit a phone screen. */
  items: DockItem[];
  /** Accessible name of the navigation landmark. */
  label: string;
}

const ITEM_CLASS_NAME =
  'min-h-11 min-w-11 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary';
const ACTIVE_ITEM_CLASS_NAME = 'dock-active text-primary';

/**
 * Bottom navigation bar for the main sections of an app on small screens. Each item is a
 * link with an icon and a text label; the item whose route, or the URL without a router,
 * matches gets `aria-current="page"`. The bar is fixed to the bottom of its container.
 *
 * @example
 * ```tsx
 * import { TbHome, TbMap } from 'react-icons/tb';
 *
 * <Dock
 *   items={[
 *     { icon: <TbHome />, label: 'Home', to: '/', end: true },
 *     { icon: <TbMap />, label: 'Map', to: '/map' },
 *   ]}
 *   label="Main"
 * />
 * ```
 *
 * @intent dock, bottom navigation
 */
export function Dock({ className, items, label }: DockProps) {
  const { NavLink } = useRouterAdapter();
  const navClassName = className === undefined ? 'dock' : `dock ${className}`;

  return (
    <nav aria-label={label} className={navClassName}>
      {items.map((item) => (
        <NavLink
          className={({ isActive }) =>
            isActive ? `${ITEM_CLASS_NAME} ${ACTIVE_ITEM_CLASS_NAME}` : ITEM_CLASS_NAME
          }
          end={item.end}
          key={item.label}
          to={item.to}
        >
          <span aria-hidden="true" className="text-xl">
            {item.icon}
          </span>
          <span className="dock-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
