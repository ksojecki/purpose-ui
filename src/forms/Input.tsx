import { useId, type ComponentPropsWithRef } from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import { joinClassNames } from '../internal/classNames';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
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

/**
 * Shared text input. Pass `label` to get a labelled Field; omit it for the bare control
 * (for example in filter bars). Hint and error render below the control either way.
 *
 * @example
 * ```tsx
 * <Input hint="We never share it." label="Email" type="email" />
 * ```
 *
 * @intent text input, text field
 */
export function Input({
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  className,
  id,
  'aria-describedby': callerDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;

  const control = (
    <input
      {...props}
      aria-describedby={fieldDescribedBy(controlId, hint, error, callerDescribedBy)}
      aria-invalid={error ? true : props['aria-invalid']}
      className={joinClassNames(
        'input',
        INPUT_SIZE_CLASS_NAMES[controlSize],
        error ? 'input-error' : undefined,
        fullWidth ? 'w-full' : undefined,
        className,
      )}
      id={controlId}
    />
  );

  return label ? (
    <Field controlId={controlId} error={error} hint={hint} label={label}>
      {control}
    </Field>
  ) : (
    <>
      {control}
      <FieldMessages controlId={controlId} error={error} hint={hint} />
    </>
  );
}
