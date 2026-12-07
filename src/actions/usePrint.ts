import { useEffect, useState } from 'react';

export interface UsePrintOptions {
  /** Runs before printing, such as loading the rest of the data. `isPending` stays `true` until it resolves. */
  onBeforePrint?: () => void | Promise<void>;
}

export interface UsePrintResult {
  /** Prints the page, after `onBeforePrint` when given. */
  run: () => Promise<void>;
  /** `true` while `onBeforePrint` runs. */
  isPending: boolean;
}

/**
 * Prints the page with `window.print()` from any control. With `onBeforePrint` it waits for it and prints once
 * the state it set is rendered.
 *
 * @example
 * ```tsx
 * const print = usePrint({ onBeforePrint: loadAllSteps });
 * <Button isLoading={print.isPending} onClick={() => void print.run()} purpose="utility">Print</Button>
 * ```
 *
 * @intent print
 */
export function usePrint({ onBeforePrint }: UsePrintOptions = {}): UsePrintResult {
  const [isPending, setIsPending] = useState(false);
  const [printRequests, setPrintRequests] = useState(0);

  // Print from an effect, so state the `onBeforePrint` callback set is in the DOM first.
  useEffect(() => {
    if (printRequests > 0) {
      window.print();
    }
  }, [printRequests]);

  async function run() {
    if (!onBeforePrint) {
      window.print();
      return;
    }
    setIsPending(true);
    try {
      await onBeforePrint();
      setPrintRequests((count) => count + 1);
    } finally {
      setIsPending(false);
    }
  }

  return { run, isPending };
}
