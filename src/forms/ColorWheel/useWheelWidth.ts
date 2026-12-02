import { useEffect, useState } from 'react';

/** Width of an element in CSS pixels, kept current with `ResizeObserver`; undefined without it. */
export function useWheelWidth(node: HTMLElement | null) {
  const [width, setWidth] = useState<number>();
  useEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry?.contentRect.width ?? 0);
      if (next > 0) {
        setWidth(next);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return width;
}
