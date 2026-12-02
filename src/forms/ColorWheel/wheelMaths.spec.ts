import { edgeAt, gamutEdge, gamutMax } from './gamutEdge';
import { fitRim } from './rimChroma';
import { pressedHandle, type PlacedHandle } from './useWheelDrag';
import { paintSlice } from './WheelCanvas';
import { pointAt, spreadHandles, wheelColor } from './wheelGeometry';

const PRIMARY = '#2f6b7a';

function placed(id: string, kind: PlacedHandle['kind'], x: number, y: number): PlacedHandle {
  return { id, kind, value: PRIMARY, color: { ...wheelColor(PRIMARY) }, spot: { x, y } };
}

describe('gamut edge', () => {
  it('finds the sRGB chroma limit per hue and reuses it for the same lightness', () => {
    const edge = gamutEdge(0.49);
    expect(edgeAt(edge, 217)).toBeGreaterThan(0.08);
    expect(edgeAt(edge, 217)).toBeLessThan(0.1);
    expect(gamutMax(edge)).toBeGreaterThan(edgeAt(edge, 217));
    expect(gamutEdge(0.49)).toBe(edge);
  });

  it('leaves out-of-gamut points transparent and paints the rest opaque', () => {
    const size = 40;
    const pixels = paintSlice(size, 0.49, 0.2);
    const edge = gamutEdge(0.49);
    const inside: number[] = [];
    const outside: number[] = [];
    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        const x = (column + 0.5) / size;
        const y = (row + 0.5) / size;
        if (Math.hypot(x - 0.5, y - 0.5) <= 0.5) {
          const { hue, chroma } = pointAt(x, y, 0.2);
          const alpha = pixels[(row * size + column) * 4 + 3] ?? -1;
          if (chroma > edgeAt(edge, hue)) {
            outside.push(alpha);
          } else {
            inside.push(alpha);
          }
        }
      }
    }
    expect(outside.length).toBeGreaterThan(0);
    expect(new Set(outside)).toEqual(new Set([0]));
    expect(new Set(inside)).toEqual(new Set([255]));
  });
});

describe('rim fitting', () => {
  it('fits 1.5x the highest chroma, with a floor and the gamut as a cap', () => {
    expect(fitRim([0.07, 0.05], 0.3)).toBe(0.11);
    expect(fitRim([0.02], 0.3)).toBe(0.08);
    expect(fitRim([0.3], 0.2)).toBe(0.2);
  });
});

describe('picking a handle on press', () => {
  it('grabs the main handle when the press lands between it and a linked one', () => {
    // 200 px wheel: handles 30 px apart, press 15 px from main.
    const handles = [placed('primary', 'main', 0.5, 0.3), placed('accent', 'linked', 0.65, 0.3)];
    const press = { x: 0.575, y: 0.3, width: 200 };
    expect(pressedHandle(handles, press)).toEqual({ handle: handles[0], hit: true });
  });

  it('grabs a drawn handle under the press even inside the main target', () => {
    const handles = [placed('primary', 'main', 0.5, 0.3), placed('accent', 'linked', 0.62, 0.3)];
    expect(pressedHandle(handles, { x: 0.62, y: 0.3, width: 200 })).toEqual({
      handle: handles[1],
      hit: true,
    });
  });

  it('moves the main handle to a press away from every handle', () => {
    const handles = [placed('primary', 'main', 0.5, 0.5), placed('accent', 'linked', 0.9, 0.5)];
    expect(pressedHandle(handles, { x: 0.85, y: 0.9, width: 200 })).toEqual({
      handle: handles[0],
      hit: false,
    });
  });

  it('moves the nearest handle when none is main', () => {
    const handles = [placed('one', 'free', 0.5, 0.5), placed('two', 'free', 0.9, 0.5)];
    expect(pressedHandle(handles, { x: 0.85, y: 0.9, width: 200 }).handle).toBe(handles[1]);
  });
});

describe('spreading stacked handles', () => {
  it('spreads handles that share a point and keeps the main one in place', () => {
    const spots = spreadHandles(
      [
        { id: 'accent', kind: 'linked', spot: { x: 0.6, y: 0.4 } },
        { id: 'primary', kind: 'main', spot: { x: 0.6, y: 0.4 } },
      ],
      0.1,
    );
    expect(spots.get('primary')).toEqual({ x: 0.6, y: 0.4 });
    const accent = spots.get('accent');
    expect(Math.hypot((accent?.x ?? 0) - 0.6, (accent?.y ?? 0) - 0.4)).toBeCloseTo(0.1);
  });
});
