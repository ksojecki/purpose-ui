export const COLOR_SCHEMES = ['light', 'dark', 'system'] as const;

/** `system` follows `prefers-color-scheme`. */
export type ColorScheme = (typeof COLOR_SCHEMES)[number];
