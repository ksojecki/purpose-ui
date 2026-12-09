import type { ReactNode } from 'react';
import { Heading } from '../typography/Heading';
import { joinClassNames } from '../internal/classNames';

export interface EmptyStateProps {
  children?: ReactNode;
  /** Optional decorative icon shown above the title. */
  icon?: ReactNode;
  /** Short heading above the message. */
  title?: ReactNode;
  /** Optional call to action rendered below the message. */
  action?: ReactNode;
  /**
   * `sm` for small inline lists and charts.
   *
   * @default 'md'
   */
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Placeholder for a list or panel with nothing to show.
 *
 * @example
 * ```tsx
 * <EmptyState action={<IconButton label="New invoice" purpose="create" />} title="No invoices yet">
 *   Create the first one to get started.
 * </EmptyState>
 * ```
 *
 * @intent empty state, no results, nothing yet
 */
export const EmptyState = ({
  action,
  children,
  className,
  icon,
  size = 'md',
  title,
}: EmptyStateProps) => (
  <div
    className={joinClassNames(
      'rounded-box border border-dashed border-(--hairline) text-center text-base-content/60',
      size === 'sm' ? 'p-4 text-sm' : 'p-8',
      className,
    )}
  >
    {icon ? (
      <div
        aria-hidden="true"
        className="mb-2 flex justify-center text-base-content/60 [&_svg]:size-8"
      >
        {icon}
      </div>
    ) : null}
    {title ? (
      <Heading className="mb-1 font-semibold text-base-content" level={3} size={4}>
        {title}
      </Heading>
    ) : null}
    {children}
    {action ? <div className="mt-4">{action}</div> : null}
  </div>
);
