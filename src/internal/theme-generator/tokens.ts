import { STATUS_ROLES, SEED_ROLES } from './roles';

const ROLES = [...SEED_ROLES, ...STATUS_ROLES];

/** Generated tokens (without `--`), in the order the built-in `themes/*.css` palettes list them. */
export const THEME_TOKENS = [
  ...ROLES.flatMap((role) => [`color-${role}`, `color-${role}-content`]),
  'color-base-100',
  'color-base-200',
  'color-base-300',
  'color-base-content',
  'radius-selector',
  'radius-field',
  'radius-box',
  'size-selector',
  'size-field',
  'border',
  'depth',
  'noise',
  'paper-dark',
  'paper-border',
  'ink-muted',
  'navbar-bg',
  'navbar-content',
  'control-border',
  'soft-ink-share',
  'paper-shadow',
  'elevation-1',
  'elevation-2',
  'elevation-3',
  'surface-highlight',
  'overlay-scrim',
] as const;

export type ThemeToken = (typeof THEME_TOKENS)[number];

/** Token values for one scheme, keyed by name without `--`. */
export type ThemeTokens = Partial<Record<ThemeToken, string>>;

/** Opaque colour tokens, edited with a colour picker rather than as free CSS text. */
export const OPAQUE_COLOR_TOKENS: readonly ThemeToken[] = THEME_TOKENS.filter(
  (token) =>
    token.startsWith('color-') ||
    [
      'paper-dark',
      'paper-border',
      'ink-muted',
      'navbar-bg',
      'navbar-content',
      'control-border',
    ].includes(token),
);
