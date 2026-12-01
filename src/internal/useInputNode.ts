import { useCallback, useState, type Ref } from 'react';

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
}

/** The element behind a forwarded input ref, as state, plus a callback ref that also feeds the caller's `ref`. */
export function useInputNode(ref?: Ref<HTMLInputElement>) {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const inputRef = useCallback(
    (node: HTMLInputElement | null) => {
      setInput(node);
      assignRef(ref, node);
    },
    [ref],
  );
  return [input, inputRef] as const;
}
