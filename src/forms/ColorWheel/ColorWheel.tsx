import { useState, type FocusEvent, type KeyboardEvent } from 'react';
import { joinClassNames } from '../../internal/classNames';
import { Field } from '../Field';
import { useWheelDrag } from './useWheelDrag';
import { useWheelLayout, type Placed } from './useWheelLayout';
import { GamutOutline, WheelCanvas } from './WheelCanvas';
import type { RimChroma } from './rimChroma';
import { steppedHex, wheelColor, type WheelStep } from './wheelGeometry';

/** `main` leads a colour harmony, `linked` follows it and is joined to it by a line, `free` stands alone. */
export type ColorWheelHandleKind = 'main' | 'linked' | 'free';
/** Fixed sizes are 160, 224 and 288 px; `fluid` fills the container's width up to 352 px. */
export type ColorWheelSize = 'sm' | 'md' | 'lg' | 'fluid';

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
   * OKLCH chroma at the rim. `'auto'` fits the rim to the handles: 1.5× the highest handle chroma,
   * at least 0.08 and at most the highest sRGB chroma at the drawn lightness or any handle's own. The rim holds still
   * while a handle is dragged and refits on release.
   *
   * @default 'auto'
   */
  maxChroma?: RimChroma;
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
  fluid: 'aspect-square w-full max-w-88',
};

const KEY_STEPS: Partial<Record<string, WheelStep>> = {
  ArrowRight: { hue: 1 },
  ArrowLeft: { hue: -1 },
  ArrowUp: { chroma: 0.01 },
  ArrowDown: { chroma: -0.01 },
};
const SHIFT_FACTOR = 10;

const HANDLE_CLASS_NAME = [
  'absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-[inherit] appearance-none rounded-full',
  'pointer-events-none border-2 border-base-100 shadow-(--elevation-2)',
  '[&::-moz-range-thumb]:size-0 [&::-moz-range-thumb]:border-0 [&::-moz-range-track]:bg-transparent',
  '[&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-base-content',
].join(' ');

// Literal class names so Tailwind's scanner picks them up.
const KIND_CLASS_NAMES: Record<ColorWheelHandleKind, string> = {
  main: 'size-7',
  linked: '',
  free: 'outline-2 outline-dashed outline-base-content',
};

function WheelHandle({
  disabled,
  dragging,
  handle,
  onChange,
  onStep,
  setRef,
}: {
  disabled: boolean;
  dragging: boolean;
  handle: Placed;
  onChange: (id: string, value: string) => void;
  onStep: (value: string) => void;
  setRef: (node: HTMLInputElement | null) => void;
}) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = KEY_STEPS[event.key];
    if (disabled || !step) {
      return;
    }
    event.preventDefault();
    const factor = event.shiftKey ? SHIFT_FACTOR : 1;
    const scaled = { hue: (step.hue ?? 0) * factor, chroma: (step.chroma ?? 0) * factor };
    const next = steppedHex(handle.value, scaled, handle.ceiling);
    if (next !== handle.value.toLowerCase()) {
      onStep(next);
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
        left: `${handle.spot.x * 100}%`,
        top: `${handle.spot.y * 100}%`,
      }}
      title={handle.label}
      type="range"
      value={Math.round(handle.color.hue)}
    />
  );
}

/**
 * A 44 px press area around a handle. It is a child of the wheel, so a press on the part that hangs
 * past the rim still reaches the wheel's pointer handlers; the visible dot ignores the pointer.
 */
function HandleTarget({ handle }: { handle: Placed }) {
  return (
    <span
      aria-hidden="true"
      className="absolute size-11 -translate-x-1/2 -translate-y-1/2 rounded-full"
      data-handle-target={handle.id}
      style={{ left: `${handle.spot.x * 100}%`, top: `${handle.spot.y * 100}%` }}
    />
  );
}

function LinkLines({ handles }: { handles: Placed[] }) {
  const main = handles.find((handle) => handle.kind === 'main');
  if (!main) {
    return null;
  }
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 1 1">
      {handles
        .filter((handle) => handle.kind === 'linked')
        .map((handle) => (
          <line
            className="stroke-base-content"
            key={handle.id}
            strokeOpacity={0.7}
            strokeWidth={0.008}
            x1={main.spot.x}
            x2={handle.spot.x}
            y1={main.spot.y}
            y2={handle.spot.y}
          />
        ))}
    </svg>
  );
}

/** Keeps a handle's input in `nodes` while it is mounted, so a press can focus it. */
function keepNode(nodes: Map<string, HTMLInputElement>, id: string, node: HTMLInputElement | null) {
  if (node) {
    nodes.set(id, node);
  } else {
    nodes.delete(id);
  }
}

/**
 * A hue circle for picking related colours. Hue is the angle (0° at the top, clockwise) and OKLCH
 * chroma the distance from the centre. Drag a handle, press elsewhere to move the main handle, or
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
 *
 * @intent colour wheel, hue picker
 */
export function ColorWheel({
  label,
  handles,
  onChange,
  lightness,
  maxChroma = 'auto',
  size = 'md',
  disabled = false,
  hint,
  className,
}: ColorWheelProps) {
  const [wheel, setWheel] = useState<HTMLDivElement | null>(null);
  const [handleNodes] = useState(() => new Map<string, HTMLInputElement>());
  const { placed, drawn, pixels, rim, hold, release } = useWheelLayout({
    handles,
    lightness,
    maxChroma,
    size,
    wheel,
  });
  const { dragging, pointerHandlers } = useWheelDrag({
    disabled,
    handles: placed,
    maxChroma: rim,
    onChange,
    onFocusHandle: (id) => handleNodes.get(id)?.focus(),
    onHold: hold,
    onRelease: release,
    wheelRef: { current: wheel },
  });
  // Keys hold the rim while focus stays on the wheel; a step past the rim lets it refit.
  const handleStep = (value: string) => {
    if (wheelColor(value).chroma > rim) {
      release();
    } else {
      hold();
    }
  };
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (dragging === undefined && !event.currentTarget.contains(event.relatedTarget)) {
      release();
    }
  };

  return (
    <Field className={className} hint={hint} label={label}>
      <div
        className={joinClassNames(
          'relative touch-none select-none rounded-full bg-base-200',
          SIZE_CLASS_NAMES[size],
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-crosshair',
        )}
        data-color-wheel=""
        data-rim={rim}
        onBlur={handleBlur}
        ref={setWheel}
        {...pointerHandlers}
      >
        <WheelCanvas lightness={drawn} maxChroma={rim} pixels={pixels} />
        <GamutOutline lightness={drawn} maxChroma={rim} />
        <LinkLines handles={placed} />
        {placed.map((handle) => (
          <HandleTarget handle={handle} key={handle.id} />
        ))}
        {placed.map((handle) => (
          <WheelHandle
            disabled={disabled}
            dragging={dragging === handle.id}
            handle={handle}
            key={handle.id}
            onChange={onChange}
            onStep={handleStep}
            setRef={(node) => keepNode(handleNodes, handle.id, node)}
          />
        ))}
      </div>
    </Field>
  );
}
