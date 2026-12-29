import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import type { ColorScheme } from './colorScheme';
import {
  applyColorScheme,
  currentColorScheme,
  storeColorScheme,
  subscribeColorScheme,
} from './colorSchemePreference';

export interface ColorSchemeSettings {
  /** Palette name; its dark theme is `<palette>-dark`. */
  palette: string;
  /** localStorage key that keeps an explicit light or dark choice. */
  storageKey: string;
}

export interface ColorSchemeState {
  /** The visitor's choice. `system` follows `prefers-color-scheme`. */
  scheme: ColorScheme;
  /** Stores a choice and applies it to `<html data-theme>`. */
  setScheme: (scheme: ColorScheme) => void;
}

export const ColorSchemeContext = createContext<ColorSchemeState | null>(null);

const unsubscribeNothing = () => undefined;
const readServerScheme = (): ColorScheme => 'system';

/** Keeps the stored choice applied to `<html>`. Without settings it touches nothing and returns `null`. */
export function useColorSchemeSettings(
  settings: ColorSchemeSettings | undefined,
): ColorSchemeState | null {
  const palette = settings?.palette;
  const storageKey = settings?.storageKey;
  const subscribe = useCallback(
    (onChange: () => void) =>
      storageKey === undefined ? unsubscribeNothing : subscribeColorScheme(storageKey, onChange),
    [storageKey],
  );
  const scheme = useSyncExternalStore(
    subscribe,
    () => (storageKey === undefined ? 'system' : currentColorScheme(storageKey)),
    readServerScheme,
  );

  // Reads the store itself instead of using `scheme`, which is still the server's `system` right
  // after hydration and would drop the theme that `theme-init.js` set.
  useEffect(() => {
    if (palette === undefined || storageKey === undefined) {
      return undefined;
    }
    const applyCurrent = () => applyColorScheme(palette, currentColorScheme(storageKey));
    applyCurrent();

    return subscribeColorScheme(storageKey, applyCurrent);
  }, [palette, storageKey]);

  return useMemo(() => {
    if (storageKey === undefined) {
      return null;
    }
    return { scheme, setScheme: (next) => storeColorScheme(storageKey, next) };
  }, [scheme, storageKey]);
}

/** Throws when no settings reach the component that `user` names. */
export function requireColorScheme(state: ColorSchemeState | null, user: string): ColorSchemeState {
  if (state === null) {
    throw new Error(
      `${user} has no colour scheme settings. Pass colorScheme to PurposeUIProvider from ` +
        '@ksojecki/purpose-ui/provider.',
    );
  }
  return state;
}

/**
 * The visitor's light, dark or system choice and a setter, for a control of your own. Needs a
 * `PurposeUIProvider` with `colorScheme` above it.
 *
 * @example
 * ```tsx
 * const { scheme, setScheme } = useColorScheme();
 * ```
 */
export function useColorScheme(): ColorSchemeState {
  return requireColorScheme(useContext(ColorSchemeContext), 'useColorScheme');
}
