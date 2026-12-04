import type { ReactNode } from 'react';
import { IconButton } from '../actions/IconButton';
import { joinClassNames } from '../internal/classNames';

export interface PeriodNavigatorProps {
  /** The current period, such as "March 2026". A screen reader announces it when it changes. */
  label: ReactNode;
  /** Accessible name of the previous button, such as "Previous month". */
  previousLabel: string;
  /** Accessible name of the next button, such as "Next month". */
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  /** @default false */
  previousDisabled?: boolean;
  /** @default false */
  nextDisabled?: boolean;
  className?: string;
}

/**
 * Previous and next buttons around the current period. The app computes the label and the next period;
 * this component shows them and announces the new label.
 *
 * @example
 * ```tsx
 * <PeriodNavigator
 *   label="March 2026"
 *   nextLabel="Next month"
 *   onNext={() => setMonth(month.next())}
 *   onPrevious={() => setMonth(month.previous())}
 *   previousLabel="Previous month"
 * />
 * ```
 *
 * @intent period navigation, step through periods, previous and next month, date range stepper
 */
export function PeriodNavigator({
  className,
  label,
  nextDisabled = false,
  nextLabel,
  onNext,
  onPrevious,
  previousDisabled = false,
  previousLabel,
}: PeriodNavigatorProps) {
  return (
    <div className={joinClassNames('flex items-center gap-2', className)}>
      <IconButton
        disabled={previousDisabled}
        label={previousLabel}
        onClick={onPrevious}
        purpose="back"
        size="sm"
      />
      <span
        aria-atomic="true"
        aria-live="polite"
        className="min-w-32 text-center font-semibold tabular-nums"
      >
        {label}
      </span>
      <IconButton
        disabled={nextDisabled}
        label={nextLabel}
        onClick={onNext}
        purpose="proceed"
        size="sm"
      />
    </div>
  );
}
