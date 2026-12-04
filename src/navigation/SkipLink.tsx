import type { AnchorHTMLAttributes } from 'react';
import { joinClassNames } from '../internal/classNames';

export interface SkipLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /**
   * Id of the element to jump to. Give that element `tabIndex={-1}` so it can take focus.
   *
   * @default 'main'
   */
  targetId?: string;
  /**
   * Link text.
   *
   * @default 'Skip to content'
   */
  label?: string;
}

/**
 * First link on the page. It stays hidden until a keyboard user focuses it, then jumps past the navigation to the main content.
 * Put it first in the layout. `PublicLayout` renders one.
 *
 * @example
 * ```tsx
 * <SkipLink />
 * <Navbar brandLabel="Recipes" brandTo="/" />
 * <main id="main" tabIndex={-1}>...</main>
 * ```
 *
 * @intent skip link, skip to main content
 */
export function SkipLink({
  className,
  label = 'Skip to content',
  targetId = 'main',
  ...props
}: SkipLinkProps) {
  return (
    <a
      {...props}
      className={joinClassNames(
        'btn btn-primary sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50',
        className,
      )}
      data-print="hide"
      href={`#${targetId}`}
    >
      {label}
    </a>
  );
}
