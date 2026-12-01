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
