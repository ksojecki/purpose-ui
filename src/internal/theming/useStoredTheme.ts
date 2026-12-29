import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { ThemeConfigInput } from '../theme-generator/config';
import { applyTheme, removeTheme } from './applyTheme';
import type { ColorScheme } from './colorScheme';
import {
  clearStoredTheme,
  parseStoredTheme,
  storeTheme,
  storedThemeSnapshot,
  subscribeStoredTheme,
  themeName,
  type StoredTheme,
} from './storedTheme';

export interface UseStoredThemeOptions {
  /** `localStorage` key of the stored theme. */
  storageKey: string;
  /** Element that gets `data-theme`. @default document.documentElement */
  root?: HTMLElement;
  /**
   * Set `data-theme` on `root` to the stored theme. Pass `false` when the app lets users pick between
   * the custom theme and other palettes and sets `data-theme` itself.
   *
   * @default true
   */
  setDataTheme?: boolean;
}

export interface StoredThemeState {
  /** The stored config as written, or `null` when none is stored. */
  config: ThemeConfigInput | null;
  /** @default 'system' when nothing is stored */
  scheme: ColorScheme;
  /** Stores and applies a config, keeping the current scheme. Throws `ThemeConfigError` for an invalid one. */
  setConfig: (config: ThemeConfigInput) => void;
  /** Stores and applies a scheme; ignored until a config is stored. */
  setScheme: (scheme: ColorScheme) => void;
  /** Removes the stored theme and its CSS. */
  clear: () => void;
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

function subscribePrefersDark(listener: () => void) {
  const query = globalThis.matchMedia?.(DARK_QUERY);
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

const prefersDarkSnapshot = () => globalThis.matchMedia?.(DARK_QUERY).matches ?? false;

/** Applies or removes the stored theme; returns the `data-theme` value it set, if any. */
function syncTheme(
  element: HTMLElement,
  stored: StoredTheme | null,
  prefersDark: boolean,
  setDataTheme: boolean,
  previous: string | null,
) {
  const doc = element.ownerDocument;
  if (stored) {
    applyTheme(stored, { document: doc });
    if (!setDataTheme) {
      return null;
    }
    const name = themeName(stored.config, stored.scheme, prefersDark);
    element.setAttribute('data-theme', name);
    return name;
  }
  removeTheme({ document: doc });
  if (previous !== null && element.getAttribute('data-theme') === previous) {
    element.removeAttribute('data-theme');
  }
  return null;
}

/**
 * The theme a user saved under `storageKey`, kept applied: its CSS is installed, `data-theme` follows
 * the scheme (and the system setting for `system`), and changes from other tabs apply here.
 *
 * @example
 * ```tsx
 * const { config, scheme, setConfig, setScheme, clear } = useStoredTheme({ storageKey: 'app-theme' });
 * ```
 */
export function useStoredTheme({
  storageKey,
  root,
  setDataTheme = true,
}: UseStoredThemeOptions): StoredThemeState {
  const subscribe = useCallback(
    (listener: () => void) =>
      subscribeStoredTheme((key) => {
        if (key === storageKey) {
          listener();
        }
      }),
    [storageKey],
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => storedThemeSnapshot(storageKey),
    () => null,
  );
  const stored = useMemo(() => parseStoredTheme(raw), [raw]);
  const prefersDark = useSyncExternalStore(subscribePrefersDark, prefersDarkSnapshot, () => false);
  const appliedName = useRef<string | null>(null);

  useEffect(() => {
    const element = root ?? document.documentElement;
    appliedName.current = syncTheme(
      element,
      stored,
      prefersDark,
      setDataTheme,
      appliedName.current,
    );
  }, [stored, prefersDark, root, setDataTheme]);

  const scheme = stored?.scheme ?? 'system';
  return {
    config: stored?.config ?? null,
    scheme,
    setConfig: useCallback(
      (config: ThemeConfigInput) => {
        storeTheme(storageKey, config, scheme);
      },
      [storageKey, scheme],
    ),
    setScheme: useCallback(
      (next: ColorScheme) => {
        if (stored) {
          storeTheme(storageKey, stored.config, next);
        }
      },
      [storageKey, stored],
    ),
    clear: useCallback(() => clearStoredTheme(storageKey), [storageKey]),
  };
}
