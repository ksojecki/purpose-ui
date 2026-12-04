import { useId } from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import { joinClassNames } from '../internal/classNames';
import { useHexDraft } from '../internal/useHexDraft';

export interface ColorInputProps {
  /** Visible label. Omit it and pass `aria-label` for a bare control. */
  label?: string;
  'aria-label'?: string;
  /** Accessible name of the swatch that opens the picker. Defaults to the label plus "colour picker". */
  pickerLabel?: string;
  hint?: string;
  error?: string;
  /** Current colour as hex (`#rrggbb`). */
  value: string;
  /** Called with a lowercase `#rrggbb` whenever either control holds a valid colour. */
  onChange: (value: string) => void;
  /** @default 'md' */
  controlSize?: ControlSize;
  /**
   * Stretches to the container width.
   *
   * @default true
   */
  fullWidth?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

// Literal class names so Tailwind's scanner picks them up.
const INPUT_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'input-xs',
  sm: 'input-sm',
  md: '',
  lg: 'input-lg',
};

const SWATCH_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'h-6 w-8',
  sm: 'h-8 w-10',
  md: 'h-10 w-12',
  lg: 'h-12 w-14',
};

const SWATCH_CLASS_NAME =
  'shrink-0 cursor-pointer rounded-field border border-(--control-border) bg-base-100 p-0.5 disabled:cursor-not-allowed';

function textClassName(controlSize: ControlSize, invalid: boolean) {
  return joinClassNames(
    'input min-w-0 flex-1 font-mono',
    INPUT_SIZE_CLASS_NAMES[controlSize],
    invalid ? 'input-error' : undefined,
  );
}

/**
 * A colour swatch that opens the platform picker, paired with a hex text field. Accepts `#rgb` and `#rrggbb`
 * with or without `#`; while the text is not a colour the field is marked invalid and `onChange` is not called.
 *
 * @example
 * ```tsx
 * <ColorInput label="Primary" onChange={setPrimary} value={primary} />
 * ```
 *
 * @intent colour, color input, pick a colour
 */
export function ColorInput({
  label,
  'aria-label': ariaLabel,
  pickerLabel,
  hint,
  error,
  value,
  onChange,
  controlSize = 'md',
  fullWidth = true,
  disabled,
  id,
  className,
}: ColorInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hex = useHexDraft(value, onChange);
  const invalid = Boolean(error) || !hex.textValid;
  const swatchLabel = pickerLabel ?? `${[label, ariaLabel, 'Colour'].find(Boolean)} colour picker`;

  const control = (
    <div
      className={joinClassNames(
        'flex items-center gap-2',
        fullWidth ? 'w-full' : undefined,
        className,
      )}
    >
      <input
        aria-label={swatchLabel}
        className={joinClassNames(SWATCH_CLASS_NAME, SWATCH_SIZE_CLASS_NAMES[controlSize])}
        disabled={disabled}
        onChange={(event) => hex.pick(event.target.value)}
        type="color"
        value={hex.color}
      />
      <input
        aria-describedby={fieldDescribedBy(controlId, hint, error)}
        aria-invalid={invalid ? true : undefined}
        aria-label={label ? undefined : ariaLabel}
        autoComplete="off"
        className={textClassName(controlSize, invalid)}
        disabled={disabled}
        id={controlId}
        maxLength={7}
        onBlur={hex.settle}
        onChange={(event) => hex.type(event.target.value)}
        spellCheck={false}
        value={hex.text}
      />
    </div>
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
