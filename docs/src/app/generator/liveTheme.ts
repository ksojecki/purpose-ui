import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useMemo, useSyncExternalStore } from 'react';
import { CUSTOM_THEME_KEY, PALETTES, type Palette } from '../theme/themeChoice';

/** Set while "Use on this site" is checked; holds what the site showed before, for unchecking. */
export const LIVE_THEME_KEY = `${CUSTOM_THEME_KEY}-live`;
const CHANGE_EVENT = 'ui-docs-live-theme';

/** The site before live mode started: its palette and the custom theme saved then, if any. */
export interface LiveSnapshot {
  palette: Palette;
  config: ThemeConfigInput | null;
}

function isPalette(value: unknown): value is Palette {
  return value === 'custom' || PALETTES.some((palette) => palette === value);
}

function parseSnapshot(raw: string | null): LiveSnapshot | null {
  if (raw === null) {
    return null;
  }
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || !('palette' in value)) {
      return null;
    }
    const { palette, config } = value as { palette: unknown; config?: unknown };
    if (!isPalette(palette)) {
      return null;
    }
    const saved =
      typeof config === 'object' && config !== null ? (config as ThemeConfigInput) : null;
    return { palette, config: saved };
  } catch {
    return null;
  }
}

function readRaw() {
  try {
    return localStorage.getItem(LIVE_THEME_KEY);
  } catch {
    return null;
  }
}

function write(raw: string | null) {
  try {
    if (raw === null) {
      localStorage.removeItem(LIVE_THEME_KEY);
    } else {
      localStorage.setItem(LIVE_THEME_KEY, raw);
    }
  } catch {
    // Storage can be blocked; live mode then lasts until the next change event only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function startLive(snapshot: LiveSnapshot) {
  write(JSON.stringify(snapshot));
}

export function stopLive() {
  write(null);
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** The live-mode snapshot, or null when "Use on this site" is off; null while hydrating. */
export function useLiveTheme() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => parseSnapshot(raw), [raw]);
}
