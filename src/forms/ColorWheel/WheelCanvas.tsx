import { useEffect, useRef } from 'react';
import { converter } from 'culori';
import { inSrgb } from '../../internal/theme-generator/color';
import { pointAt } from './wheelGeometry';

const toRgb = converter('rgb');
const OUT_OF_GAMUT_ALPHA = 150;
const HUE_STEPS = 360;
const MAX_PIXEL_RATIO = 2;

/** Backing pixels per CSS pixel, so the wheel stays sharp on HiDPI screens without a 4× repaint on 3× phones. */
const pixelRatio = () => Math.min(Math.max(globalThis.devicePixelRatio || 1, 1), MAX_PIXEL_RATIO);

/** Largest in-sRGB chroma for each whole hue at one lightness. */
function gamutEdge(lightness: number, maxChroma: number) {
  return Array.from({ length: HUE_STEPS }, (_, hue) => {
    let low = 0;
    let high = maxChroma;
    if (inSrgb(lightness, high, hue)) {
      return high;
    }
    for (let iteration = 0; iteration < 16; iteration += 1) {
      const mid = (low + high) / 2;
      if (inSrgb(lightness, mid, hue)) {
        low = mid;
      } else {
        high = mid;
      }
    }
    return low;
  });
}
const channel = (value: number) => Math.round(Math.min(Math.max(value, 0), 1) * 255);

/** Hex rounding moves a dragged handle's lightness by a hair; whole percents keep the slice from repainting on every move. */
const drawnLightness = (lightness: number) => Math.round(lightness * 100) / 100;

/** The hue × chroma slice at one lightness; past the sRGB edge each hue shows its nearest displayable colour, faded. */
export function WheelCanvas({
  lightness: exactLightness,
  maxChroma,
  pixels: cssPixels,
}: {
  lightness: number;
  maxChroma: number;
  pixels: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lightness = drawnLightness(exactLightness);
  const pixels = Math.round(cssPixels * pixelRatio());

  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context) {
      return;
    }
    const edge = gamutEdge(lightness, maxChroma);
    const image = context.createImageData(pixels, pixels);
    for (let row = 0; row < pixels; row += 1) {
      for (let column = 0; column < pixels; column += 1) {
        const x = (column + 0.5) / pixels;
        const y = (row + 0.5) / pixels;
        if (Math.hypot(x - 0.5, y - 0.5) > 0.5) {
          continue;
        }
        const { hue, chroma } = pointAt(x, y, maxChroma);
        const limit = edge[Math.round(hue) % HUE_STEPS];
        const inside = chroma <= limit;
        const rgb = toRgb({ mode: 'oklch', l: lightness, c: inside ? chroma : limit, h: hue });
        const offset = (row * pixels + column) * 4;
        image.data[offset] = channel(rgb.r);
        image.data[offset + 1] = channel(rgb.g);
        image.data[offset + 2] = channel(rgb.b);
        image.data[offset + 3] = inside ? 255 : OUT_OF_GAMUT_ALPHA;
      }
    }
    context.putImageData(image, 0, 0);
  }, [lightness, maxChroma, pixels]);

  return (
    <canvas
      aria-hidden="true"
      className="absolute inset-0 size-full rounded-full"
      height={pixels}
      ref={ref}
      width={pixels}
    />
  );
}
