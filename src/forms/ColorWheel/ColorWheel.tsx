import { useRef, type KeyboardEvent } from 'react';
import { joinClassNames } from '../../internal/classNames';
import { Field } from '../Field';
import { useWheelDrag, type PlacedHandle } from './useWheelDrag';
import { WheelCanvas } from './WheelCanvas';
import { pointPosition, steppedHex, wheelColor, type WheelStep } from './wheelGeometry';

/** `main` leads a colour harmony, `linked` follows it and is joined to it by a line, `free` stands alone. */
export type ColorWheelHandleKind = 'main' | 'linked' | 'free';
export type ColorWheelSize = 'sm' | 'md' | 'lg';

export interface ColorWheelHandle {
  /** Passed to `onChange`; unique within the wheel. */
  id: string;
  /** Accessible name of the handle, such as "Accent". */
  label: string;
  /** `#rrggbb` colour; the handle sits at its hue and chroma. */
  value: string;
  /** @default 'free' */
  kind?: ColorWheelHandleKind;
}

export interface ColorWheelProps {
  /** Visible label of the wheel. */
  label: string;
  /** One draggable handle per colour. */
  handles: ColorWheelHandle[];
  /** Called with the handle's `id` and a lowercase `#rrggbb` colour at the handle's own lightness. */
  onChange: (id: string, value: string) => void;
  /** OKLCH lightness (0–1) of the drawn colours. Defaults to the main handle's, or the first handle's. */
  lightness?: number;
  /**
   * OKLCH chroma at the rim.
   *
   * @default 0.2
   */
  maxChroma?: number;
  /** @default 'md' */
  size?: ColorWheelSize;
  /**
   * No handle moves by pointer or keyboard.
   *
   * @default false
   */
  disabled?: boolean;
  hint?: string;
  className?: string;
}

// Literal class names so Tailwind's scanner picks them up.
const SIZE_CLASS_NAMES: Record<ColorWheelSize, string> = {
  sm: 'size-40',
  md: 'size-56',
  lg: 'size-72',
};
const SIZE_PIXELS: Record<ColorWheelSize, number> = { sm: 160, md: 224, lg: 288 };

const KEY_STEPS: Partial<Record<string, WheelStep>> = {
  ArrowRight: { hue: 1 },
  ArrowLeft: { hue: -1 },
  ArrowUp: { chroma: 0.01 },
  ArrowDown: { chroma: -0.01 },
};
const SHIFT_FACTOR = 10;

const HANDLE_CLASS_NAME = [
  'absolute size-5 -translate-x-1/2 -translate-y-1/2 cursor-[inherit] appearance-none rounded-full',
  'pointer-events-none border-2 border-base-100 shadow',
  '[&::-moz-range-thumb]:size-0 [&::-moz-range-thumb]:border-0 [&::-moz-range-track]:bg-transparent',
  '[&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-base-content',
].join(' ');

// Literal class names so Tailwind's scanner picks them up.
const KIND_CLASS_NAMES: Record<ColorWheelHandleKind, string> = {
  main: 'size-6',
  linked: '',
  free: 'outline-2 outline-dashed outline-base-content',
};

type Placed = PlacedHandle & { label: string; kind: ColorWheelHandleKind };

