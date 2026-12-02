import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ColorWheel, type ColorWheelHandle } from './ColorWheel';
import { hexAt, wheelColor } from './wheelGeometry';

const PRIMARY = '#2f6b7a';

function placeWheel() {
  const wheel = document.querySelector<HTMLElement>('[data-color-wheel]');
  if (!wheel) {
    throw new Error('No wheel');
  }
  wheel.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
    }) as DOMRect;
  return wheel;
}

function Controlled({
  initial,
  onChange,
}: {
  initial: ColorWheelHandle[];
  onChange: (id: string, value: string) => void;
}) {
  const [handles, setHandles] = useState(initial);
  return (
    <ColorWheel
      handles={handles}
      label="Theme colours"
      onChange={(id, value) => {
        setHandles(handles.map((handle) => (handle.id === id ? { ...handle, value } : handle)));
        onChange(id, value);
      }}
    />
  );
}

function handleSpot(name: string) {
  const handle = screen.getByRole('slider', { name });
  return {
    x: Number.parseFloat(handle.style.left) / 100,
    y: Number.parseFloat(handle.style.top) / 100,
  };
}

function rimOf() {
  return Number(document.querySelector('[data-color-wheel]')?.getAttribute('data-rim'));
}

describe('fitted rim', () => {
  it('spreads muted colours out to about two thirds of the radius', () => {
    render(
      <ColorWheel
        handles={[
          { id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' },
          { id: 'accent', label: 'Accent', value: hexAt(0.49, { hue: 300, chroma: 0.07 }) },
        ]}
        label="Theme colours"
        onChange={() => undefined}
      />,
    );
    const spot = handleSpot('Primary');
    const distance = Math.hypot(spot.x - 0.5, spot.y - 0.5) * 2;
    expect(distance).toBeGreaterThan(0.55);
    expect(distance).toBeLessThan(0.7);
  });

  it('keeps a fixed rim when given a number', () => {
    render(
      <ColorWheel
        handles={[{ id: 'accent', label: 'Accent', value: hexAt(0.6, { hue: 30, chroma: 0.1 }) }]}
        label="Theme colours"
        maxChroma={0.2}
        onChange={() => undefined}
      />,
    );
    const spot = handleSpot('Accent');
    expect(Math.hypot(spot.x - 0.5, spot.y - 0.5) * 2).toBeCloseTo(0.5, 1);
  });

  it('holds the rim during a drag and refits on release', () => {
    render(
      <Controlled
        initial={[{ id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' }]}
        onChange={() => undefined}
      />,
    );
    const wheel = placeWheel();
    const before = rimOf();
    const start = handleSpot('Primary');
    fireEvent.pointerDown(wheel, {
      button: 0,
      clientX: start.x * 200,
      clientY: start.y * 200,
      pointerId: 1,
    });
    fireEvent.pointerMove(wheel, { clientX: 100, clientY: 0, pointerId: 1 });
    expect(rimOf()).toBe(before);
    fireEvent.pointerUp(wheel, { pointerId: 1 });
    expect(rimOf()).toBeGreaterThan(before);
  });
});

describe('handles lighter than the drawn slice', () => {
  const darkPrimary = hexAt(0.1, { hue: 217, chroma: 0.03 });
  const vividAccent = '#a9396e';
  const mixed: ColorWheelHandle[] = [
    { id: 'primary', label: 'Primary', value: darkPrimary, kind: 'main' },
    { id: 'accent', label: 'Accent', value: vividAccent },
  ];

  it('fits the rim around a vivid handle and keeps its chroma on a sideways drag', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(<Controlled initial={mixed} onChange={onChange} />);
    expect(rimOf()).toBeGreaterThan(wheelColor(vividAccent).chroma);
    const wheel = placeWheel();
    const spot = handleSpot('Accent');
    // A small turn around the centre at the same distance.
    const angle = Math.atan2(spot.y - 0.5, spot.x - 0.5) + 0.05;
    const radius = Math.hypot(spot.x - 0.5, spot.y - 0.5);
    fireEvent.pointerDown(wheel, {
      button: 0,
      clientX: spot.x * 200,
      clientY: spot.y * 200,
      pointerId: 3,
    });
    fireEvent.pointerMove(wheel, {
      clientX: (0.5 + radius * Math.cos(angle)) * 200,
      clientY: (0.5 + radius * Math.sin(angle)) * 200,
      pointerId: 3,
    });
    const moved = wheelColor(onChange.mock.lastCall?.[1] as string);
    expect(moved.chroma).toBeGreaterThan(wheelColor(vividAccent).chroma - 0.02);
  });

  it('lets Arrow Up raise the chroma of a handle lighter than the slice', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(<Controlled initial={mixed} onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Accent' }), {
      key: 'ArrowUp',
      shiftKey: true,
    });
    expect(wheelColor(onChange.mock.lastCall?.[1] as string).chroma).toBeGreaterThan(
      wheelColor(vividAccent).chroma,
    );
  });
});

describe('pressing between handles', () => {
  it('moves the main handle and not the linked one under a finger between them', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <ColorWheel
        handles={[
          { id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' },
          {
            id: 'accent',
            label: 'Accent',
            value: hexAt(0.49, { hue: 250, chroma: 0.07 }),
            kind: 'linked',
          },
        ]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    const wheel = placeWheel();
    const main = handleSpot('Primary');
    const linked = handleSpot('Accent');
    const toward = { x: (linked.x - main.x) * 0.4, y: (linked.y - main.y) * 0.4 };
    const press = { x: (main.x + toward.x) * 200, y: (main.y + toward.y) * 200 };
    fireEvent.pointerDown(wheel, { button: 0, clientX: press.x, clientY: press.y, pointerId: 1 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.pointerMove(wheel, { clientX: press.x + 10, clientY: press.y, pointerId: 1 });
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls.every(([id]) => id === 'primary')).toBe(true);
  });
});

describe('handles on the rim', () => {
  it('gives each handle a 44 px press area that reaches past the rim', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    const { container } = render(
      <Controlled
        initial={[{ id: 'brand', label: 'Brand', value: '#0000ff', kind: 'main' }]}
        onChange={onChange}
      />,
    );
    const wheel = placeWheel();
    const target = container.querySelector<HTMLElement>('[data-handle-target="brand"]');
    expect(target).toHaveClass('size-11', 'rounded-full');
    expect(wheel).toContainElement(target);
    const spot = handleSpot('Brand');
    expect(target?.style.left).toBe(`${spot.x * 100}%`);
    // A press outside the disc, on the handle's area, starts a drag of that handle.
    const outside = { x: spot.x * 200 - 12, y: spot.y * 200 };
    expect(Math.hypot(outside.x - 100, outside.y - 100)).toBeGreaterThan(100);
    fireEvent.pointerDown(target as HTMLElement, {
      button: 0,
      clientX: outside.x,
      clientY: outside.y,
      pointerId: 4,
    });
    fireEvent.pointerMove(wheel, {
      clientX: outside.x + 30,
      clientY: outside.y - 30,
      pointerId: 4,
    });
    expect(onChange).toHaveBeenLastCalledWith('brand', expect.stringMatching(/^#[0-9a-f]{6}$/));
  });
});

describe('stacked handles', () => {
  it('keeps both handles of the same hue and chroma visible, focusable and draggable', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    const darker = hexAt(0.37, {
      hue: wheelColor(PRIMARY).hue,
      chroma: wheelColor(PRIMARY).chroma,
    });
    render(
      <ColorWheel
        handles={[
          { id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' },
          { id: 'accent', label: 'Accent', value: darker, kind: 'linked' },
        ]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    const primary = handleSpot('Primary');
    const accent = handleSpot('Accent');
    expect(Math.hypot(primary.x - accent.x, primary.y - accent.y) * 200).toBeGreaterThan(20);
    const wheel = placeWheel();
    const accentHandle = screen.getByRole('slider', { name: 'Accent' });
    accentHandle.focus();
    expect(accentHandle).toHaveFocus();
    fireEvent.keyDown(accentHandle, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('accent', expect.any(String));
    expect(accentHandle.getAttribute('aria-valuetext')).toContain(
      `hue ${Math.round(wheelColor(darker).hue)}°`,
    );
    onChange.mockClear();
    fireEvent.pointerDown(wheel, {
      button: 0,
      clientX: accent.x * 200,
      clientY: accent.y * 200,
      pointerId: 2,
    });
    fireEvent.pointerMove(wheel, {
      clientX: accent.x * 200 + 15,
      clientY: accent.y * 200,
      pointerId: 2,
    });
    expect(onChange.mock.calls.at(-1)?.[0]).toBe('accent');
  });
});

describe('fluid size', () => {
  let resize: ((width: number) => void) | undefined;

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly callback: ResizeObserverCallback) {}
        observe() {
          resize = (width) =>
            this.callback(
              [{ contentRect: { width } } as ResizeObserverEntry],
              this as unknown as ResizeObserver,
            );
        }
        disconnect() {
          resize = undefined;
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('draws the canvas at the measured width and redraws on resize', () => {
    const { container } = render(
      <ColorWheel
        handles={[{ id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' }]}
        label="Theme colours"
        onChange={() => undefined}
        size="fluid"
      />,
    );
    expect(container.querySelector('[data-color-wheel]')).toHaveClass('w-full', 'max-w-88');
    act(() => resize?.(343));
    expect(container.querySelector('canvas')).toHaveAttribute('width', '343');
    act(() => resize?.(240));
    expect(container.querySelector('canvas')).toHaveAttribute('width', '240');
  });
});
