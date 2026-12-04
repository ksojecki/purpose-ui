export const SEED_ROLES = ['primary', 'secondary', 'accent', 'neutral'] as const;
export const STATUS_ROLES = ['info', 'success', 'warning', 'error'] as const;
export const RADIUS_PRESETS = ['sharp', 'soft', 'round'] as const;
export const SCHEMES = ['light', 'dark'] as const;

export type SeedRole = (typeof SEED_ROLES)[number];
export type StatusRole = (typeof STATUS_ROLES)[number];
export type ColorRole = SeedRole | StatusRole;
export type RadiusPreset = (typeof RADIUS_PRESETS)[number];
export type Scheme = (typeof SCHEMES)[number];
export type ContrastTarget = 'AA' | 'AAA';

export const THEME_STYLES = ['default', 'tactile'] as const;
export type ThemeStyle = (typeof THEME_STYLES)[number];

/** `strong` is a dark navbar in both schemes; `light` is a pale one with dark text. */
export const NAVBAR_STYLES = ['plain', 'light', 'strong'] as const;
export type NavbarStyle = (typeof NAVBAR_STYLES)[number];

/** Seed whose hue colours the navbar. */
export const NAVBAR_COLORS = ['neutral', 'primary', 'secondary'] as const;
export type NavbarColor = (typeof NAVBAR_COLORS)[number];

/** Seed whose ink colours section headings, eyebrows, side nav titles and the side nav marker. */
export const HEADING_COLORS = ['neutral', 'primary', 'secondary'] as const;
export type HeadingColor = (typeof HEADING_COLORS)[number];
