import type { HTMLAttributes, ReactNode } from 'react';
import { Badge, type BadgePurpose } from '../feedback/Badge';
import { joinClassNames } from '../internal/classNames';

export type IndicatorPlacement = 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export interface IndicatorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content'> {
  /** The element the indicator is pinned to, such as a button or an avatar. */
  children: ReactNode;
  /** What the indicator shows, such as a count or a short word. */
  content: ReactNode;
  /**
   * Corner of the children the content is pinned to.
   *
   * @default 'top-end'
   */
  placement?: IndicatorPlacement;
  /**
   * Accessible name of the content, such as "3 unread". Without it the content is hidden from
   * assistive technology.
   */
  label?: string;
  /**
   * Semantic meaning of the content. Colour is derived from it.
   *
   * @default 'info'
   */
  purpose?: BadgePurpose;
  /**
   * Leaves the content out and renders only the children.
   *
   * @default false
   */
  hidden?: boolean;
}

// Literal class names so Tailwind's scanner picks them up.
const INDICATOR_PLACEMENT_CLASS_NAMES: Record<IndicatorPlacement, string> = {
  'top-start': 'indicator-top indicator-start',
  'top-end': 'indicator-top indicator-end',
  'bottom-start': 'indicator-bottom indicator-start',
  'bottom-end': 'indicator-bottom indicator-end',
};

/**
 * Pins a small badge to a corner of its children, for a count or a state marker.
 *
 * @example
 * ```tsx
 * <Indicator content="3" label="3 unread">
 *   <Button>Inbox</Button>
 * </Indicator>
 * ```
 *
 * @intent indicator, badge on corner, notification dot
 */
export const Indicator = ({
  children,
  className,
  content,
  hidden = false,
  label,
  placement = 'top-end',
  purpose = 'info',
  ...props
}: IndicatorProps) => {
  const accessibleProps =
    label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label };
  return (
    <div className={joinClassNames('indicator', className)} {...props}>
      {hidden ? null : (
        <Badge
          purpose={purpose}
          size="sm"
          variant="solid"
          className={joinClassNames(
            'indicator-item pointer-events-none',
            INDICATOR_PLACEMENT_CLASS_NAMES[placement],
          )}
          {...accessibleProps}
        >
          {content}
        </Badge>
      )}
      {children}
    </div>
  );
};
