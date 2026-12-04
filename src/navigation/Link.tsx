import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link as RouterLink, type To } from 'react-router';
import {
  buttonClassName,
  useButtonSize,
  type ButtonEmphasis,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
} from '../actions/Button';
import type { ActionPurpose } from '../internal/purpose';
import { joinClassNames } from '../internal/classNames';

export type LinkTone = ButtonTone;

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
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
  /**
   * Explicit colour override.
   *
   * @deprecated Text links use the primary link ink and button links take their colour from `purpose`. A later release removes `tone`.
   */
  tone?: LinkTone;
  /**
   * Explicit variant override for a button link.
   *
   * @deprecated Use `emphasis` instead. A later release removes `variant`.
   */
  variant?: ButtonVariant;
}

const LINK_BASE_CLASS_NAME = 'link';

// daisyUI has no `link-ghost`; a ghost plain link is the bare `link` class.
const LINK_TONE_CLASS_NAMES: Record<ButtonTone, string> = {
  default: '',
  primary: 'link-primary',
  secondary: 'link-secondary',
  accent: 'link-accent',
  ghost: '',
  neutral: 'link-neutral',
  info: 'link-info',
  success: 'link-success',
  warning: 'link-warning',
  error: 'link-error',
};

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
  tone,
  variant,
  ...props
}: LinkProps) => {
  const resolvedSize = useButtonSize(size);
  const resolvedClassName = asButton
    ? buttonClassName({
        className,
        emphasis,
        fullWidth,
        purpose,
        size: resolvedSize,
        square,
        tone,
        variant,
      })
    : joinClassNames(LINK_BASE_CLASS_NAME, LINK_TONE_CLASS_NAMES[tone ?? 'primary'], className);

  return (
    <RouterLink className={resolvedClassName} to={to} {...props}>
      {children}
    </RouterLink>
  );
};
