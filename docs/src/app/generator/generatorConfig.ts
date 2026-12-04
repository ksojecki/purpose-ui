import { BUILT_IN_PALETTES } from '@ksojecki/purpose-ui/theming';
import {
  generateTheme,
  parseThemeConfig,
  SEED_ROLES,
  STATUS_ROLES,
  THEME_DEPTH_TOKENS,
  themeCss,
  ThemeConfigError,
  type ThemeConfigInput,
  type ThemeTokens,
} from '@ksojecki/purpose-ui/theme-generator';
import type { CSSProperties } from 'react';
import { PACKAGE_VERSION } from '../projectConfig';

/** The generator's own draft; the theme used on the site is stored separately. */
export const DRAFT_KEY = 'ui-docs-theme-generator';
export const SHARE_PARAM = 'config';

export const STARTER_CONFIG: ThemeConfigInput = {
  version: 1,
  name: 'mine',
  harmony: { base: '#2f6b7a', scheme: 'analogous' },
  contrast: 'AA',
  shape: { radius: 'soft', border: 1 },
  // A plain navbar, primary for when the reader switches it to light or strong, secondary headings.
  navbar: 'plain',
  navbarColor: 'primary',
  headingColor: 'secondary',
};

export type ParseResult = { ok: true; config: ThemeConfigInput } | { ok: false; errors: string[] };

/** Parses JSON text into a config as written; `errors` are located, such as `colors.primary: …`. */
const builtInError = (name: string) => `name: "${name}" is a built-in palette.`;

export function readConfigText(text: string): ParseResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['The file is not valid JSON.'] };
  }
  try {
    const parsed = parseThemeConfig(value);
    if ((BUILT_IN_PALETTES as readonly string[]).includes(parsed.name)) {
      return { ok: false, errors: [builtInError(parsed.name)] };
    }
    return { ok: true, config: value as ThemeConfigInput };
  } catch (error) {
    if (error instanceof ThemeConfigError) {
      return { ok: false, errors: error.issues.map((issue) => `${issue.path}: ${issue.message}`) };
    }
    throw error;
  }
}

/** The config to export: the harmony plus only the seeds pinned by hand. */
export function exportedConfig(config: ThemeConfigInput) {
  const { colors, ...rest } = config;
  const pinned = Object.fromEntries(
    Object.entries(colors ?? {}).filter(([, value]) => value !== undefined),
  );
  return Object.keys(pinned).length === 0 ? rest : { ...rest, colors: pinned };
}

export function configJson(config: ThemeConfigInput) {
  return `${JSON.stringify(exportedConfig(config), null, 2)}\n`;
}

export function shareHash(config: ThemeConfigInput) {
  return `#${SHARE_PARAM}=${encodeURIComponent(JSON.stringify(exportedConfig(config)))}`;
}

/** The config in a share link's hash, if it holds one. */
export function configFromHash(hash: string): ParseResult | undefined {
  const raw = new URLSearchParams(hash.replace(/^#/, '')).get(SHARE_PARAM);
  return raw === null ? undefined : readConfigText(raw);
}

/** The generated theme, or the located errors of an invalid config. */
export function generated(config: ThemeConfigInput) {
  try {
    const parsed = parseThemeConfig(config);
    if ((BUILT_IN_PALETTES as readonly string[]).includes(parsed.name)) {
      return { theme: undefined, css: undefined, errors: [builtInError(parsed.name)] };
    }
    const theme = generateTheme(parsed);
    // Unset status colours have no seed; their generated light fill is the starting point to edit.
    const statusFills = Object.fromEntries(
      STATUS_ROLES.map((role) => [role, theme.light[`color-${role}`]]),
    );
    const seeds = { ...statusFills, ...parsed.colors };
    return {
      theme,
      css: themeCss(theme, { version: PACKAGE_VERSION }),
      errors: [] as string[],
      seeds,
    };
  } catch (error) {
    if (error instanceof ThemeConfigError) {
      return {
        theme: undefined,
        css: undefined,
        errors: error.issues.map((issue) => `${issue.path}: ${issue.message}`),
      };
    }
    throw error;
  }
}

/**
 * The soft fills and highlight that `theme.css` mixes from the role colours. `theme.css` declares
 * them on `[data-theme]`, where they resolve against the site palette, so the preview redeclares them.
 */
function softTokens() {
  const roles = [...SEED_ROLES, ...STATUS_ROLES];
  return {
    ...Object.fromEntries(
      roles.map((role) => [
        `--color-${role}-soft`,
        `color-mix(in oklab, var(--color-${role}) var(--role-soft-share), var(--color-base-100))`,
      ]),
    ),
    '--color-highlight':
      'color-mix(in oklab, var(--color-accent) var(--highlight-share), var(--color-base-100))',
  };
}

/** Token custom properties for a preview pane, scoped to the element instead of the document. */
export function previewStyle(tokens: ThemeTokens, scheme: 'light' | 'dark'): CSSProperties {
  return {
    ...Object.fromEntries(THEME_DEPTH_TOKENS.map((token) => [`--${token}`, 'initial'])),
    ...Object.fromEntries(Object.entries(tokens).map(([token, value]) => [`--${token}`, value])),
    '--focus-ring-color': 'color-mix(in srgb, var(--color-primary) 70%, transparent)',
    ...softTokens(),
    colorScheme: scheme,
  } as CSSProperties;
}
