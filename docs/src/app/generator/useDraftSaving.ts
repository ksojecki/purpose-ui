import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useCallback, useEffect, useRef } from 'react';
import { DRAFT_KEY } from './generatorConfig';

/** Quiet time after the last change before the draft is written. */
export const DRAFT_DELAY_MS = 400;

function saveDraft(config: ThemeConfigInput) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(config));
  } catch {
    // The draft then lasts for this page only.
  }
}

/**
 * Writes the draft once changes pause, so a drag or a held arrow key does not write on every
 * frame. `flush` writes a pending draft at once, for pointer up and unmount.
 */
export function useDraftSaving() {
  const pending = useRef<ThemeConfigInput | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (pending.current) {
      saveDraft(pending.current);
      pending.current = undefined;
    }
  }, []);

  const schedule = useCallback(
    (config: ThemeConfigInput) => {
      pending.current = config;
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, DRAFT_DELAY_MS);
    },
    [flush],
  );

  useEffect(() => {
    // Closing the tab inside the quiet time would otherwise lose the last change.
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  return { schedule, flush };
}
