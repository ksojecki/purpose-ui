import { contrastRatio, hexOf } from './color';
import type { Scheme, ThemeConfig } from './config';
import { MAX_L, MIN_L, STEP, contentFor, seedOf } from './lightness';
import { CHART_SLOTS, type ThemeTokens } from './tokens';

/** Chart colours: chroma range and the starting lightness of each slot. */
const CHART_MIN_C = 0.1;
const CHART_MAX_C = 0.2;
const CHART_L: Record<Scheme, readonly number[]> = {
  light: [0.52, 0.66, 0.58, 0.44, 0.74, 0.5],
  dark: [0.72, 0.6, 0.8, 0.66, 0.56, 0.78],
};
/** Hues closer than this count as the same chart hue. */
const CHART_HUE_GAP = 12;
/** Gaps that differ by less than this many degrees count as equal, so float noise between runtimes cannot pick a different one. */
const GAP_TOLERANCE = 0.01;
/** Chart fills below this lightness move darker to fit text, above it lighter. */
const CHART_MIDDLE_L = 0.6;

function hueDistance(a: number, b: number) {
  const diff = Math.abs(a - b) % 360;
  return Math.min(diff, 360 - diff);
}

/** The middle of the widest gap between the given hues, going round the wheel; the first of equal gaps wins. */
export function widestGapMiddle(hues: number[]) {
  const sorted = [...hues];
  sorted.sort((a, b) => a - b);
  let widest = -1;
  let middle = 0;
  sorted.forEach((hue, index) => {
    const isLast = index === sorted.length - 1;
    const next = isLast ? sorted[0] + 360 : sorted[index + 1];
    if (next - hue > widest + GAP_TOLERANCE) {
      widest = next - hue;
      middle = (hue + widest / 2) % 360;
    }
  });
  return middle;
}

/** Primary, secondary and accent hues (dropping near-duplicates), then hues that split the widest gaps. */
function chartHues(colours: ChartColours) {
  const hues: number[] = [];
  for (const role of ['primary', 'secondary', 'accent'] as const) {
    const hue = seedOf(colours[role]).h ?? 0;
    if (hues.every((taken) => hueDistance(taken, hue) >= CHART_HUE_GAP)) {
      hues.push(hue);
    }
  }
  while (hues.length < CHART_SLOTS.length) {
    hues.push(widestGapMiddle(hues));
  }
  return hues;
}

/** A chart fill and its content; when neither ink reads, the fill moves away from mid lightness until one does. */
function chartPair(start: number, c: number, h: number, threshold: number) {
  const { lightInk, darkInk } = contentFor(h, c);
  const direction = start >= CHART_MIDDLE_L ? 1 : -1;
  let l = start;
  for (;;) {
    const fill = hexOf(l, c, h);
    const content =
      contrastRatio(fill, lightInk) >= contrastRatio(fill, darkInk) ? lightInk : darkInk;
    const atBound = l + direction * STEP < MIN_L || l + direction * STEP > MAX_L;
    if (contrastRatio(fill, content) >= threshold || atBound) {
      return { fill, content };
    }
    l += direction * STEP;
  }
}

type ChartColours = Pick<ThemeConfig['colors'], 'primary' | 'secondary' | 'accent'>;

export function chartTokens(colours: ChartColours, scheme: Scheme, threshold: number): ThemeTokens {
  const seedChroma = Math.max(
    ...(['primary', 'secondary', 'accent'] as const).map((role) => seedOf(colours[role]).c),
  );
  const c = Math.min(CHART_MAX_C, Math.max(CHART_MIN_C, seedChroma));
  const tokens: ThemeTokens = {};
  chartHues(colours).forEach((hue, index) => {
    const slot = CHART_SLOTS[index];
    const { fill, content } = chartPair(CHART_L[scheme][index], c, hue, threshold);
    tokens[`chart-${slot}`] = fill;
    tokens[`chart-${slot}-content`] = content;
  });
  return tokens;
}
