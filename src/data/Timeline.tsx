import type { ComponentPropsWithoutRef, Key, ReactNode } from 'react';
import { joinClassNames } from '../internal/classNames';
import type { StatusPurpose } from '../internal/purpose';

export type TimelineOrientation = 'vertical' | 'horizontal';

export interface TimelineItem {
  /** Stable key. Defaults to the index. */
  key?: Key;
  /** What happened. */
  title: ReactNode;
  /** When it happened, as text. */
  time?: ReactNode;
  /** Machine-readable date for the `<time>` element. Without it, `time` renders as plain text. */
  dateTime?: string;
  /** More detail under the title. */
  description?: ReactNode;
  /** Replaces the marker dot. Decorative, so it is hidden from assistive technology. */
  icon?: ReactNode;
  /** Colours the marker with the matching theme token. Without it the marker is neutral. */
  purpose?: StatusPurpose;
  /** State as text, such as "Done". Shown in the item so colour is not the only signal. */
  status?: ReactNode;
}

export interface TimelineProps extends Omit<
  ComponentPropsWithoutRef<'ol'>,
  'children' | 'dangerouslySetInnerHTML'
> {
  /** Events in display order. */
  items: TimelineItem[];
  /**
   * `vertical` stacks events top to bottom. `horizontal` lays them out in a row.
   *
   * @default 'vertical'
   */
  orientation?: TimelineOrientation;
}

const MARKER_PURPOSE_CLASS_NAMES: Record<StatusPurpose, string> = {
  info: 'bg-info text-info-content',
  success: 'bg-success text-success-content',
  warning: 'bg-warning text-warning-content',
  error: 'bg-error text-error-content',
};

const NEUTRAL_MARKER_CLASS_NAME = 'bg-base-300 text-base-content';

function getMarkerClassName(purpose: StatusPurpose | undefined) {
  if (purpose === undefined) {
    return NEUTRAL_MARKER_CLASS_NAME;
  }
  return MARKER_PURPOSE_CLASS_NAMES[purpose];
}

function TimelineTime({ item }: { item: TimelineItem }) {
  if (item.time === undefined) {
    return null;
  }
  if (item.dateTime === undefined) {
    return <span className="text-sm opacity-70">{item.time}</span>;
  }
  return (
    <time dateTime={item.dateTime} className="text-sm opacity-70">
      {item.time}
    </time>
  );
}

/**
 * Events in order with a connector between them, such as an order history or a release log.
 *
 * @example
 * ```tsx
 * <Timeline
 *   aria-label="Order history"
 *   items={[
 *     { title: 'Ordered', time: '1 March', dateTime: '2026-03-01', purpose: 'success', status: 'Done' },
 *     { title: 'Shipped', time: '3 March', dateTime: '2026-03-03' },
 *   ]}
 * />
 * ```
 *
 * @intent timeline, history, events in order
 */
export function Timeline({ items, orientation = 'vertical', className, ...rest }: TimelineProps) {
  const isHorizontal = orientation === 'horizontal';
  return (
    <ol
      role="list"
      {...rest}
      className={joinClassNames(
        'm-0! flex list-none p-0!',
        isHorizontal ? 'flex-row' : 'flex-col',
        className,
      )}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li
            key={item.key ?? index}
            className={joinClassNames(
              'm-0! flex ps-0!',
              isHorizontal ? 'min-w-0 flex-1 flex-col gap-2' : 'flex-row gap-3',
            )}
          >
            <div
              className={joinClassNames(
                'flex items-center',
                isHorizontal ? 'flex-row' : 'flex-col',
              )}
            >
              <span
                aria-hidden="true"
                data-timeline-marker=""
                className={joinClassNames(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs',
                  getMarkerClassName(item.purpose),
                )}
              >
                {item.icon}
              </span>
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  data-timeline-connector=""
                  className={joinClassNames(
                    'bg-base-300 shrink-0',
                    isHorizontal ? 'h-0.5 flex-1' : 'min-h-6 w-0.5 flex-1',
                  )}
                />
              )}
            </div>
            <div
              className={joinClassNames('flex min-w-0 flex-col gap-1', isHorizontal ? '' : 'pb-6')}
            >
              <TimelineTime item={item} />
              <span className="font-semibold">{item.title}</span>
              {item.status === undefined ? null : (
                <span className="text-sm font-medium">{item.status}</span>
              )}
              {item.description === undefined ? null : (
                <span className="text-sm opacity-80">{item.description}</span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
