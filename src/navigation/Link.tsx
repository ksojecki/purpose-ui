import type { AnchorHTMLAttributes, ReactNode } from 'react';
import {
  buttonClassName,
  useButtonSize,
  type ButtonEmphasis,
  type ButtonSize,
} from '../actions/Button';
import { useRouterAdapter, type To } from '../internal/routerAdapter';
import type { ActionPurpose } from '../internal/purpose';
import { purposeIcon } from '../internal/purposeIcons';
import { joinClassNames } from '../internal/classNames';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Link text or icon. Optional when `asButton` and `square` are set with a `purpose` that has a default icon. */
  children?: ReactNode;
  to: To;
  /** @default false */
  asButton?: boolean;
  /** @default false */
  fullWidth?: boolean;
  /** Semantic action meaning for a button link. Text links always use the primary link ink. */
  purpose?: ActionPurpose;
  /** How loud a button link is, in the colour of its purpose. Only applies with `asButton`. */
  emphasis?: ButtonEmphasis;
  /** Button size; only applies with `asButton`. */
  size?: ButtonSize;
  /**
   * Square icon-only button; only applies with `asButton`.
   *
   * @default false
   */
  square?: boolean;
}

const LINK_CLASS_NAME = 'link link-primary';

/**
 * Link component that can render as a styled link or button.
 * A text link uses the primary link ink. With `asButton` it shares Button's classes, so `purpose` and `emphasis` apply.
 *
 * @example
 * ```tsx
 * <Link to="/invoices">All invoices</Link>
 * <Link asButton purpose="create" to="/invoices/new">
 *   New invoice
 * </Link>
 * ```
 *
 * @intent link, navigate, go forward, router link
 */
export const Link = ({
  children,
  className,
  to,
  asButton = false,
  emphasis,
  fullWidth = false,
  purpose,
  size,
  square = false,
  ...props
}: LinkProps) => {
  const { Link: AdapterLink } = useRouterAdapter();
  const resolvedSize = useButtonSize(size);
  const resolvedClassName = asButton
    ? buttonClassName({
        className,
        emphasis,
        fullWidth,
        purpose,
        size: resolvedSize,
        square,
      })
    : joinClassNames(LINK_CLASS_NAME, className);

  const content = children ?? (asButton && square ? purposeIcon(purpose) : null);

  return (
    <AdapterLink className={resolvedClassName} to={to} {...props}>
      {content}
    </AdapterLink>
  );
};
