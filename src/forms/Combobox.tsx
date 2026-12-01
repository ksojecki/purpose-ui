import { useId, type ComponentPropsWithRef } from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import { joinClassNames } from '../internal/classNames';
import {
  COMBOBOX_PANEL_CLASS_NAME,
  ComboboxList,
  comboboxOptionId,
} from '../internal/ComboboxList';
import { useComboboxState, type ComboboxOption } from '../internal/useComboboxState';
import { Spinner } from '../feedback/Spinner';

export type { ComboboxOption } from '../internal/useComboboxState';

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

/** Stays mounted so screen readers announce the first message too. */
function ComboboxStatus({ loading, text }: { loading: boolean; text?: string }) {
  return (
    <output
      className={
        text
          ? joinClassNames(COMBOBOX_PANEL_CLASS_NAME, 'flex items-center gap-2 px-3 py-2 text-sm')
          : 'sr-only'
      }
    >
      {loading && text ? <Spinner size="xs" /> : null}
      {text}
    </output>
  );
}

function statusText({
  emptyText,
  inputValue,
  loading,
  loadingText = 'Loading…',
}: Pick<ComboboxProps, 'emptyText' | 'inputValue' | 'loading' | 'loadingText'>) {
  if (loading) {
    return loadingText;
  }
  return inputValue.trim() === '' ? undefined : emptyText;
}

function inputClassName({
  className,
  controlSize = 'md',
  error,
  fullWidth = true,
}: Pick<ComboboxProps, 'className' | 'controlSize' | 'error' | 'fullWidth'>) {
  return joinClassNames(
    'input',
    INPUT_SIZE_CLASS_NAMES[controlSize],
    error ? 'input-error' : undefined,
    fullWidth ? 'w-full' : undefined,
    className,
  );
}

/** Whether the list is expanded, and the status text shown instead of an empty list. */
function listView({
  disabled,
  open,
  options,
  ...text
}: Pick<
  ComboboxProps,
  'disabled' | 'emptyText' | 'inputValue' | 'loading' | 'loadingText' | 'options'
> & {
  open: boolean;
}) {
  const shown = open && !disabled;
  const expanded = shown && options.length > 0;
  return { expanded, status: shown && !expanded ? statusText(text) : undefined };
}

type ComboboxControlProps = Omit<ComboboxProps, 'label' | 'hint' | 'id'> & {
  controlId: string;
  listLabel?: string;
};

function ComboboxControl({
  controlId,
  controlSize,
  fullWidth = true,
  className,
  error,
  inputValue,
  onInputChange,
  options,
  onSelect,
  onSubmit,
  listLabel,
  loading,
  loadingText,
  emptyText,
  disabled,
  onBlur,
  onFocus,
  onKeyDown,
  ...props
}: ComboboxControlProps) {
  const state = useComboboxState({ inputValue, onInputChange, onSelect, onSubmit, options });
  const { expanded, status } = listView({
    disabled,
    emptyText,
    inputValue,
    loading,
    loadingText,
    open: state.open,
    options,
  });

  return (
    <div
      className={joinClassNames('relative', fullWidth ? 'w-full' : 'w-fit')}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          state.close();
        }
      }}
    >
      <input
        autoComplete="off"
        {...props}
        aria-activedescendant={expanded ? comboboxOptionId(controlId, state.active) : undefined}
        aria-autocomplete="list"
        aria-controls={expanded ? `${controlId}-list` : undefined}
        aria-expanded={expanded}
        aria-invalid={error ? true : props['aria-invalid']}
        className={inputClassName({ className, controlSize, error, fullWidth })}
        disabled={disabled}
        id={controlId}
        onBlur={onBlur}
        onChange={(event) => state.type(event.currentTarget.value)}
        onFocus={(event) => {
          state.openList();
          onFocus?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          state.onKeyDown(event, expanded || status !== undefined);
        }}
        role="combobox"
        type="text"
        value={inputValue}
      />
      {expanded ? (
        <ComboboxList
          active={state.active}
          baseId={controlId}
          label={listLabel}
          onChoose={state.choose}
          onHighlight={state.highlight}
          options={options}
        />
      ) : null}
      <ComboboxStatus loading={loading === true} text={status} />
    </div>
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
 */
export function Combobox({
  label,
  hint,
  error,
  id,
  listLabel,
  'aria-describedby': callerDescribedBy,
  ...props
}: ComboboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const control = (
    <ComboboxControl
      {...props}
      aria-describedby={fieldDescribedBy(controlId, hint, error, callerDescribedBy)}
      controlId={controlId}
      error={error}
      listLabel={listLabel ?? label ?? props['aria-label']}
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
