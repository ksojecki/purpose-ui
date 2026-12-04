import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { IconButton } from '../actions/IconButton';
import { TbSearch, TbX } from '../icons';
import { joinClassNames } from '../internal/classNames';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import type { InputProps } from './Input';

export interface SearchInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'onChange' | 'defaultValue'
> {
  /**
   * Starting text. The field keeps its own text after that.
   *
   * @default ''
   */
  defaultValue?: string;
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
  /** Called with the text after `debounceMs` without typing, at once on Enter, and with `''` on clear. */
  onSearch: (text: string) => void;
  /**
   * Milliseconds to wait after the last key. `0` searches on every change.
   *
   * @default 300
   */
  debounceMs?: number;
  /**
   * Accessible name of the clear button.
   *
   * @default 'Clear search'
   */
  clearLabel?: string;
}

// Literal class names so Tailwind's scanner picks them up.
const INPUT_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'input-xs',
  sm: 'input-sm',
  md: '',
  lg: 'input-lg',
};

function frameClassNames(
  controlSize: ControlSize,
  fullWidth: boolean,
  error: string | undefined,
  className: string | undefined,
) {
  return joinClassNames(
    'input items-center gap-2',
    INPUT_SIZE_CLASS_NAMES[controlSize],
    error ? 'input-error' : undefined,
    fullWidth ? 'w-full' : undefined,
    className,
  );
}

function useDebouncedSearch(
  defaultValue: string,
  onSearch: (text: string) => void,
  debounceMs: number,
) {
  const [text, setText] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const searchNow = (next: string) => {
    clearTimeout(timerRef.current);
    onSearchRef.current(next);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.currentTarget.value;
    setText(next);
    clearTimeout(timerRef.current);
    if (debounceMs <= 0) {
      onSearchRef.current(next);
      return;
    }
    timerRef.current = setTimeout(() => onSearchRef.current(next), debounceMs);
  };

  return { text, setText, inputRef, handleChange, searchNow };
}

/**
 * Search field with a debounced `onSearch`, a clear button and the `search` landmark.
 * Enter searches at once. Escape or the clear button empties the field and keeps focus in it.
 *
 * @example
 * ```tsx
 * <SearchInput label="Search transactions" onSearch={setQuery} />
 * ```
 *
 * @intent search, find, filter text
 */
export function SearchInput({
  defaultValue = '',
  onSearch,
  debounceMs = 300,
  clearLabel = 'Clear search',
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  className,
  id,
  'aria-describedby': callerDescribedBy,
  ...props
}: SearchInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { text, setText, inputRef, handleChange, searchNow } = useDebouncedSearch(
    defaultValue,
    onSearch,
    debounceMs,
  );

  const clear = () => {
    setText('');
    searchNow('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.key === 'Enter') {
      searchNow(event.currentTarget.value);
    }
    if (event.key === 'Escape' && text !== '') {
      event.preventDefault();
      clear();
    }
  };

  const frame = (
    <div className={frameClassNames(controlSize, fullWidth, error, className)}>
      <TbSearch aria-hidden="true" className="shrink-0 text-base-content/70" />
      <input
        {...props}
        aria-describedby={fieldDescribedBy(controlId, hint, error, callerDescribedBy)}
        aria-invalid={error ? true : props['aria-invalid']}
        className="min-w-0 grow"
        id={controlId}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        type="search"
        value={text}
      />
      {text !== '' ? (
        <IconButton icon={<TbX />} label={clearLabel} onClick={clear} size="xs" type="button" />
      ) : null}
    </div>
  );

  return (
    <search>
      <SearchField controlId={controlId} error={error} hint={hint} label={label}>
        {frame}
      </SearchField>
    </search>
  );
}

function SearchField({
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
