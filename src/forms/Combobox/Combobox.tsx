import {
  useId,
  useRef,
  type ComponentPropsWithRef,
  type FocusEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from '../Field';
import { joinClassNames } from '../../internal/classNames';
import { ComboboxPopup } from './ComboboxList';
import { useComboboxState, type ComboboxOption } from './useComboboxState';

export type { ComboboxOption } from './useComboboxState';

export interface ComboboxProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'size' | 'value' | 'defaultValue' | 'onChange' | 'onSelect' | 'onSubmit' | 'role'
> {
  /** Visible label. Without it, name the input with `aria-label`. */
  label?: string;
  /** Help text below the input. */
  hint?: string;
  /** Error message below the input; also marks the input invalid. */
  error?: string;
  /** @default 'md' */
  controlSize?: ControlSize;
  /**
   * Stretches to the container width.
   *
   * @default true
   */
  fullWidth?: boolean;
  /** The typed text. The caller owns it. */
  inputValue: string;
  /** Called with the new text on every keystroke, and with `''` when Escape clears the text. */
  onInputChange: (value: string) => void;
  /** Suggestions to show. Filter or fetch them from `inputValue`; the component shows them as given. */
  options: readonly ComboboxOption[];
  /** Called with the picked option. */
  onSelect: (option: ComboboxOption) => void;
  /** Called with the text when Enter is pressed and no option is highlighted. Without it, that Enter submits the enclosing form. */
  onSubmit?: (value: string) => void;
  /** Accessible name of the list. Defaults to `label`. */
  listLabel?: string;
  /**
   * Shows `loadingText` while there are no options yet.
   *
   * @default false
   */
  loading?: boolean;
  /** @default 'Loading…' */
  loadingText?: string;
  /** Shown when the text is not empty and there are no options. Omit it to show nothing. */
  emptyText?: string;
}

// Literal class names so Tailwind's scanner picks them up.
const INPUT_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'input-xs',
  sm: 'input-sm',
  md: '',
  lg: 'input-lg',
};

function inputClassName(
  controlSize: ControlSize,
  error: string | undefined,
  fullWidth: boolean,
  className?: string,
) {
  return joinClassNames(
    'input',
    INPUT_SIZE_CLASS_NAMES[controlSize],
    error ? 'input-error' : undefined,
    fullWidth ? 'w-full' : undefined,
    className,
  );
}

function attachInputRef(
  localRef: { current: HTMLInputElement | null },
  callerRef?: Ref<HTMLInputElement>,
) {
  return (node: HTMLInputElement | null) => {
    localRef.current = node;
    if (typeof callerRef === 'function') {
      const cleanup = callerRef(node);
      if (typeof cleanup === 'function') {
        return () => {
          localRef.current = null;
          cleanup();
        };
      }
    } else if (callerRef) {
      callerRef.current = node;
    }
    return undefined;
  };
}

function closeOnOutsideBlur(close: () => void) {
  return (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      close();
    }
  };
}

function chainHandler<E>(first?: (event: E) => void, second?: (event: E) => void) {
  return (event: E) => {
    first?.(event);
    second?.(event);
  };
}

function wrapField(
  control: ReactNode,
  {
    controlId,
    label,
    hint,
    error,
  }: { controlId: string; label?: string; hint?: string; error?: string },
) {
  if (label) {
    return (
      <Field controlId={controlId} error={error} hint={hint} label={label}>
        {control}
      </Field>
    );
  }
  return (
    <>
      {control}
      <FieldMessages controlId={controlId} error={error} hint={hint} />
    </>
  );
}

/**
 * Text input with a list of suggestions (WAI-ARIA combobox). The caller owns the text and the options,
 * so it can filter a static list or fetch suggestions. Arrow keys move the highlight, Enter picks it
 * (or calls `onSubmit` with the text), Escape closes the list and then clears the text.
 *
 * @example
 * ```tsx
 * <Combobox
 *   inputValue={query}
 *   label="City"
 *   onInputChange={setQuery}
 *   onSelect={(option) => setQuery(option.label)}
 *   options={cities.filter((city) => city.label.toLowerCase().includes(query.toLowerCase()))}
 * />
 * ```
 *
 * @intent combobox, autocomplete, async options, pick from list
 */
export function Combobox({
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  className,
  id,
  inputValue,
  onInputChange,
  options,
  onSelect,
  onSubmit,
  listLabel,
  loading = false,
  loadingText = 'Loading…',
  emptyText,
  disabled,
  onBlur,
  onFocus,
  onKeyDown,
  ref,
  'aria-describedby': callerDescribedBy,
  ...props
}: ComboboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useComboboxState({
    controlId,
    inputValue,
    options,
    disabled,
    loading,
    loadingText,
    emptyText,
    onInputChange,
    onSelect,
    onSubmit,
  });

  const control = (
    <div
      className={joinClassNames('relative', fullWidth ? 'w-full' : 'w-fit')}
      onBlur={closeOnOutsideBlur(state.close)}
    >
      <input
        autoComplete="off"
        {...props}
        aria-activedescendant={state.activeDescendant}
        aria-autocomplete="list"
        aria-controls={state.listId}
        aria-describedby={fieldDescribedBy(controlId, hint, error, callerDescribedBy)}
        aria-expanded={state.expanded}
        aria-invalid={error ? true : props['aria-invalid']}
        className={inputClassName(controlSize, error, fullWidth, className)}
        disabled={disabled}
        id={controlId}
        onBlur={onBlur}
        onChange={(event) => state.type(event.currentTarget.value)}
        onFocus={chainHandler(state.openList, onFocus)}
        onKeyDown={chainHandler(onKeyDown, state.onKeyDown)}
        ref={attachInputRef(inputRef, ref)}
        role="combobox"
        type="text"
        value={inputValue}
      />
      <ComboboxPopup
        baseId={controlId}
        label={listLabel ?? label ?? props['aria-label']}
        loading={loading}
        onFocusInput={() => inputRef.current?.focus()}
        options={options}
        state={state}
      />
    </div>
  );

  return wrapField(control, { controlId, label, hint, error });
}
