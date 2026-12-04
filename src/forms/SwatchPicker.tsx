import { useId } from 'react';
import { Field, fieldDescribedBy } from './Field';
import { joinClassNames } from '../internal/classNames';

export interface SwatchOption {
  value: string;
  /** Accessible name, such as the colour's name. */
  label: string;
  /** Any CSS background: a colour, a theme variable or a gradient. */
  color: string;
  /** Tooltip and accessible description, such as "Used by Groceries". */
  description?: string;
  /**
   * Shows a small dot on the swatch, such as for a colour already in use.
   *
   * @default false
   */
  marked?: boolean;
  disabled?: boolean;
}

export type SwatchPickerSize = 'sm' | 'md';

export interface SwatchPickerProps {
  /** Visible group label. */
  label: string;
  options: SwatchOption[];
  /** Value of the chosen option. Leave unset for no choice. */
  value?: string;
  onChange: (value: string) => void;
  /** Radio group name. Defaults to a generated id. */
  name?: string;
  hint?: string;
  error?: string;
  /**
   * Disables every option.
   *
   * @default false
   */
  disabled?: boolean;
  /** @default 'md' */
  size?: SwatchPickerSize;
  /** Classes for the fieldset. */
  className?: string;
}

const SWATCH_SIZE_CLASS_NAMES: Record<SwatchPickerSize, string> = {
  sm: 'size-5',
  md: 'size-7',
};

interface SwatchProps {
  option: SwatchOption;
  checked: boolean;
  describedBy?: string;
  disabled: boolean;
  name: string;
  onChange: (value: string) => void;
  size: SwatchPickerSize;
}

function Swatch({ option, checked, describedBy, disabled, name, onChange, size }: SwatchProps) {
  const descriptionId = useId();
  return (
    <label
      className="relative inline-flex cursor-pointer rounded-full has-disabled:cursor-not-allowed has-disabled:opacity-50"
      title={option.description ?? option.label}
    >
      <input
        aria-describedby={
          joinClassNames(option.description ? descriptionId : undefined, describedBy) || undefined
        }
        aria-label={option.label}
        checked={checked}
        className="peer sr-only"
        disabled={disabled || option.disabled}
        name={name}
        onChange={() => onChange(option.value)}
        type="radio"
        value={option.value}
      />
      <span
        aria-hidden="true"
        className={joinClassNames(
          'block rounded-full border border-base-content/20 ring-offset-2 ring-offset-base-100 peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-base-content',
          SWATCH_SIZE_CLASS_NAMES[size],
        )}
        style={{ background: option.color }}
      />
      {option.marked ? (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 size-2 rounded-full bg-base-content"
        />
      ) : null}
      {option.description ? (
        <span hidden id={descriptionId}>
          {option.description}
        </span>
      ) : null}
    </label>
  );
}

/**
 * Single-choice group of colour swatches, such as a category palette. For any hex colour, use `ColorInput`.
 *
 * @example
 * ```tsx
 * <SwatchPicker
 *   label="Colour"
 *   onChange={setColor}
 *   options={palette.map((color) => ({ value: color, label: color, color }))}
 *   value={color}
 * />
 * ```
 *
 * @intent swatch, colour choice, palette pick
 */
export function SwatchPicker({
  label,
  options,
  value,
  onChange,
  name,
  hint,
  error,
  disabled = false,
  size = 'md',
  className,
}: SwatchPickerProps) {
  const generatedId = useId();
  const describedBy = fieldDescribedBy(generatedId, hint, error);
  return (
    <Field className={className} error={error} hint={hint} id={generatedId} label={label}>
      <div
        aria-invalid={error ? true : undefined}
        className="flex flex-wrap items-center gap-2 p-1"
        role="radiogroup"
      >
        {options.map((option) => (
          <Swatch
            checked={option.value === value}
            describedBy={describedBy}
            disabled={disabled}
            key={option.value}
            name={name ?? generatedId}
            onChange={onChange}
            option={option}
            size={size}
          />
        ))}
      </div>
    </Field>
  );
}
