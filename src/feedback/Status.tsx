import type { HTMLAttributes } from 'react';
import type { StatusPurpose } from '../internal/purpose';
import { joinClassNames } from '../internal/classNames';

export type StatusSize = 'xs' | 'sm' | 'md' | 'lg';

export interface StatusProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * Semantic meaning of the dot. Colour is derived from it.
   *
   * @default 'info'
   */
  purpose?: StatusPurpose;
  /**
   * Diameter of the dot.
   *
   * @default 'md'
   */
  size?: StatusSize;
  /**
   * Accessible name. When set, the dot is an image with this name. Without it the dot is
   * decorative and hidden from assistive technology, so put the state in nearby text.
   */
  label?: string;
}

// Literal class names so Tailwind's scanner picks them up.
const STATUS_PURPOSE_CLASS_NAMES: Record<StatusPurpose, string> = {
  info: 'status-info',
  success: 'status-success',
  warning: 'status-warning',
  error: 'status-error',
};

const STATUS_SIZE_CLASS_NAMES: Record<StatusSize, string> = {
  xs: 'status-xs',
  sm: 'status-sm',
  md: 'status-md',
  lg: 'status-lg',
};

/**
 * A small coloured dot that shows a state. Colour alone is not a signal: pair the dot with text,
 * or pass `label` to give it an accessible name.
 *
 * @example
 * ```tsx
 * <Status purpose="success" label="Online" />
 * ```
 *
 * @intent status, online, offline, state dot
 */
export const Status = ({
  className,
  purpose = 'info',
  size = 'md',
  label,
  ...props
}: StatusProps) => {
  const classNames = joinClassNames(
    'status',
    STATUS_PURPOSE_CLASS_NAMES[purpose],
    STATUS_SIZE_CLASS_NAMES[size],
    className,
  );

  const accessibilityProps = label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const);

  return <span className={classNames} {...accessibilityProps} {...props} />;
};
