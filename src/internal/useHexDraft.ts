import { useState } from 'react';
import { isHexColor, normalizeHex } from './hex';

/**
 * Text state for a hex field bound to a controlled colour: keeps what the user types until it is a colour,
 * reports valid colours as lowercase `#rrggbb`, and returns to the controlled value on blur or when it changes.
 */
export function useHexDraft(value: string, onChange: (value: string) => void) {
  const [draft, setDraft] = useState<string>();
  const [source, setSource] = useState(value);
  if (source !== value) {
    // The parent replaced the colour: drop any unfinished text.
    setSource(value);
    setDraft(undefined);
  }
  const color = isHexColor(value) ? normalizeHex(value) : '#000000';
  const text = draft ?? color;

  return {
    color,
    text,
    textValid: isHexColor(text),
    pick: (next: string) => {
      setDraft(undefined);
      onChange(normalizeHex(next));
    },
    type: (next: string) => {
      setDraft(next);
      if (isHexColor(next)) {
        onChange(normalizeHex(next));
      }
    },
    settle: () => setDraft(undefined),
  };
}
