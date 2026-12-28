import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ToggleButton } from '../actions/ToggleButton';
import { Icon } from '../internal/Icon';
import { joinClassNames } from '../internal/classNames';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import type { InputProps } from './Input';

export interface PasswordInputProps extends Omit<InputProps, 'type'> {
  /**
   * Control height.
   *
   * @default 'md'
   */
  controlSize?: ControlSize;
  /**
   * Stretches to the container width.
   *
   * @default true
   */
  fullWidth?: boolean;
  /**
   * Accessible name of the show and hide toggle. It stays the same in both states.
   *
   * @default 'Show password'
   */
  showLabel?: string;
}

// Literal class names so Tailwind's scanner picks them up.
const INPUT_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'input-xs',
  sm: 'input-sm',
  md: '',
  lg: 'input-lg',
};

interface Caret {
  start: number | null;
  end: number | null;
}

/**
 * Password field with a show and hide toggle. The toggle keeps focus and the caret in the input,
 * and `autoComplete` and the other native props apply in both states.
 *
 * @example
 * ```tsx
 * <PasswordInput autoComplete="current-password" label="Password" />
 * ```
 *
 * @intent password, show password, hide password
 */
export function PasswordInput({
  showLabel = 'Show password',
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  className,
  id,
  'aria-describedby': callerDescribedBy,
  ...props
}: PasswordInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<Caret | null>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const caret = caretRef.current;
    if (!input || !caret) {
      return;
    }
    caretRef.current = null;
    input.focus();
    input.setSelectionRange(caret.start, caret.end);
  });

  const toggle = (pressed: boolean) => {
    const input = inputRef.current;
    caretRef.current = input
      ? { start: input.selectionStart, end: input.selectionEnd }
      : { start: null, end: null };
    setVisible(pressed);
  };

  const frame = (
    <div
      className={joinClassNames(
        'input items-center gap-2',
        INPUT_SIZE_CLASS_NAMES[controlSize],
        error ? 'input-error' : undefined,
        fullWidth ? 'w-full' : undefined,
        className,
      )}
    >
      <input
        {...props}
        aria-describedby={fieldDescribedBy(controlId, hint, error, callerDescribedBy)}
        aria-invalid={error ? true : props['aria-invalid']}
        className="min-w-0 grow"
        id={controlId}
        ref={inputRef}
        type={visible ? 'text' : 'password'}
      />
      <ToggleButton
        icon={<Icon name="eye" />}
        label={showLabel}
        onPressedChange={toggle}
        pressed={visible}
        pressedIcon={<Icon name="eyeOff" />}
        size="xs"
        type="button"
      />
    </div>
  );

  return label ? (
    <Field controlId={controlId} error={error} hint={hint} label={label}>
      {frame}
    </Field>
  ) : (
    <>
      {frame}
      <FieldMessages controlId={controlId} error={error} hint={hint} />
    </>
  );
}
