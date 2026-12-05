import type { ComponentPropsWithoutRef, CSSProperties } from 'react';
import type { ControlSize } from './Field';
import type { StatusPurpose } from '../internal/purpose';
import { joinClassNames } from '../internal/classNames';

export type RangePurpose = 'primary' | StatusPurpose;

export interface RangeProps extends Pick<
  ComponentPropsWithoutRef<'input'>,
  'disabled' | 'onPointerCancel' | 'onPointerDown' | 'onPointerUp'
> {
  /** Accessible name. Required because a range has no visible label here. */
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  /** @default 'primary' */
  purpose?: RangePurpose;
  /** @default 'md' */
  size?: ControlSize;
  step?: number;
  value: number;
}

// Literal class names so Tailwind's scanner picks them up.
const RANGE_PURPOSE_CLASS_NAMES: Record<RangePurpose, string> = {
  primary: 'range-primary',
  info: 'range-info',
  success: 'range-success',
  warning: 'range-warning',
  error: 'range-error',
};

const RANGE_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'range-xs',
  sm: 'range-sm',
  md: '',
  lg: 'range-lg',
};

/** Where `value` sits between `min` and `max`, from 0 to 1. The Tactile groove draws its fill up to it. */
function rangeRatio(value: number, min: number, max: number) {
  if (max <= min) {
    return 0;
  }
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

/**
 * Shared slider. Keyboard arrows and Home/End come from the native input. Pointer props reach the input for drag handling.
 *
 * @example
 * ```tsx
 * <Range label="Volume" max={100} min={0} onChange={setVolume} value={volume} />
 * ```
 *
 * @intent range, slider
 */
export const Range = ({
  label,
  max,
  min,
  onChange,
  purpose = 'primary',
  size = 'md',
  step,
  value,
  ...pointer
}: RangeProps) => {
  return (
    <input
      aria-label={label}
      className={joinClassNames(
        'range purpose-range',
        RANGE_PURPOSE_CLASS_NAMES[purpose],
        RANGE_SIZE_CLASS_NAMES[size],
      )}
      max={max}
      min={min}
      onChange={(event) => onChange(Number(event.currentTarget.value))}
      step={step}
      style={{ '--range-ratio': String(rangeRatio(value, min, max)) } as CSSProperties}
      type="range"
      value={value}
      {...pointer}
    />
  );
};
