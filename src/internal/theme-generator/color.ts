import { converter, formatHex, parse, wcagContrast, type Color, type Oklch } from 'culori';

const toOklch = converter('oklch');
const toRgb = converter('rgb');

export type { Oklch };

export function oklchOf(color: string): Oklch {
  const parsed = toOklch(parse(color));
  if (!parsed) {
    throw new Error(`Not a colour: ${color}`);
  }
  return parsed;
}

const GAMUT_EPSILON = 1e-6;

export function inSrgb(l: number, c: number, h: number | undefined) {
  const { r, g, b } = toRgb({ mode: 'oklch', l, c, h });
  return [r, g, b].every((value) => value >= -GAMUT_EPSILON && value <= 1 + GAMUT_EPSILON);
}

/** Hex of an OKLCH colour, brought into sRGB by lowering chroma at constant lightness and hue. */
export function hexOf(l: number, c: number, h: number | undefined) {
  let low = 0;
  let high = c;
  if (!inSrgb(l, c, h)) {
    for (let i = 0; i < 24; i += 1) {
      const mid = (low + high) / 2;
      if (inSrgb(l, mid, h)) {
        low = mid;
      } else {
        high = mid;
      }
    }
    high = low;
  }
  return formatHex({ mode: 'oklch', l, c: high, h });
}

/** WCAG 2 contrast ratio of two opaque colours. */
export function contrastRatio(a: string | Color, b: string | Color) {
  return wcagContrast(a, b);
}

/** `color-mix(in srgb, top share%, transparent)` painted over an opaque `bottom`. */
export function mixOver(top: string, share: number, bottom: string): Color {
  const a = toRgb(parse(top));
  const b = toRgb(parse(bottom));
  if (!a || !b) {
    throw new Error(`Not a colour: ${top} or ${bottom}`);
  }
  return {
    mode: 'rgb',
    r: a.r * share + b.r * (1 - share),
    g: a.g * share + b.g * (1 - share),
    b: a.b * share + b.b * (1 - share),
  };
}

function channel(value: number) {
  return Math.round(Math.min(1, Math.max(0, value)) * 255);
}

/** `rgb(r g b / alpha)` with 0–255 channels, the notation the built-in palettes use for shadows. */
export function rgbAlpha(color: string, alpha: number) {
  const rgb = toRgb(parse(color));
  if (!rgb) {
    throw new Error(`Not a colour: ${color}`);
  }
  return `rgb(${channel(rgb.r)} ${channel(rgb.g)} ${channel(rgb.b)} / ${alpha})`;
}

/**
 * `color-mix(in oklab, top share, bottom)` for opaque colours. The channels stay unrounded, as the
 * browser paints them; a hex copy could pass a contrast check that the painted colour misses.
 */
export function mixOklab(top: string, share: number, bottom: string): Color {
  const lab = converter('oklab');
  const a = lab(parse(top));
  const b = lab(parse(bottom));
  if (!a || !b) {
    throw new Error(`Not a colour: ${top} or ${bottom}`);
  }
  return {
    mode: 'oklab',
    l: a.l * share + b.l * (1 - share),
    a: a.a * share + b.a * (1 - share),
    b: a.b * share + b.b * (1 - share),
  };
}

/** OKLab distance between two colours. */
export function deltaOklab(a: string, b: string) {
  const lab = converter('oklab');
  const x = lab(parse(a));
  const y = lab(parse(b));
  if (!x || !y) {
    throw new Error(`Not a colour: ${a} or ${b}`);
  }
  return Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b);
}
