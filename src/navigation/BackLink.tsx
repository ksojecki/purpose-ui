import type { ReactNode } from 'react';
import { Link, type LinkProps } from './Link';
import { purposeIcon } from '../internal/purposeIcons';

export interface BackLinkProps extends Omit<
  LinkProps,
  'asButton' | 'children' | 'purpose' | 'square' | 'tone' | 'variant'
> {
  /**
   * Text after the arrow.
   *
   * @default 'Back'
   */
  children?: ReactNode;
}

/**
 * Link to the parent page as a `back` button with an arrow that mirrors in right-to-left text.
 * Use it when the route is known, and `BackButton` to return to wherever the user came from.
 *
 * @example
 * ```tsx
 * <BackLink to="/recipes">All recipes</BackLink>
 * ```
 *
 * @intent back link, go back, return, previous page
 */
export function BackLink({ children = 'Back', ...props }: BackLinkProps) {
  return (
    <Link {...props} asButton purpose="back">
      {purposeIcon('back')}
      {children}
    </Link>
  );
}
