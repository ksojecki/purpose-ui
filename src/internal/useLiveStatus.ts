import { useState } from 'react';

interface LiveStatus {
  message: string;
  /** Flips on each announcement, so an identical message still changes the text. */
  alternate: boolean;
}

/**
 * Text for a polite live region. Screen readers only announce a changed region, so a repeated message
 * gets a trailing no-break space on every other announcement.
 */
export function useLiveStatus() {
  const [live, setLive] = useState<LiveStatus>({ message: '', alternate: false });

  function announce(message: string) {
    setLive((previous) => ({ message, alternate: !previous.alternate }));
  }

  const status = live.alternate ? `${live.message} ` : live.message;
  return { status, announce };
}
