import { useState } from 'react';
import type { ColorWheelHandle, ColorWheelHandleKind, ColorWheelSize } from './ColorWheel';
import { gamutEdge, gamutMax } from './gamutEdge';
import { fitRim, type RimChroma } from './rimChroma';
import type { PlacedHandle } from './useWheelDrag';
import { useWheelWidth } from './useWheelWidth';
import { drawnLightness } from './WheelCanvas';
import { pointPosition, spreadHandles, wheelColor } from './wheelGeometry';

export type Placed = PlacedHandle & {
  label: string;
  kind: ColorWheelHandleKind;
  /** Highest chroma the arrow keys may reach for this handle. */
  ceiling: number;
};

type WheelColor = ReturnType<typeof wheelColor>;

/** Drawn handle width in CSS pixels; handles closer than this are spread apart. */
const HANDLE_PIXELS = 24;
/** Wheel width before a fluid wheel is measured, and when it cannot be. */
const FALLBACK_PIXELS = 288;
const FALLBACK_LIGHTNESS = 0.65;
const SIZE_PIXELS: Record<Exclude<ColorWheelSize, 'fluid'>, number> = {
  sm: 160,
  md: 224,
  lg: 288,
};

/** Highest in-sRGB chroma at a lightness, on the same whole-percent grid the canvas uses. */
const gamutAt = (lightness: number) => gamutMax(gamutEdge(drawnLightness(lightness)));

/**
 * The rim chroma: fixed, or fitted to the handles and held from `hold` until `release`. A fitted
 * rim may reach the gamut of any handle's own lightness, so a vivid handle lighter or darker than
 * the drawn slice stays inside the rim.
 */
function useRim(maxChroma: RimChroma, colors: readonly WheelColor[], lightness: number) {
  const [held, setHeld] = useState<number>();
  if (maxChroma !== 'auto') {
    return { rim: maxChroma, hold: () => undefined, release: () => undefined };
  }
  const gamut = Math.max(gamutAt(lightness), ...colors.map((color) => gamutAt(color.lightness)));
  const rim =
    held ??
    fitRim(
      colors.map((color) => color.chroma),
      gamut,
    );
  return { rim, hold: () => setHeld(rim), release: () => setHeld(undefined) };
}

/** How far the keyboard may raise a handle's chroma: its own gamut with a fitted rim, else the rim. */
function chromaCeiling(maxChroma: RimChroma, rim: number, lightness: number) {
  if (maxChroma !== 'auto') {
    return rim;
  }
  return Math.max(gamutAt(lightness), rim);
}

function useWheelPixels(size: ColorWheelSize, wheel: HTMLDivElement | null) {
  const measured = useWheelWidth(size === 'fluid' ? wheel : null);
  if (size === 'fluid') {
    return measured ?? FALLBACK_PIXELS;
  }
  return SIZE_PIXELS[size];
}

/**
 * Where everything on the wheel goes: the drawn lightness, the canvas size, the rim and each
 * handle's colour and display spot.
 */
export function useWheelLayout({
  handles,
  lightness,
  maxChroma,
  size,
  wheel,
}: {
  handles: ColorWheelHandle[];
  lightness: number | undefined;
  maxChroma: RimChroma;
  size: ColorWheelSize;
  wheel: HTMLDivElement | null;
}) {
  const pixels = useWheelPixels(size, wheel);
  const colored = handles.map((handle) => ({
    ...handle,
    kind: handle.kind ?? 'free',
    color: wheelColor(handle.value),
  }));
  const lead = colored.find((handle) => handle.kind === 'main') ?? colored[0];
  const drawn = drawnLightness(lightness ?? lead?.color.lightness ?? FALLBACK_LIGHTNESS);
  const rim = useRim(
    maxChroma,
    colored.map((handle) => handle.color),
    drawn,
  );
  const withSpots = colored.map((handle) => ({
    ...handle,
    spot: pointPosition(handle.color, rim.rim),
  }));
  const spots = spreadHandles(withSpots, HANDLE_PIXELS / pixels);
  const placed: Placed[] = withSpots.map((handle) => ({
    ...handle,
    spot: spots.get(handle.id) ?? handle.spot,
    ceiling: chromaCeiling(maxChroma, rim.rim, handle.color.lightness),
  }));
  return { ...rim, placed, drawn, pixels };
}
