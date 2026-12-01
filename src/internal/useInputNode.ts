import { useCallback, useState, type Ref } from 'react';

/** Passes the node to the caller's ref and returns how to detach it, keeping a React 19 ref cleanup. */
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

/** The element behind a forwarded input ref, as state, plus a callback ref that also feeds the caller's `ref`. */
export function useInputNode(ref?: Ref<HTMLInputElement>) {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const inputRef = useCallback(
    (node: HTMLInputElement) => {
      setInput(node);
      const detach = attachRef(ref, node);
      return () => {
        setInput(null);
        detach();
      };
    },
    [ref],
  );
  return [input, inputRef] as const;
}
