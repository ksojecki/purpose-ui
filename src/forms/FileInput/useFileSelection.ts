import { useEffect, useState, type ChangeEvent, type ChangeEventHandler } from 'react';

/** Empties the input, announces it with a `change` and keeps focus on the control. */
function clearFileInput(input: HTMLInputElement | null) {
  if (!input) {
    return;
  }
  input.value = '';
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.focus();
}

/**
 * The files a file input holds, for display. Re-read on every `change` and after the form's `reset`
 * (in a timeout, because `reset` fires before the browser clears the input and a handler may cancel it).
 */
export function useFileSelection(
  input: HTMLInputElement | null,
  onChange?: ChangeEventHandler<HTMLInputElement>,
  clearOnSelect = false,
) {
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    const form = input?.form;
    if (!input || !form) {
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleReset = () => {
      timer = setTimeout(() => setFiles(Array.from(input.files ?? [])), 0);
    };
    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
      clearTimeout(timer);
    };
  }, [input]);

  return {
    files,
    handleChange: (event: ChangeEvent<HTMLInputElement>) => {
      if (clearOnSelect) {
        onChange?.(event);
        event.currentTarget.value = '';
        setFiles([]);
        return;
      }
      setFiles(Array.from(event.currentTarget.files ?? []));
      onChange?.(event);
    },
    clear: () => clearFileInput(input),
  };
}
