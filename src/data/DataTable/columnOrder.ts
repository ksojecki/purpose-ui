import { useCallback, useState, type ReactNode } from 'react';
import { getColumnId, resolveHeaderNode, resolveHeaderText, type DataTableColumn } from './columns';
import type { DataTableLabels } from './labels';

export interface ResolvedColumn<T> {
  id: string;
  column: DataTableColumn<T>;
  reorderable: boolean;
}

export function resolveOrderedColumns<T>(
  columns: ReadonlyArray<DataTableColumn<T>>,
  columnOrder?: readonly string[],
): Array<ResolvedColumn<T>> {
  const visible: Array<ResolvedColumn<T>> = [];

  columns.forEach((column, index) => {
    if (column.hidden) {
      return;
    }
    visible.push({
      id: getColumnId(column, index),
      column,
      reorderable: column.reorderable !== false,
    });
  });

  if (!columnOrder || columnOrder.length === 0) {
    return visible;
  }

  const byId = new Map<string, ResolvedColumn<T>>();
  for (const entry of visible) {
    byId.set(entry.id, entry);
  }

  const ordered: Array<ResolvedColumn<T>> = [];
  const placed = new Set<string>();

  for (const id of columnOrder) {
    const entry = byId.get(id);
    if (entry && !placed.has(id)) {
      ordered.push(entry);
      placed.add(id);
    }
  }

  for (const entry of visible) {
    if (!placed.has(entry.id)) {
      ordered.push(entry);
    }
  }

  return ordered;
}

export function canMoveColumnByOffset<T>(
  columns: ReadonlyArray<ResolvedColumn<T>>,
  index: number,
  offset: -1 | 1,
): boolean {
  const current = columns[index];
  if (!current || !current.reorderable) {
    return false;
  }
  const target = columns[index + offset];
  return Boolean(target && target.reorderable);
}

export function reorderColumnsByIndex<T>(
  columns: ReadonlyArray<ResolvedColumn<T>>,
  fromIndex: number,
  toIndex: number,
): { order: string[]; position: number } | null {
  if (fromIndex === toIndex) {
    return null;
  }
  const source = columns[fromIndex];
  const target = columns[toIndex];
  if (!source || !target || !source.reorderable || !target.reorderable) {
    return null;
  }

  const minIndex = Math.min(fromIndex, toIndex);
  const maxIndex = Math.max(fromIndex, toIndex);
  for (let currentIndex = minIndex; currentIndex <= maxIndex; currentIndex += 1) {
    if (!columns[currentIndex]?.reorderable) {
      return null;
    }
  }

  const nextIds = columns.map((entry) => entry.id);
  const [movedId] = nextIds.splice(fromIndex, 1);
  if (movedId === undefined) {
    return null;
  }
  nextIds.splice(toIndex, 0, movedId);

  return { order: nextIds, position: toIndex + 1 };
}

export function resolveDropEdge(
  draggedIndex: number | null,
  dropTargetIndex: number | null,
  index: number,
  reorderable: boolean,
): 'left' | 'right' | null {
  if (
    draggedIndex === null ||
    dropTargetIndex !== index ||
    draggedIndex === index ||
    !reorderable
  ) {
    return null;
  }
  return draggedIndex > index ? 'left' : 'right';
}

export function useColumnReordering<T>({
  orderedColumns,
  getHeader,
  labels,
  onColumnOrderChange,
}: {
  orderedColumns: ReadonlyArray<ResolvedColumn<T>>;
  getHeader?: (column: DataTableColumn<T>) => ReactNode;
  labels: DataTableLabels;
  onColumnOrderChange?: (order: string[]) => void;
}) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const commitColumnMove = useCallback(
    (fromIndex: number, toIndex: number, headerText: string) => {
      if (!onColumnOrderChange) {
        return;
      }
      const moved = reorderColumnsByIndex(orderedColumns, fromIndex, toIndex);
      if (!moved) {
        return;
      }
      onColumnOrderChange(moved.order);
      setLiveAnnouncement(labels.columnMoved(headerText, moved.position, orderedColumns.length));
    },
    [onColumnOrderChange, orderedColumns, labels],
  );

  const handleMoveByOffset = useCallback(
    (index: number, offset: -1 | 1, headerText: string) => {
      commitColumnMove(index, index + offset, headerText);
    },
    [commitColumnMove],
  );

  const handleDrop = useCallback(
    (targetIndex: number) => {
      if (draggedIndex !== null) {
        const sourceEntry = orderedColumns[draggedIndex];
        if (sourceEntry) {
          const headerNode = resolveHeaderNode(sourceEntry.column, getHeader);
          const headerText = resolveHeaderText(sourceEntry.column, headerNode, sourceEntry.id);
          commitColumnMove(draggedIndex, targetIndex, headerText);
        }
      }
      setDraggedIndex(null);
      setDropTargetIndex(null);
    },
    [draggedIndex, orderedColumns, getHeader, commitColumnMove],
  );

  const handleDragLeave = useCallback((index: number) => {
    setDropTargetIndex((current) => (current === index ? null : current));
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedIndex(null);
    setDropTargetIndex(null);
  }, []);

  return {
    draggedIndex,
    dropTargetIndex,
    liveAnnouncement,
    handleMoveByOffset,
    handleDragStart: setDraggedIndex,
    handleDragOver: setDropTargetIndex,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  };
}
