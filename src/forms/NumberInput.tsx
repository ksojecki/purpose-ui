import { useId, type ReactNode } from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import type { InputProps } from './Input';
import { joinClassNames } from '../internal/classNames';

export interface NumberInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'onChange'
> {
  /** Current number; `null` shows an empty field. */
  value: number | null;
  /** Called with the typed number, or `null` when the field is empty or not a number. */
  onValueChange: (value: number | null) => void;
  /** Suffix inside the field, such as "g" or "zł". Added to the input's description. */
  unit?: ReactNode;
  /** @default 'md' */
  controlSize?: ControlSize;
  /**
   * Stretches to the container width.
   *
   * @default true
   */
  fullWidth?: boolean;
}

// Literal class names so Tailwind's scanner picks them up.
const INPUT_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'input-xs',
  sm: 'input-sm',
  md: '',
  lg: 'input-lg',
};

const parseNumber = (text: string) => {
  if (text.trim() === '') {
    return null;
  }
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
};

const withUnit = (callerDescribedBy?: string, unitId?: string) =>
  joinClassNames(callerDescribedBy, unitId) || undefined;

function frameClassNames(
  controlSize: ControlSize,
  fullWidth: boolean,
  error: string | undefined,
  className: string | undefined,
) {
  return joinClassNames(
    'input',
    INPUT_SIZE_CLASS_NAMES[controlSize],
    error ? 'input-error' : undefined,
    fullWidth ? 'w-full' : undefined,
    className,
  );
}

/**
 * Number field with a `number | null` value and an optional unit suffix.
 *
 * @example
 * ```tsx
 * <NumberInput label="Amount" min={0} onValueChange={setAmount} step={0.01} unit="g" value={amount} />
 * ```
 *
 * @intent number, amount input, quantity
 */
export function NumberInput({
  value,
  onValueChange,
  unit,
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  className,
  id,
  'aria-describedby': callerDescribedBy,
  ...props
}: NumberInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const unitId = `${controlId}-unit`;
  const hasUnit = unit !== undefined && unit !== null;
  const frameClassName = frameClassNames(controlSize, fullWidth, error, className);
  const describedBy = fieldDescribedBy(
    controlId,
    hint,
    error,
    withUnit(callerDescribedBy, hasUnit ? unitId : undefined),
  );

  const input = (
    <input
      {...props}
      aria-describedby={describedBy}
      aria-invalid={error ? true : props['aria-invalid']}
      className={hasUnit ? 'min-w-0 grow' : frameClassName}
      id={controlId}
      onChange={(event) => onValueChange(parseNumber(event.currentTarget.value))}
      type="number"
      value={value ?? ''}
    />
  );

  const control = hasUnit ? (
    <div className={frameClassName}>
      {input}
      <span className="shrink-0 text-base-content/70" id={unitId}>
        {unit}
      </span>
    </div>
  ) : (
    input
  );

  return (
    <NumberField controlId={controlId} error={error} hint={hint} label={label}>
      {control}
    </NumberField>
  );
}

function NumberField({
  controlId,
  label,
  hint,
  error,
  children,
}: {
  controlId: string;
  label?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return label ? (
    <Field controlId={controlId} error={error} hint={hint} label={label}>
      {children}
    </Field>
  ) : (
    <>
      {children}
      <FieldMessages controlId={controlId} error={error} hint={hint} />
    </>
  );
}
