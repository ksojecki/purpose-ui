import { hexOf, oklchOf } from '../../internal/theme-generator/color';

/** Hue and chroma of a point on the wheel. */
export interface WheelPoint {
  hue: number;
  chroma: number;
}

export const normalizeHue = (hue: number) => ((hue % 360) + 360) % 360;

/** OKLCH lightness, chroma and hue of a hex colour; grey colours get hue 0. */
export function wheelColor(value: string) {
  const { l, c, h } = oklchOf(value);
  return { lightness: l, chroma: c, hue: normalizeHue(h ?? 0) };
}

/** Position of a colour as fractions of the wheel box; hue 0° is at the top and grows clockwise. */
export function pointPosition({ hue, chroma }: WheelPoint, maxChroma: number) {
  const distance = Math.min(chroma / maxChroma, 1) / 2;
  const angle = (hue * Math.PI) / 180;
  return {
    x: 0.5 + distance * Math.sin(angle),
    y: 0.5 - distance * Math.cos(angle),
  };
}

/** Hue and chroma under a point given as fractions of the wheel box; past the rim, chroma is `maxChroma`. */
export function pointAt(x: number, y: number, maxChroma: number): WheelPoint {
  const dx = x - 0.5;
  const dy = y - 0.5;
  const distance = Math.min(Math.hypot(dx, dy) * 2, 1);
  const hue = normalizeHue((Math.atan2(dx, -dy) * 180) / Math.PI);
  return { hue, chroma: distance * maxChroma };
}

/** Lowercase hex at a point, keeping the lightness; out-of-sRGB chroma is lowered to the gamut edge. */
export const hexAt = (lightness: number, { hue, chroma }: WheelPoint) =>
  hexOf(lightness, chroma, hue);

export interface WheelStep {
  hue?: number;
  chroma?: number;
}

/**
 * The hex after a keyboard step. Hex rounding can swallow a small step near the centre,
 * so the step grows until the colour changes or reaches the end of its range.
 */
export function steppedHex(value: string, step: WheelStep, maxChroma: number) {
  const start = wheelColor(value);
  // A colour past the rim keeps its chroma when only the hue turns.
  const ceiling = Math.max(maxChroma, start.chroma);
  for (let scale = 1; scale <= 16; scale *= 2) {
    const chroma = Math.min(Math.max(start.chroma + (step.chroma ?? 0) * scale, 0), ceiling);
    const next = hexAt(start.lightness, {
      hue: start.hue + (step.hue ?? 0) * scale,
      chroma,
    });
    if (next !== value.toLowerCase()) {
      return next;
    }
  }
  return value.toLowerCase();
}

/** A point on the wheel as fractions of the wheel box. */
export interface WheelSpot {
  x: number;
  y: number;
}

interface Spreadable {
  id: string;
  kind: 'main' | 'linked' | 'free';
  spot: WheelSpot;
}

const mainFirst = <Item extends Spreadable>(items: readonly Item[]) => [
  ...items.filter((item) => item.kind === 'main'),
  ...items.filter((item) => item.kind !== 'main'),
];

/**
 * Display spots for handles. Handles closer than `gap` (a fraction of the wheel box) to an
 * anchor are placed on a ring of radius `gap` around it, starting along the hue direction, so
 * none hides another. The main handle, or the first in a group, keeps its true spot.
 */
export function spreadHandles(items: readonly Spreadable[], gap: number) {
  const spots = new Map<string, WheelSpot>();
  for (const anchor of mainFirst(items)) {
    if (spots.has(anchor.id)) {
      continue;
    }
    spots.set(anchor.id, anchor.spot);
    const crowd = items.filter(
      (item) =>
        !spots.has(item.id) &&
        Math.hypot(item.spot.x - anchor.spot.x, item.spot.y - anchor.spot.y) < gap,
    );
    const radial = Math.atan2(anchor.spot.y - 0.5, anchor.spot.x - 0.5);
    crowd.forEach((item, index) => {
      const angle = radial + Math.PI / 2 + (index * 2 * Math.PI) / (crowd.length + 1);
      spots.set(item.id, {
        x: anchor.spot.x + gap * Math.cos(angle),
        y: anchor.spot.y + gap * Math.sin(angle),
      });
    });
  }
  return spots;
}
