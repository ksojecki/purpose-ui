import { hexOf, oklchOf } from './color';

export const STEP = 0.005;
export const MIN_L = 0.1;
export const MAX_L = 0.95;
/** Below this chroma a seed's hue is noise. */
export const ACHROMATIC = 0.02;
export interface Seed {
  l: number;
  c: number;
  h: number | undefined;
}

export function seedOf(color: string): Seed {
  const { l, c, h } = oklchOf(color);
  return { l, c, h: c < ACHROMATIC ? (h ?? 0) : h };
}

export /**
 * Walks lightness from `start` in both directions in `STEP`s, nearest first, and returns the first value whose
 * colour passes `test`. Returns undefined when nothing between `MIN_L` and `MAX_L` passes.
 */
function nearestPassing(start: number, test: (l: number) => boolean) {
  const steps = Math.ceil((MAX_L - MIN_L) / STEP);
  for (let i = 0; i <= steps; i += 1) {
    for (const l of i === 0 ? [start] : [start - i * STEP, start + i * STEP]) {
      if (l >= MIN_L && l <= MAX_L && test(l)) {
        return l;
      }
    }
  }
  return undefined;
}

/** Walks lightness from `start` towards `direction` until `test` passes; stops at the bound. */
export function walk(start: number, direction: 1 | -1, test: (l: number) => boolean) {
  let l = Math.min(MAX_L, Math.max(MIN_L, start));
  while (l >= MIN_L && l <= MAX_L) {
    if (test(l)) {
      return l;
    }
    l += direction * STEP;
  }
  return Math.min(MAX_L, Math.max(MIN_L, l));
}

export function contentFor(h: number | undefined, c: number) {
  return {
    lightInk: hexOf(0.99, Math.min(c, 0.01), h),
    darkInk: hexOf(0.2, Math.min(c, 0.02), h),
  };
}