function WheelHandle({
  disabled,
  dragging,
  handle,
  maxChroma,
  onChange,
  setRef,
}: {
  disabled: boolean;
  dragging: boolean;
  handle: Placed;
  maxChroma: number;
  onChange: (id: string, value: string) => void;
  setRef: (node: HTMLInputElement | null) => void;
}) {
  const position = pointPosition(handle.color, maxChroma);
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = KEY_STEPS[event.key];
    if (disabled || !step) {
      return;
    }
    event.preventDefault();
    const factor = event.shiftKey ? SHIFT_FACTOR : 1;
    const scaled = { hue: (step.hue ?? 0) * factor, chroma: (step.chroma ?? 0) * factor };
    const next = steppedHex(handle.value, scaled, maxChroma);
    if (next !== handle.value.toLowerCase()) {
      onChange(handle.id, next);
    }
  };
  return (
    <input
      aria-label={handle.label}
      aria-valuetext={`hue ${Math.round(handle.color.hue)}°, chroma ${handle.color.chroma.toFixed(2)}`}
      className={joinClassNames(
        HANDLE_CLASS_NAME,
        KIND_CLASS_NAMES[handle.kind],
        dragging ? 'scale-110' : undefined,
      )}
      data-kind={handle.kind}
      disabled={disabled}
      max={360}
      min={0}
      // Keys are handled above; the native value only mirrors the hue for assistive technology.
      onChange={() => undefined}
      onKeyDown={handleKeyDown}
      ref={setRef}
      style={{
        backgroundColor: handle.value,
        left: `${position.x * 100}%`,
        top: `${position.y * 100}%`,
      }}
      title={handle.label}
      type="range"
      value={Math.round(handle.color.hue)}
    />
  );
}

function LinkLines({ handles, maxChroma }: { handles: Placed[]; maxChroma: number }) {
  const main = handles.find((handle) => handle.kind === 'main');
  if (!main) {
    return null;
  }
  const from = pointPosition(main.color, maxChroma);
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 1 1">
      {handles
        .filter((handle) => handle.kind === 'linked')
        .map((handle) => {
          const to = pointPosition(handle.color, maxChroma);
          return (
            <line
              className="stroke-base-content"
              key={handle.id}
              strokeOpacity={0.7}
              strokeWidth={0.008}
              x1={from.x}
              x2={to.x}
              y1={from.y}
              y2={to.y}
            />
          );
        })}
    </svg>
  );
}

/**
 * A hue circle for picking related colours. Hue is the angle (0° at the top, clockwise) and OKLCH
 * chroma the distance from the centre. Drag a handle, press anywhere to move the nearest one, or
 * focus a handle and use the arrows: Left/Right turn the hue, Up/Down change chroma, Shift for
 * bigger steps. Pair it with a `ColorInput` per colour as the text alternative.
 *
 * @example
 * ```tsx
 * <ColorWheel
 *   handles={[{ id: 'brand', label: 'Brand', value: brand, kind: 'main' }]}
 *   label="Brand colour"
 *   onChange={(_, value) => setBrand(value)}
 * />
 * ```
 */
export function ColorWheel({
  label,
  handles,
  onChange,
  lightness,
  maxChroma = 0.2,
  size = 'md',
  disabled = false,
  hint,
  className,
}: ColorWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const handleRefs = useRef(new Map<string, HTMLInputElement>());
  const placed: Placed[] = handles.map((handle) => ({
    ...handle,
    kind: handle.kind ?? 'free',
    color: wheelColor(handle.value),
  }));
  const lead = placed.find((handle) => handle.kind === 'main') ?? placed[0];
  const { dragging, pointerHandlers } = useWheelDrag({
    disabled,
    handles: placed,
    maxChroma,
    onChange,
    onFocusHandle: (id) => handleRefs.current.get(id)?.focus(),
    wheelRef,
  });

  return (
    <Field className={className} hint={hint} label={label}>
      <div
        className={joinClassNames(
          'relative touch-none select-none rounded-full bg-base-200',
          SIZE_CLASS_NAMES[size],
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-crosshair',
        )}
        data-color-wheel=""
        ref={wheelRef}
        {...pointerHandlers}
      >
        <WheelCanvas
          lightness={lightness ?? lead?.color.lightness ?? 0.65}
          maxChroma={maxChroma}
          pixels={SIZE_PIXELS[size]}
        />
        <LinkLines handles={placed} maxChroma={maxChroma} />
        {placed.map((handle) => (
          <WheelHandle
            disabled={disabled}
            dragging={dragging === handle.id}
            handle={handle}
            key={handle.id}
            maxChroma={maxChroma}
            onChange={onChange}
            setRef={(node) => {
              if (node) {
                handleRefs.current.set(handle.id, node);
              } else {
                handleRefs.current.delete(handle.id);
              }
            }}
          />
        ))}
      </div>
    </Field>
  );
}
