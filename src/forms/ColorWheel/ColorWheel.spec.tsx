import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { oklchOf } from '../../internal/theme-generator/color';
import { ColorWheel, type ColorWheelHandle } from './ColorWheel';
import { hexAt, pointAt, pointPosition } from './wheelGeometry';

const PRIMARY = '#2f6b7a';

function hueOf(value: string) {
  return oklchOf(value).h ?? 0;
}

function hueDistance(a: number, b: number) {
  return ((a - b + 540) % 360) - 180;
}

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

describe('wheel geometry', () => {
  it('puts hue 0 at the top and turns clockwise', () => {
    expect(pointPosition({ hue: 0, chroma: 0.2 }, 0.2)).toEqual({
      x: 0.5,
      y: 0,
    });
    const right = pointPosition({ hue: 90, chroma: 0.2 }, 0.2);
    expect(right.x).toBeCloseTo(1);
    expect(right.y).toBeCloseTo(0.5);
    expect(pointAt(1, 0.5, 0.2).hue).toBeCloseTo(90);
    expect(pointAt(0.75, 0.5, 0.2).chroma).toBeCloseTo(0.1);
  });

  it('keeps lightness and lowers out-of-gamut chroma', () => {
    const hex = hexAt(0.5, { hue: 150, chroma: 0.4 });
    const color = oklchOf(hex);
    expect(color.l).toBeCloseTo(0.5, 2);
    expect(color.c).toBeLessThan(0.2);
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('ColorWheel', () => {
  it('labels the wheel and each handle as a slider with hue and chroma', () => {
    render(
      <ColorWheel
        handles={[{ id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' }]}
        hint="Drag a handle."
        label="Theme colours"
        onChange={() => undefined}
      />,
    );
    expect(screen.getByRole('group', { name: 'Theme colours' })).toHaveAccessibleDescription(
      'Drag a handle.',
    );
    const handle = screen.getByRole('slider', { name: 'Primary' });
    expect(handle).toHaveAttribute(
      'aria-valuetext',
      expect.stringMatching(/^hue \d+°, chroma 0\.\d\d$/),
    );
  });

  it('drags a handle a quarter turn at the same lightness', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <ColorWheel
        handles={[{ id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' }]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    const wheel = placeWheel();
    const start = oklchOf(PRIMARY);
    const turned = pointPosition({ hue: (start.h ?? 0) + 90, chroma: start.c }, 0.2);
    const handle = screen.getByRole('slider', { name: 'Primary' });
    fireEvent.pointerDown(handle, {
      button: 0,
      clientX: 100,
      clientY: 100,
      pointerId: 1,
    });
    fireEvent.pointerMove(wheel, {
      clientX: turned.x * 200,
      clientY: turned.y * 200,
      pointerId: 1,
    });
    const [id, value] = onChange.mock.calls.at(-1) as [string, string];
    expect(id).toBe('primary');
    expect(hueDistance(hueOf(value), (start.h ?? 0) + 90)).toBeCloseTo(0, -0.5);
    expect(oklchOf(value).l).toBeCloseTo(start.l, 2);
  });

  it('moves the nearest handle when the wheel background is pressed', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <ColorWheel
        handles={[
          { id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' },
          { id: 'accent', label: 'Accent', value: '#a9396e', kind: 'linked' },
        ]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    const wheel = placeWheel();
    const accent = pointPosition({ hue: hueOf('#a9396e') + 5, chroma: oklchOf('#a9396e').c }, 0.2);
    fireEvent.pointerDown(wheel, {
      button: 0,
      clientX: accent.x * 200,
      clientY: accent.y * 200,
    });
    expect(onChange).toHaveBeenCalledWith('accent', expect.stringMatching(/^#[0-9a-f]{6}$/));
  });

  it('moves to a new controlled value without calling onChange', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    const { rerender } = render(
      <ColorWheel
        handles={[{ id: 'primary', label: 'Primary', value: PRIMARY }]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    const before = screen.getByRole('slider').getAttribute('value');
    rerender(
      <ColorWheel
        handles={[{ id: 'primary', label: 'Primary', value: '#a9396e' }]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('slider').getAttribute('value')).not.toBe(before);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('turns the hue with Left and Right, ten times with Shift', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <Controlled
        initial={[{ id: 'accent', label: 'Accent', value: '#a9396e', kind: 'linked' }]}
        onChange={onChange}
      />,
    );
    const handle = screen.getByRole('slider', { name: 'Accent' });
    const start = hueOf('#a9396e');
    fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('accent', expect.any(String));
    const shifted = hueOf(onChange.mock.lastCall?.[1] as string);
    expect(hueDistance(shifted, start)).toBeGreaterThan(8);
    expect(hueDistance(shifted, start)).toBeLessThan(12);
    expect(handle).toHaveValue(String(Math.round(shifted)));
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(hueDistance(hueOf(onChange.mock.lastCall?.[1] as string), shifted)).toBeLessThan(0);
  });

  it('changes chroma with Up and Down', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <Controlled
        initial={[{ id: 'primary', label: 'Primary', value: PRIMARY }]}
        onChange={onChange}
      />,
    );
    const handle = screen.getByRole('slider', { name: 'Primary' });
    const start = oklchOf(PRIMARY).c;
    fireEvent.keyDown(handle, { key: 'ArrowDown', shiftKey: true });
    const lower = oklchOf(onChange.mock.lastCall?.[1] as string).c;
    expect(lower).toBeCloseTo(start - 0.1, 1);
    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(oklchOf(onChange.mock.lastCall?.[1] as string).c).toBeGreaterThan(lower);
  });

  it('keeps the chroma of a colour past the rim when the hue turns', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <Controlled
        initial={[{ id: 'primary', label: 'Primary', value: '#ff0000' }]}
        onChange={onChange}
      />,
    );
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Primary' }), { key: 'ArrowRight' });
    expect(oklchOf(onChange.mock.lastCall?.[1] as string).c).toBeGreaterThan(0.2);
  });

  it('marks free handles with a dashed outline and draws a line to each linked handle', () => {
    const { container } = render(
      <ColorWheel
        handles={[
          { id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' },
          {
            id: 'secondary',
            label: 'Secondary',
            value: '#697100',
            kind: 'linked',
          },
          { id: 'accent', label: 'Accent', value: '#a9396e', kind: 'linked' },
          { id: 'extra', label: 'Extra', value: '#0073b3' },
        ]}
        label="Theme colours"
        onChange={() => undefined}
      />,
    );
    expect(container.querySelectorAll('line')).toHaveLength(2);
    expect(screen.getByRole('slider', { name: 'Extra' })).toHaveClass('outline-dashed');
    expect(screen.getByRole('slider', { name: 'Accent' })).not.toHaveClass('outline-dashed');
  });

  it('ignores pointer and keys when disabled', () => {
    const onChange = vi.fn<(id: string, value: string) => void>();
    render(
      <ColorWheel
        disabled
        handles={[{ id: 'primary', label: 'Primary', value: PRIMARY, kind: 'main' }]}
        label="Theme colours"
        onChange={onChange}
      />,
    );
    const wheel = placeWheel();
    const handle = screen.getByRole('slider', { name: 'Primary' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.pointerDown(wheel, { button: 0, clientX: 10, clientY: 100 });
    expect(onChange).not.toHaveBeenCalled();
    expect(handle).toBeDisabled();
  });
});
