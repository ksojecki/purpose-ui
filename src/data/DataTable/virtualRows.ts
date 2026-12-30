import { useCallback, useEffect, useState, type UIEvent } from 'react';
import type { TableSize } from '../Table';

export const VIRTUAL_ROW_HEIGHTS: Record<TableSize, number> = {
  xs: 28,
  sm: 36,
  md: 48,
  lg: 60,
};

const DEFAULT_MAX_HEIGHT_PX = 384;
const OVERSCAN_ROWS = 6;

function parseCssLength(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed.endsWith('px')) {
    const parsed = Number.parseFloat(trimmed.slice(0, -2));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  if (trimmed.endsWith('rem')) {
    const parsed = Number.parseFloat(trimmed.slice(0, -3));
    return Number.isFinite(parsed) && parsed > 0 ? parsed * 16 : null;
  }
  return null;
}

export function parsePixelHeight(maxHeight?: number | string): number {
  if (typeof maxHeight === 'number' && Number.isFinite(maxHeight) && maxHeight > 0) {
    return maxHeight;
  }
  if (typeof maxHeight === 'string') {
    const parsed = parseCssLength(maxHeight);
    if (parsed !== null) {
      return parsed;
    }
  }
  return DEFAULT_MAX_HEIGHT_PX;
}

export interface VirtualWindow {
  startIndex: number;
  endIndex: number;
  topSpacerHeight: number;
  bottomSpacerHeight: number;
  rowHeight: number;
}

function computeWindow(
  scrollTop: number,
  viewportHeight: number,
  totalRows: number,
  rowHeight: number,
): { startIndex: number; endIndex: number } {
  if (totalRows <= 0) {
    return { startIndex: 0, endIndex: 0 };
  }
  const visibleCount = Math.max(1, Math.ceil(viewportHeight / rowHeight));
  const rawStart = Math.floor(scrollTop / rowHeight);
  const startIndex = Math.max(0, rawStart - OVERSCAN_ROWS);
  const endIndex = Math.min(totalRows, rawStart + visibleCount + OVERSCAN_ROWS);
  return { startIndex, endIndex };
}

function useMeasuredViewportHeight(
  enabled: boolean,
  scrollElement: HTMLDivElement | null,
  fallbackViewport: number,
): number {
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled || !scrollElement || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const nextHeight = entry ? entry.contentRect.height : scrollElement.clientHeight;
      setMeasuredHeight(nextHeight > 0 ? nextHeight : null);
    });

    observer.observe(scrollElement);
    return () => observer.disconnect();
  }, [enabled, scrollElement]);

  return measuredHeight ?? fallbackViewport;
}

export function useVirtualRowWindow({
  enabled,
  totalRows,
  tableSize,
  maxHeight,
}: {
  enabled: boolean;
  totalRows: number;
  tableSize: TableSize;
  maxHeight?: number | string;
}): {
  window: VirtualWindow;
  scrollContainerRef: (element: HTMLDivElement | null) => void;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
} {
  const rowHeight = VIRTUAL_ROW_HEIGHTS[tableSize];
  const fallbackViewport = parsePixelHeight(maxHeight);
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState<number>(0);

  const viewportHeight = useMeasuredViewportHeight(enabled, scrollElement, fallbackViewport);

  const onScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      if (!enabled) {
        return;
      }
      const nextScrollTop = event.currentTarget.scrollTop;
      setScrollTop((previous) => {
        const previousRange = computeWindow(previous, viewportHeight, totalRows, rowHeight);
        const nextRange = computeWindow(nextScrollTop, viewportHeight, totalRows, rowHeight);
        const unchanged =
          previousRange.startIndex === nextRange.startIndex &&
          previousRange.endIndex === nextRange.endIndex;
        return unchanged ? previous : nextScrollTop;
      });
    },
    [enabled, viewportHeight, totalRows, rowHeight],
  );

  const scrollContainerRef = useCallback((element: HTMLDivElement | null) => {
    setScrollElement(element);
    setScrollTop(element ? element.scrollTop : 0);
  }, []);

  if (!enabled) {
    return {
      window: {
        startIndex: 0,
        endIndex: totalRows,
        topSpacerHeight: 0,
        bottomSpacerHeight: 0,
        rowHeight,
      },
      scrollContainerRef,
      onScroll,
    };
  }

  const { startIndex, endIndex } = computeWindow(scrollTop, viewportHeight, totalRows, rowHeight);

  return {
    window: {
      startIndex,
      endIndex,
      topSpacerHeight: startIndex * rowHeight,
      bottomSpacerHeight: Math.max(0, (totalRows - endIndex) * rowHeight),
      rowHeight,
    },
    scrollContainerRef,
    onScroll,
  };
}
