import { useEffect, useRef } from 'react';
import { converter } from 'culori';
import { inSrgb } from '../../internal/theme-generator/color';
import { pointAt } from './wheelGeometry';

const toRgb = converter('rgb');
const OUT_OF_GAMUT_ALPHA = 64;
const channel = (value: number) => Math.round(Math.min(Math.max(value, 0), 1) * 255);

/** The hue × chroma slice at one lightness; colours outside sRGB are drawn faint. */
export function WheelCanvas({
  lightness,
  maxChroma,
  pixels,
}: {
  lightness: number;
  maxChroma: number;
  pixels: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context) {
      return;
    }
    const image = context.createImageData(pixels, pixels);
    for (let row = 0; row < pixels; row += 1) {
      for (let column = 0; column < pixels; column += 1) {
        const x = (column + 0.5) / pixels;
        const y = (row + 0.5) / pixels;
        if (Math.hypot(x - 0.5, y - 0.5) > 0.5) {
          continue;
        }
        const { hue, chroma } = pointAt(x, y, maxChroma);
        const rgb = toRgb({ mode: 'oklch', l: lightness, c: chroma, h: hue });
        const offset = (row * pixels + column) * 4;
        image.data[offset] = channel(rgb.r);
        image.data[offset + 1] = channel(rgb.g);
        image.data[offset + 2] = channel(rgb.b);
        image.data[offset + 3] = inSrgb(lightness, chroma, hue) ? 255 : OUT_OF_GAMUT_ALPHA;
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
