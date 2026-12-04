import type { AnchorHTMLAttributes, MouseEvent } from 'react';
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

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * A fragment-only href resolves against `<base href>`, so a page with a base URL would leave
 * the current route. The handler focuses the target itself and keeps the href as the fallback
 * for a missing target.
 */
function focusTarget(event: MouseEvent<HTMLAnchorElement>, targetId: string) {
  if (event.defaultPrevented || !isPlainLeftClick(event)) {
    return;
  }
  const target = document.getElementById(targetId);
  if (!target) {
    return;
  }
  event.preventDefault();
  target.focus();
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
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
  onClick,
  targetId = 'main',
  ...props
}: SkipLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        onClick?.(event);
        focusTarget(event, targetId);
      }}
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
