import {
  ThemeConfigError,
  defaultThemeConfig,
  parseThemeConfig,
  type ThemeConfig,
} from '@ksojecki/purpose-ui/theme-generator';

export const GENERATOR_STORAGE_KEY = 'ui-docs-theme-generator';
const HASH_PREFIX = '#config=';

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string) {
  const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

/** Parses JSON text as a theme config; returns the located issues instead of throwing. */
export function readConfig(
  text: string,
): { config: ThemeConfig; error?: undefined } | { config?: undefined; error: string } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { error: 'The file is not valid JSON.' };
  }
  try {
    return { config: parseThemeConfig(json) };
  } catch (error) {
    if (error instanceof ThemeConfigError) {
      return {
        error: error.issues.map((issue) => `${issue.path || 'File'}: ${issue.message}`).join('\n'),
      };
    }
    throw error;
  }
}

export function shareUrl(config: ThemeConfig) {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${HASH_PREFIX}${toBase64Url(JSON.stringify(config))}`;
}

/** The config to start with: a share link first, then the last stored setup, then the default. */
export function initialConfig(): { config: ThemeConfig; error?: string } {
  const { hash } = window.location;
  if (hash.startsWith(HASH_PREFIX)) {
    let text: string | undefined;
    try {
      text = fromBase64Url(hash.slice(HASH_PREFIX.length));
    } catch {
      text = undefined;
    }
    const shared = text === undefined ? { error: 'The link is damaged.' } : readConfig(text);
    if (shared.config) {
      return { config: shared.config };
    }
    return {
      config: storedConfig(),
      error: `The shared link has no valid config. ${shared.error}`,
    };
  }
  return { config: storedConfig() };
}

function storedConfig() {
  try {
    const text = localStorage.getItem(GENERATOR_STORAGE_KEY);
    if (text) {
      return readConfig(text).config ?? defaultThemeConfig;
    }
  } catch {
    // Storage can be blocked; start from the default.
  }
  return defaultThemeConfig;
}

export function storeConfig(config: ThemeConfig) {
  try {
    localStorage.setItem(GENERATOR_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Storage can be blocked; the setup then lasts for this page only.
  }
}

export function download(fileName: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
