import { STATUS_ROLES, SEED_ROLES } from './roles';

const ROLES = [...SEED_ROLES, ...STATUS_ROLES];

/** Slots of the categorical chart palette, `--chart-1` to `--chart-6`. */
export const CHART_SLOTS = [1, 2, 3, 4, 5, 6] as const;

export const THEME_DEPTH_TOKENS = [
  'action-shadow',
  'action-gradient',
  'action-hover-shadow',
  'action-border-gradient',
  'action-border-color',
  'action-pressed-shadow',
  'action-press-motion',
  'choice-shadow',
  'recessed-shadow',
  'panel-shadow',
  'navbar-shadow',
  'range-knob',
  'choice-cap',
] as const;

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
  ...ROLES.map((role) => `color-${role}-ink` as const),
  ...CHART_SLOTS.flatMap((slot) => [`chart-${slot}`, `chart-${slot}-content`] as const),
  'role-soft-share',
  'highlight-share',
  'heading-ink',
  'nav-marker',
  ...THEME_DEPTH_TOKENS,
] as const;

export type ThemeToken = (typeof THEME_TOKENS)[number];

/** Token values for one scheme, keyed by name without `--`. */
export type ThemeTokens = Partial<Record<ThemeToken, string>>;

/** Opaque colour tokens, edited with a colour picker rather than as free CSS text. */
export const OPAQUE_COLOR_TOKENS: readonly ThemeToken[] = THEME_TOKENS.filter(
  (token) =>
    token.startsWith('color-') ||
    token.startsWith('chart-') ||
    [
      'paper-dark',
      'paper-border',
      'ink-muted',
      'navbar-bg',
      'navbar-content',
      'control-border',
    ].includes(token),
);
