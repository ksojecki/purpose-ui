import { useState, type PointerEvent, type RefObject } from 'react';
import { hexAt, pointAt, pointPosition, type WheelPoint, type WheelSpot } from './wheelGeometry';

export interface PlacedHandle {
  id: string;
  kind: 'main' | 'linked' | 'free';
  value: string;
  color: WheelPoint & { lightness: number };
  /** Where the handle is drawn, as fractions of the wheel box. */
  spot: WheelSpot;
}

/** Half of the 44 px touch target around each handle, in CSS pixels. */
export const TARGET_RADIUS = 22;
/** Half of a drawn handle (24 px; the main one is 28 px), in CSS pixels. */
const DOT_RADIUS = 12;
const MAIN_DOT_RADIUS = 14;

const dotRadius = (handle: PlacedHandle) => (handle.kind === 'main' ? MAIN_DOT_RADIUS : DOT_RADIUS);

interface PressPoint {
  x: number;
  y: number;
  /** Wheel width in CSS pixels. */
  width: number;
}

const distanceInPixels = (handle: PlacedHandle, press: PressPoint) =>
  Math.hypot(handle.spot.x - press.x, handle.spot.y - press.y) * press.width;

function closest(handles: readonly PlacedHandle[], press: PressPoint) {
  let best: PlacedHandle | undefined;
  for (const handle of handles) {
    if (!best || distanceInPixels(handle, press) < distanceInPixels(best, press)) {
      best = handle;
    }
  }
  return best;
}

/**
 * The handle a press grabs: a press on a drawn handle grabs it; inside one or more touch targets,
 * the main handle among them or the closest; outside every target, the main handle, or the
 * nearest one when none is main.
 */
export function pressedHandle(handles: readonly PlacedHandle[], press: PressPoint) {
  const nearest = closest(handles, press);
  if (nearest && distanceInPixels(nearest, press) <= dotRadius(nearest)) {
    return { handle: nearest, hit: true };
  }
  const hit = handles.filter((handle) => distanceInPixels(handle, press) <= TARGET_RADIUS);
  if (hit.length > 0) {
    return {
      handle: hit.find((handle) => handle.kind === 'main') ?? closest(hit, press),
      hit: true,
    };
  }
  return {
    handle: handles.find((handle) => handle.kind === 'main') ?? closest(handles, press),
    hit: false,
  };
}

/** The press as fractions of the wheel box, with the wheel's width in CSS pixels. */
function pressPointOf(event: PointerEvent<HTMLDivElement>, wheel: HTMLDivElement | null) {
  const box = wheel?.getBoundingClientRect();
  if (!box || box.width === 0) {
    return undefined;
  }
  return {
    x: (event.clientX - box.left) / box.width,
    y: (event.clientY - box.top) / box.height,
    width: box.width,
  };
}

interface Grab {
  id: string;
  /** The handle's colour position minus the press point, so a grabbed handle does not jump. */
  offset: WheelSpot;
}

/** A grab of `handle`; pressed inside its target it keeps its offset from the press. */
function grabOf(handle: PlacedHandle, press: PressPoint, hit: boolean, maxChroma: number): Grab {
  if (!hit) {
    return { id: handle.id, offset: { x: 0, y: 0 } };
  }
  const home = pointPosition(handle.color, maxChroma);
  return { id: handle.id, offset: { x: home.x - press.x, y: home.y - press.y } };
}

/**
 * Pointer dragging: a press picks a handle with `pressedHandle`. A handle pressed inside its target
 * stays put and then moves with the pointer; a press elsewhere moves the handle to the press.
 * The handle follows the pointer until release. `onHold` and `onRelease` bracket the drag so the wheel can
 * keep its rim still.
 */
export function useWheelDrag({
  disabled,
  handles,
  maxChroma,
  onChange,
  onFocusHandle,
  onHold,
  onRelease,
  wheelRef,
}: {
  disabled: boolean;
  handles: PlacedHandle[];
  maxChroma: number;
  onChange: (id: string, value: string) => void;
  onFocusHandle: (id: string) => void;
  onHold: () => void;
  onRelease: () => void;
  wheelRef: RefObject<HTMLDivElement | null>;
}) {
  const [grab, setGrab] = useState<Grab>();

  const moveTo = ({ id, offset }: Grab, event: PointerEvent<HTMLDivElement>) => {
    const press = pressPointOf(event, wheelRef.current);
    const handle = handles.find((item) => item.id === id);
    if (!press || !handle) {
      return;
    }
    const point = pointAt(press.x + offset.x, press.y + offset.y, maxChroma);
    const next = hexAt(handle.color.lightness, point);
    if (next !== handle.value.toLowerCase()) {
      onChange(id, next);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) {
      return;
    }
    const press = pressPointOf(event, wheelRef.current);
    if (!press) {
      return;
    }
    const { handle, hit } = pressedHandle(handles, press);
    if (!handle) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const next = grabOf(handle, press, hit, maxChroma);
    onHold();
    onFocusHandle(handle.id);
    setGrab(next);
    if (!hit) {
      moveTo(next, event);
    }
  };

  const stop = () => {
    if (grab !== undefined) {
      setGrab(undefined);
      onRelease();
    }
  };

  return {
    dragging: grab?.id,
    pointerHandlers: {
      onLostPointerCapture: stop,
      onPointerDown,
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        if (grab !== undefined) {
          moveTo(grab, event);
        }
      },
      onPointerUp: stop,
    },
  };
}
