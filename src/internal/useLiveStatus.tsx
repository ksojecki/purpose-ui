import { useCallback, useState } from 'react';

interface LiveStatus {
  message: string;
  /** Flips on each announcement, so an identical message still changes the text. */
  alternate: boolean;
}

/**
 * Text for a polite live region. Screen readers only announce a changed region, so a repeated message
 * gets a trailing no-break space on every other announcement. Before the first message the region is empty.
 */
export function useLiveStatus() {
  const [live, setLive] = useState<LiveStatus>({ message: '', alternate: true });

  function announce(message: string) {
    setLive((previous) => ({ message, alternate: !previous.alternate }));
  }

  // The first message goes out as written; repeats alternate a trailing no-break space.
  const status = live.alternate && live.message !== '' ? `${live.message}\u00A0` : live.message;
  /** Empties the region without counting as an announcement. Stable across renders, so effects can call it. */
  const clear = useCallback(() => {
    setLive((previous) => ({ ...previous, message: '' }));
  }, []);

  return { status, announce, clear };
}

/** Visually hidden polite region for a `useLiveStatus` message. Render it once, near the control. */
export function LiveRegion({ status }: { status: string }) {
  return <output className="sr-only">{status}</output>;
}
