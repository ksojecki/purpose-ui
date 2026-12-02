/** `maxChroma` of a `ColorWheel`: a fixed rim chroma, or `'auto'` to fit the rim to the handles. */
export type RimChroma = number | 'auto';

/** Lowest fitted rim, so near-grey colours do not fill the wheel with a tiny chroma range. */
export const MIN_RIM = 0.08;
const HEADROOM = 1.5;
const RIM_STEP = 0.01;

/**
 * Rim chroma for `'auto'`: 1.5× the highest handle chroma, at least `MIN_RIM` and at most the
 * gamut's highest chroma at this lightness. Rounded up to 0.01 so small moves do not repaint.
 */
export function fitRim(chromas: readonly number[], gamutMax: number) {
  const wanted = Math.max(MIN_RIM, ...chromas.map((chroma) => chroma * HEADROOM));
  const capped = Math.min(wanted, Math.max(gamutMax, MIN_RIM));
  const steps = Math.ceil(Number((capped / RIM_STEP).toFixed(6)));
  return Number((steps * RIM_STEP).toFixed(2));
}
