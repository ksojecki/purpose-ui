import type { Key, ReactNode } from 'react';
import { TbCircleCheck, TbCircleDashed, TbAlertCircle } from 'react-icons/tb';
import { joinClassNames } from '../internal/classNames';
import { Spinner } from './Spinner';

export type StepStatus = 'pending' | 'active' | 'done' | 'failed';

export interface StepListItem {
  /** React key. Defaults to the item's index. */
  key?: Key;
  /** Step name. */
  label: ReactNode;
  /** Where the step is. */
  status: StepStatus;
  /** Text after the step, such as a row count or an error. */
  detail?: ReactNode;
}

/** Status words read by screen readers. */
export type StepListLabels = Record<StepStatus, string>;

export interface StepListProps {
  /** One row per step, in order. */
  items: StepListItem[];
  /** Accessible name of the list. */
  label?: string;
  /**
   * Status words read by screen readers.
   *
   * @default { pending: 'Waiting', active: 'In progress', done: 'Done', failed: 'Failed' }
   */
  labels?: Partial<StepListLabels>;
  /** Classes for the list. */
  className?: string;
}

const DEFAULT_LABELS: StepListLabels = {
  pending: 'Waiting',
  active: 'In progress',
  done: 'Done',
  failed: 'Failed',
};

const ICON_CLASS_NAME = 'size-4 shrink-0';

function StatusIcon({ status }: { status: StepStatus }) {
  switch (status) {
    case 'active':
      return (
        <Spinner
          className="shrink-0 text-[var(--color-accent-ink,var(--color-accent))]"
          size="xs"
        />
      );
    case 'done':
      return (
        <TbCircleCheck
          aria-hidden="true"
          className={joinClassNames(ICON_CLASS_NAME, 'text-success')}
        />
      );
    case 'failed':
      return (
        <TbAlertCircle
          aria-hidden="true"
          className={joinClassNames(ICON_CLASS_NAME, 'text-error')}
        />
      );
    default:
      return (
        <TbCircleDashed
          aria-hidden="true"
          className={joinClassNames(ICON_CLASS_NAME, 'text-base-content/40')}
        />
      );
  }
}

/**
 * Ordered list of steps, each with a status icon, a name and optional detail.
 *
 * @example
 * ```tsx
 * <StepList
 *   label="Import steps"
 *   items={[
 *     { label: 'Main account', status: 'done', detail: '120 rows' },
 *     { label: 'Savings', status: 'active', detail: 'Importing…' },
 *     { label: 'Card', status: 'pending' },
 *   ]}
 * />
 * ```
 *
 * @intent steps, wizard progress, stepper
 */
export function StepList({ items, label, labels, className }: StepListProps) {
  const statusLabels = { ...DEFAULT_LABELS, ...labels };
  return (
    <ol
      aria-label={label}
      className={joinClassNames('list-none! divide-y divide-(--hairline) pl-0!', className)}
      role="list"
    >
      {items.map((item, index) => (
        <li
          aria-current={item.status === 'active' ? 'step' : undefined}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2"
          key={item.key ?? index}
        >
          <StatusIcon status={item.status} />
          <span className="min-w-0 flex-1 basis-24 truncate font-medium">{item.label}</span>
          <span className="sr-only">{statusLabels[item.status]}</span>
          {item.detail === undefined ? null : (
            <span
              className={joinClassNames(
                'ms-auto min-w-0 text-sm',
                item.status === 'failed' ? 'text-error' : 'text-base-content/70',
              )}
            >
              {item.detail}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
