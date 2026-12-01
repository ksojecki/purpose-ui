import {
  ThemeConfigError,
  parseThemeConfig,
  type ThemeConfigInput,
} from '../theme-generator/config';
import { generateTheme } from '../theme-generator/derive';
import { BUILT_IN_PALETTES } from './applyTheme';
import { PACKAGE_VERSION } from './packageVersion';
import { themeStyleText } from './styleText';

export const COLOR_SCHEMES = ['light', 'dark', 'system'] as const;

/** `system` follows `prefers-color-scheme`. */
export type ColorScheme = (typeof COLOR_SCHEMES)[number];

/** The entry `storeTheme` writes, as JSON, under the app's storage key. */
export interface StoredTheme {
  version: 1;
  /** Package version that generated `css`. */
  generator: string;
  /** The config as written, so pinned seeds stay pinned. */
  config: ThemeConfigInput;
  scheme: ColorScheme;
  /** `themeStyleText` output, applied by `theme-init.js` before the generator loads. */
  css: string;
}

// Values written in this tab, kept so the theme still applies when localStorage refuses writes.
const memory = new Map<string, string | null>();
const listeners = new Set<(key: string) => void>();

function readRaw(key: string) {
  if (memory.has(key)) {
    return memory.get(key) ?? null;
  }
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string | null) {
  memory.set(key, value);
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // The theme still applies for this page.
  }
  for (const listener of listeners) {
    listener(key);
  }
}

/** Calls `listener` with the key whenever a stored theme changes in this tab or another one. */
export function subscribeStoredTheme(listener: (key: string) => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null) {
      memory.set(event.key, event.newValue);
      listener(event.key);
    }
  };
  listeners.add(listener);
  globalThis.addEventListener?.('storage', onStorage);
  return () => {
    listeners.delete(listener);
    globalThis.removeEventListener?.('storage', onStorage);
  };
}

/** The raw stored string, for change detection. */
export function storedThemeSnapshot(key: string) {
  return readRaw(key);
}

function cssFor(config: ThemeConfigInput) {
  return themeStyleText(generateTheme(parseThemeConfig(config)));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEntry(entry: unknown): entry is StoredTheme {
  return (
    isObject(entry) &&
    entry.version === 1 &&
    (COLOR_SCHEMES as readonly unknown[]).includes(entry.scheme) &&
    typeof entry.generator === 'string' &&
    typeof entry.css === 'string'
  );
}

function currentEntry(entry: StoredTheme): StoredTheme | null {
  const parsed = parseThemeConfig(entry.config);
  if ((BUILT_IN_PALETTES as readonly string[]).includes(parsed.name)) {
    return null;
  }
  return entry.generator === PACKAGE_VERSION
    ? entry
    : { ...entry, generator: PACKAGE_VERSION, css: themeStyleText(generateTheme(parsed)) };
}

/** Parses a raw entry; `null` when it is missing or not a valid theme entry. */
export function parseStoredTheme(raw: string | null): StoredTheme | null {
  if (raw === null) {
    return null;
  }
  try {
    const entry: unknown = JSON.parse(raw);
    return isEntry(entry) ? currentEntry(entry) : null;
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof ThemeConfigError) {
      return null;
    }
    throw error;
  }
}

/**
 * The theme stored under `key`, or `null` for a missing, unreadable or invalid entry. CSS from another
 * package version is regenerated in memory; storage is not rewritten.
 */
export function readStoredTheme(key: string): StoredTheme | null {
  return parseStoredTheme(readRaw(key));
}

/**
 * Generates and stores a theme. Throws `ThemeConfigError` for an invalid config; storage failures are
 * swallowed, and the theme stays readable in this tab.
 */
export function storeTheme(
  key: string,
  config: ThemeConfigInput,
  scheme: ColorScheme,
): StoredTheme {
  if ((BUILT_IN_PALETTES as readonly string[]).includes(config.name)) {
    throw new Error(`"${config.name}" is a built-in palette; give the custom theme another name.`);
  }
  const entry: StoredTheme = {
    version: 1,
    generator: PACKAGE_VERSION,
    config,
    scheme,
    css: cssFor(config),
  };
  writeRaw(key, JSON.stringify(entry));
  return entry;
}

/** Removes the theme stored under `key`. */
export function clearStoredTheme(key: string) {
  writeRaw(key, null);
}

/** `data-theme` value for a config and scheme: `<name>` or `<name>-dark`. */
export function themeName(
  config: Pick<ThemeConfigInput, 'name'>,
  scheme: ColorScheme,
  prefersDark: boolean,
) {
  return scheme === 'dark' || (scheme === 'system' && prefersDark)
    ? `${config.name}-dark`
    : config.name;
}
