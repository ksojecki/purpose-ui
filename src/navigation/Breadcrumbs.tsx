import type { ReactNode } from 'react';
import { Link as RouterLink, type To } from 'react-router';
import { joinClassNames } from '../internal/classNames';

export interface BreadcrumbItem {
  label: ReactNode;
  /** Link target. Ignored on the last item, which is the current page. */
  to?: To;
}

export interface BreadcrumbsProps {
  /** Path from the top level to the current page, which is the last item. */
  items: BreadcrumbItem[];
  /**
   * Accessible name of the navigation landmark.
   *
   * @default 'Breadcrumb'
   */
  label?: string;
  /** Classes for the navigation landmark. */
  className?: string;
}

function renderBreadcrumbContent(item: BreadcrumbItem, isCurrent: boolean) {
  if (isCurrent) {
    return <span aria-current="page">{item.label}</span>;
  }
  if (item.to === undefined) {
    return <span>{item.label}</span>;
  }
  return <RouterLink to={item.to}>{item.label}</RouterLink>;
}

/**
 * Trail of links from the top level to the current page. Renders router links, so mount it inside a router.
 *
 * @example
 * ```tsx
 * <Breadcrumbs
 *   items={[
 *     { label: 'Home', to: '/' },
 *     { label: 'Categories', to: '/categories' },
 *     { label: 'Food' },
 *   ]}
 * />
 * ```
 *
 * @intent breadcrumbs, path, where am I
 */
export function Breadcrumbs({ items, label = 'Breadcrumb', className }: BreadcrumbsProps) {
  const lastIndex = items.length - 1;
  return (
    <nav aria-label={label} className={joinClassNames('breadcrumbs text-sm', className)}>
      <ol role="list">
        {items.map((item, index) => (
          // Trails can repeat a label, so the position is the stable key.
          <li key={index}>{renderBreadcrumbContent(item, index === lastIndex)}</li>
        ))}
      </ol>
    </nav>
  );
}
