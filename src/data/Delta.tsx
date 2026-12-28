import type { ComponentPropsWithoutRef } from 'react';
import { TbArrowDownRight, TbArrowUpRight, TbMinus } from 'react-icons/tb';
import { joinClassNames } from '../internal/classNames';

export type DeltaFormat = 'percent' | 'absolute';

export interface DeltaProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** ISO 4217 currency code, to show an absolute change as money. */
  currency?: string;
  /**
   * `percent` is the change relative to `previous`. `absolute` is the difference. When `previous` is 0 a percentage
   * has no meaning, so the difference shows instead.
   *
   * @default 'percent'
   */
  format?: DeltaFormat;
  /**
   * Whether a rise is good news. A rise is green ink and a fall red ink; with `false` they swap, as for spending.
   *
   * @default true
   */
  higherIsBetter?: boolean;
  /** BCP 47 locale for the number format. */
  locale?: string;
  /** The value to compare against. */
  previous: number;
  /**
   * Spoken after the arrow when the value fell.
   *
   * @default 'down'
   */
  downLabel?: string;
  /**
   * Spoken when the value did not change.
   *
   * @default 'no change'
   */
  unchangedLabel?: string;
  /**
   * Spoken before the number when the value rose.
   *
   * @default 'up'
   */
  upLabel?: string;
  /** The current value. */
  value: number;
}

type Direction = 'up' | 'down' | 'flat';

// Literal class names so Tailwind's scanner picks them up.
const GOOD_CLASS_NAME = 'text-(--color-success-ink)';
const BAD_CLASS_NAME = 'text-(--color-error-ink)';

function directionOf(difference: number): Direction {
  if (difference > 0) {
    return 'up';
  }
  return difference < 0 ? 'down' : 'flat';
}

function directionClassName(direction: Direction, higherIsBetter: boolean) {
  if (direction === 'flat') {
    return undefined;
  }
  const isGood = (direction === 'up') === higherIsBetter;
  return isGood ? GOOD_CLASS_NAME : BAD_CLASS_NAME;
}

function formatChange(
  difference: number,
  {
    currency,
    format,
    locale,
    previous,
  }: Pick<DeltaProps, 'currency' | 'format' | 'locale' | 'previous'>,
) {
  if (format === 'percent' && previous !== 0) {
    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: 1,
      signDisplay: 'never',
      style: 'percent',
    }).format(difference / Math.abs(previous));
  }
  return new Intl.NumberFormat(locale, {
    currency,
    signDisplay: 'never',
    style: currency ? 'currency' : 'decimal',
  }).format(difference);
}

function DirectionIcon({ direction }: { direction: Direction }) {
  if (direction === 'up') {
    return <TbArrowUpRight aria-hidden="true" />;
  }
  if (direction === 'down') {
    return <TbArrowDownRight aria-hidden="true" />;
  }
  return <TbMinus aria-hidden="true" />;
}

/**
 * The change from a previous value: an arrow and the amount, in green or red ink by whether the change is good news.
 * Screen readers hear the direction in words.
 *
 * @example
 * ```tsx
 * <Delta higherIsBetter={false} previous={1000} value={800} />
 * ```
 *
 * @intent delta, change, difference, increase, decrease
 */
export function Delta({
  className,
  currency,
  downLabel = 'down',
  format = 'percent',
  higherIsBetter = true,
  locale,
  previous,
  unchangedLabel = 'no change',
  upLabel = 'up',
  value,
  ...rest
}: DeltaProps) {
  const difference = value - previous;
  const direction = directionOf(difference);
  const spoken = { up: upLabel, down: downLabel, flat: unchangedLabel }[direction];

  return (
    <span
      {...rest}
      className={joinClassNames(
        'inline-flex items-center gap-1 tabular-nums',
        directionClassName(direction, higherIsBetter),
        className,
      )}
    >
      <DirectionIcon direction={direction} />
      <span className="sr-only">{spoken} </span>
      {direction === 'flat'
        ? null
        : formatChange(difference, { currency, format, locale, previous })}
    </span>
  );
}
