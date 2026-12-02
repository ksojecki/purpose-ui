import { useEffect, useRef } from 'react';
import { converter } from 'culori';
import { edgeAt, gamutEdge, HUE_STEPS } from './gamutEdge';
import { pointAt, pointPosition } from './wheelGeometry';

const toRgb = converter('rgb');
const MAX_PIXEL_RATIO = 2;

/** Backing pixels per CSS pixel, so the wheel stays sharp on HiDPI screens without a 4× repaint on 3× phones. */
const pixelRatio = () => Math.min(Math.max(globalThis.devicePixelRatio || 1, 1), MAX_PIXEL_RATIO);

const channel = (value: number) => Math.round(Math.min(Math.max(value, 0), 1) * 255);

/** Hex rounding moves a dragged handle's lightness by a hair; whole percents keep the slice from repainting on every move. */
export const drawnLightness = (lightness: number) => Math.round(lightness * 100) / 100;

/** RGBA pixels of the slice, `size` × `size`; points outside the wheel or the sRGB edge stay transparent. */
export function paintSlice(size: number, lightness: number, maxChroma: number) {
  const data = new Uint8ClampedArray(size * size * 4);
  const edge = gamutEdge(lightness);
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const x = (column + 0.5) / size;
      const y = (row + 0.5) / size;
      if (Math.hypot(x - 0.5, y - 0.5) > 0.5) {
        continue;
      }
      const { hue, chroma } = pointAt(x, y, maxChroma);
      if (chroma > edgeAt(edge, hue)) {
        continue;
      }
      const rgb = toRgb({ mode: 'oklch', l: lightness, c: chroma, h: hue });
      const offset = (row * size + column) * 4;
      data[offset] = channel(rgb.r);
      data[offset + 1] = channel(rgb.g);
      data[offset + 2] = channel(rgb.b);
      data[offset + 3] = 255;
    }
  }
  return data;
}

/**
 * The hue × chroma slice at one lightness. Points past the sRGB edge stay transparent, so the
 * wheel's surface shows through; `GamutOutline` marks the edge.
 */
export function WheelCanvas({
  lightness,
  maxChroma,
  pixels: cssPixels,
}: {
  lightness: number;
  maxChroma: number;
  pixels: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pixels = Math.round(cssPixels * pixelRatio());

  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context || pixels <= 0) {
      return;
    }
    const image = context.createImageData(pixels, pixels);
    image.data.set(paintSlice(pixels, lightness, maxChroma));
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

/** SVG path of the sRGB edge in wheel-box fractions; hues where the edge passes the rim follow the rim. */
export function gamutPath(lightness: number, maxChroma: number) {
  const edge = gamutEdge(lightness);
  const points = Array.from({ length: HUE_STEPS }, (_, hue) => {
    const { x, y } = pointPosition({ hue, chroma: edgeAt(edge, hue) }, maxChroma);
    return `${x.toFixed(4)} ${y.toFixed(4)}`;
  });
  return `M${points.join('L')}Z`;
}

/** Outline of the sRGB gamut at one lightness, in the theme's content colour. */
export function GamutOutline({ lightness, maxChroma }: { lightness: number; maxChroma: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      data-gamut-outline=""
      viewBox="0 0 1 1"
    >
      <path
        className="fill-none stroke-base-content"
        d={gamutPath(lightness, maxChroma)}
        strokeLinejoin="round"
        strokeOpacity={0.45}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
