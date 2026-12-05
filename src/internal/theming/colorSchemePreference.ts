import type { ColorScheme } from './storedTheme';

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

/** Stores `light` or `dark` under the key; `system` removes the key. */
export function storeColorScheme(storageKey: string, scheme: ColorScheme): void {
  try {
    if (scheme === 'system') {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, scheme);
    }
  } catch {
    // Storage is unavailable; the choice still applies to the current page.
  }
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
  if (scheme === 'system') {
    root.removeAttribute('data-theme');
    return;
  }
  if (scheme === 'dark') {
    root.setAttribute('data-theme', `${palette}-dark`);
    return;
  }
  root.setAttribute('data-theme', palette);
}
