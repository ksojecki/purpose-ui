import { useState, type PointerEvent, type RefObject } from 'react';
import { hexAt, pointAt, pointPosition, type WheelPoint } from './wheelGeometry';

export interface PlacedHandle {
  id: string;
  value: string;
  color: WheelPoint & { lightness: number };
}

/** Pointer dragging: a press moves the nearest handle, then it follows the pointer until release. */
export function useWheelDrag({
  disabled,
  handles,
  maxChroma,
  onChange,
  onFocusHandle,
  wheelRef,
}: {
  disabled: boolean;
  handles: PlacedHandle[];
  maxChroma: number;
  onChange: (id: string, value: string) => void;
  onFocusHandle: (id: string) => void;
  wheelRef: RefObject<HTMLDivElement | null>;
}) {
  const [dragging, setDragging] = useState<string>();

  const pointerFraction = (event: PointerEvent<HTMLDivElement>) => {
    const box = wheelRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) {
      return undefined;
    }
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  };

  const moveTo = (id: string, event: PointerEvent<HTMLDivElement>) => {
    const fraction = pointerFraction(event);
    const handle = handles.find((item) => item.id === id);
    if (!fraction || !handle) {
      return;
    }
    const next = hexAt(handle.color.lightness, pointAt(fraction.x, fraction.y, maxChroma));
    if (next !== handle.value.toLowerCase()) {
      onChange(id, next);
    }
  };

  const nearestHandle = (event: PointerEvent<HTMLDivElement>) => {
    const fraction = pointerFraction(event);
    if (!fraction) {
      return handles[0]?.id;
    }
    const distanceTo = (handle: PlacedHandle) => {
      const position = pointPosition(handle.color, maxChroma);
      return Math.hypot(position.x - fraction.x, position.y - fraction.y);
    };
    let nearest: PlacedHandle | undefined;
    for (const handle of handles) {
      if (!nearest || distanceTo(handle) < distanceTo(nearest)) {
        nearest = handle;
      }
    }
    return nearest?.id;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const id = disabled || event.button !== 0 ? undefined : nearestHandle(event);
    if (id === undefined) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    onFocusHandle(id);
    setDragging(id);
    moveTo(id, event);
  };

  const stop = () => setDragging(undefined);

  return {
    dragging,
    pointerHandlers: {
      onLostPointerCapture: stop,
      onPointerDown,
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        if (dragging !== undefined) {
          moveTo(dragging, event);
        }
      },
      onPointerUp: stop,
    },
  };
}
