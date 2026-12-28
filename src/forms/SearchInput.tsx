import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { IconButton } from '../actions/IconButton';
import { Icon } from '../internal/Icon';
import { joinClassNames } from '../internal/classNames';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import type { InputProps } from './Input';

export interface SearchInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'onChange' | 'defaultValue'
> {
  /**
   * Starting text for uncontrolled use. Ignored when `value` is passed.
   *
   * @default ''
   */
  defaultValue?: string;
  /** Controlled text value. Pair with `onValueChange` to update or clear the field from outside. */
  value?: string;
  /** Called immediately on every text change and with `''` on clear. */
  onValueChange?: (text: string) => void;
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

function attachRef<T>(ref: Ref<T> | undefined, node: T) {
  if (typeof ref === 'function') {
    const cleanup = ref(node);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = node;
    return () => {
      ref.current = null;
    };
  }
  return () => undefined;
}

function useMergedInputRef(
  localRef: { current: HTMLInputElement | null },
  callerRef?: Ref<HTMLInputElement>,
) {
  return useCallback(
    (node: HTMLInputElement | null) => {
      localRef.current = node;
      if (node === null) {
        return undefined;
      }
      const detach = attachRef(callerRef, node);
      return () => {
        localRef.current = null;
        detach();
      };
    },
    [localRef, callerRef],
  );
}

function useDebouncedSearch(
  defaultValue: string,
  controlledValue: string | undefined,
  onValueChange: ((text: string) => void) | undefined,
  onSearch: (text: string) => void,
  debounceMs: number,
) {
  const [ownText, setOwnText] = useState(defaultValue);
  const text = controlledValue ?? ownText;
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const updateText = (next: string) => {
    if (controlledValue === undefined) {
      setOwnText(next);
    }
    onValueChange?.(next);
  };

  const searchNow = (next: string) => {
    clearTimeout(timerRef.current);
    onSearchRef.current(next);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.currentTarget.value;
    updateText(next);
    clearTimeout(timerRef.current);
    if (debounceMs <= 0) {
      onSearchRef.current(next);
      return;
    }
    timerRef.current = setTimeout(() => onSearchRef.current(next), debounceMs);
  };

  return { text, updateText, inputRef, handleChange, searchNow };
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
  value,
  onValueChange,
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
  ref,
  'aria-describedby': callerDescribedBy,
  ...props
}: SearchInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { text, updateText, inputRef, handleChange, searchNow } = useDebouncedSearch(
    defaultValue,
    value,
    onValueChange,
    onSearch,
    debounceMs,
  );
  const mergedInputRef = useMergedInputRef(inputRef, ref);

  const clear = () => {
    updateText('');
    searchNow('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) {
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
      <Icon className="shrink-0 text-base-content/70" name="search" />
      <input
        {...props}
        aria-describedby={fieldDescribedBy(controlId, hint, error, callerDescribedBy)}
        aria-invalid={error ? true : props['aria-invalid']}
        className="min-w-0 grow [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
        id={controlId}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        ref={mergedInputRef}
        type="search"
        value={text}
      />
      {text !== '' ? (
        <IconButton
          icon={<Icon name="close" />}
          label={clearLabel}
          onClick={clear}
          size="xs"
          type="button"
        />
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
