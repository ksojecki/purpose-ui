import type { ColorScheme } from './colorScheme';

// Choices that localStorage did not keep or cannot return, so they still apply to this page.
const unsavedSchemes = new Map<string, ColorScheme>();
const listeners = new Set<(storageKey: string) => void>();

/** Returns the stored choice; a missing, invalid or unreadable value means `system`. */
export function readStoredColorScheme(storageKey: string): ColorScheme {
  try {
    const value = localStorage.getItem(storageKey);
    if (value === 'light' || value === 'dark') {
      return value;
    }
    return 'system';
  } catch {
    return 'system';
  }
}

/** The choice in effect on this page: the stored one, or a later one that storage refused. */
export function currentColorScheme(storageKey: string): ColorScheme {
  return unsavedSchemes.get(storageKey) ?? readStoredColorScheme(storageKey);
}

/** Stores `light` or `dark` under the key; `system` removes the key. */
export function storeColorScheme(storageKey: string, scheme: ColorScheme): void {
  try {
    if (scheme === 'system') {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, scheme);
    }
  } catch {
    // Storage is unavailable; the check below keeps the choice for this page.
  }
  if (readStoredColorScheme(storageKey) === scheme) {
    unsavedSchemes.delete(storageKey);
  } else {
    unsavedSchemes.set(storageKey, scheme);
  }
  for (const listener of listeners) {
    listener(storageKey);
  }
}

/** Calls `onChange` when the choice under `storageKey` changes in this tab or another one. */
export function subscribeColorScheme(storageKey: string, onChange: () => void): () => void {
  const onStore = (changedKey: string) => {
    if (changedKey === storageKey) {
      onChange();
    }
  };
  // A null key means another tab cleared the whole storage.
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      unsavedSchemes.delete(storageKey);
      onChange();
    }
  };
  listeners.add(onStore);
  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(onStore);
    window.removeEventListener('storage', onStorage);
  };
}

function themeForScheme(palette: string, scheme: ColorScheme): string | null {
  if (scheme === 'system') {
    return null;
  }
  return scheme === 'dark' ? `${palette}-dark` : palette;
}

/**
 * Sets `data-theme` on the root to the palette's light theme or its `-dark` theme.
 * `system` removes the attribute, so `prefers-color-scheme` decides.
 */
export function applyColorScheme(
  palette: string,
  scheme: ColorScheme,
  root: HTMLElement = document.documentElement,
): void {
  const theme = themeForScheme(palette, scheme);

  if (root.getAttribute('data-theme') === theme) {
    return;
  }
  if (theme === null) {
    root.removeAttribute('data-theme');
    return;
  }
  root.setAttribute('data-theme', theme);
}
