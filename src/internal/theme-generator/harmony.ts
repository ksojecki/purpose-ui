import { hexOf, oklchOf } from './color';
import type { SeedRole } from './roles';
import { normalizeHex } from '../hex';

export const HARMONY_SCHEMES = [
  'monochromatic',
  'analogous',
  'complementary',
  'split-complementary',
  'triadic',
  'tetradic',
] as const;

export type HarmonyScheme = (typeof HARMONY_SCHEMES)[number];

/** A base colour and the colour-theory scheme that derives the other seeds from it. */
export interface ThemeHarmony {
  /** Hex colour used as primary. */
  base: string;
  scheme: HarmonyScheme;
}

const HUE_OFFSETS: Record<HarmonyScheme, [secondary: number, accent: number]> = {
  monochromatic: [0, 0],
  analogous: [30, -30],
  complementary: [0, 180],
  'split-complementary': [150, 210],
  triadic: [120, 240],
  tetradic: [90, 180],
};

const MIN_L = 0.15;
const MAX_L = 0.9;
const MONO_STEP = 0.12;
const NEUTRAL_L = 0.3;
const NEUTRAL_C = 0.02;
/** Secondary is calmer than primary: less chroma, a little lighter. */
const SECONDARY_CHROMA = 0.7;
const COMPLEMENTARY_SECONDARY_CHROMA = 0.5;
const SECONDARY_LIFT = 0.06;
/** Accent is the loudest role, up to this chroma (and the sRGB gamut). */
const ACCENT_CHROMA = 1.25;
const MAX_ACCENT_C = 0.3;

const clampL = (l: number) => Math.min(MAX_L, Math.max(MIN_L, l));
const rotate = (hue: number | undefined, offset: number) =>
  hue === undefined ? undefined : (((hue + offset) % 360) + 360) % 360;

/** Lightness one step away from `l`, or two steps the other way when one step leaves the range. */
function step(l: number, direction: 1 | -1) {
  const next = l + direction * MONO_STEP;
  return next >= MIN_L && next <= MAX_L ? next : l - direction * 2 * MONO_STEP;
}

/**
 * Primary, secondary, accent and neutral seeds from a base colour. Secondary and accent take the
 * scheme's hue offsets; secondary is calmer and lighter than primary, accent more chromatic.
 */
export function harmonySeeds(base: string, scheme: HarmonyScheme): Record<SeedRole, string> {
  const { l: rawL, c, h } = oklchOf(base);
  const l = clampL(rawL);
  const [secondaryOffset, accentOffset] = HUE_OFFSETS[scheme];
  const neutral = hexOf(NEUTRAL_L, Math.min(NEUTRAL_C, c), h);
  if (scheme === 'monochromatic') {
    return {
      primary: normalizeHex(base),
      secondary: hexOf(step(l, 1), c * 0.6, h),
      accent: hexOf(step(l, -1), c, h),
      neutral,
    };
  }
  const secondaryChroma =
    scheme === 'complementary' ? COMPLEMENTARY_SECONDARY_CHROMA : SECONDARY_CHROMA;
  return {
    primary: normalizeHex(base),
    secondary: hexOf(clampL(l + SECONDARY_LIFT), c * secondaryChroma, rotate(h, secondaryOffset)),
    accent: hexOf(l, Math.min(MAX_ACCENT_C, c * ACCENT_CHROMA), rotate(h, accentOffset)),
    neutral,
  };
}
