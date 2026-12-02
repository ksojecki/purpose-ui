import { inSrgb } from '../../internal/theme-generator/color';

/** Whole hues sampled around the wheel. */
export const HUE_STEPS = 360;

/** Above the highest chroma sRGB reaches in OKLCH (about 0.37). */
const CHROMA_CEILING = 0.4;
const SEARCH_STEPS = 16;
const CACHE_SIZE = 8;

const cache = new Map<number, readonly number[]>();

function edgeAtHue(lightness: number, hue: number) {
  let low = 0;
  let high = CHROMA_CEILING;
  for (let iteration = 0; iteration < SEARCH_STEPS; iteration += 1) {
    const mid = (low + high) / 2;
    if (inSrgb(lightness, mid, hue)) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}

/** Largest in-sRGB chroma for each whole hue at one lightness; recent lightnesses are cached. */
export function gamutEdge(lightness: number): readonly number[] {
  const cached = cache.get(lightness);
  if (cached) {
    return cached;
  }
  const edge = Array.from({ length: HUE_STEPS }, (_, hue) => edgeAtHue(lightness, hue));
  if (cache.size >= CACHE_SIZE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) {
      cache.delete(oldest);
    }
  }
  cache.set(lightness, edge);
  return edge;
}

/** In-sRGB chroma limit at a hue in degrees, from an edge built by `gamutEdge`. */
export function edgeAt(edge: readonly number[], hue: number) {
  return edge[Math.round(hue) % HUE_STEPS] ?? 0;
}

/** Highest in-sRGB chroma at any hue of an edge. */
export const gamutMax = (edge: readonly number[]) => Math.max(...edge);
