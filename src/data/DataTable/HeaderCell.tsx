import { useEffect, useRef, type DragEvent, type ReactNode } from 'react';
import { Icon } from '../../internal/Icon';
import { joinClassNames } from '../../internal/classNames';
import { canMoveColumnByOffset, resolveDropEdge, type ResolvedColumn } from './columnOrder';
import { resolveHeaderNode, resolveHeaderText, type DataTableColumn } from './columns';
import type { DataTableLabels } from './labels';
import type { DataTableSort } from './sorting';

const SORT_ICONS = { ascending: 'arrowUp', descending: 'arrowDown' } as const;

interface ReorderHandlers {
  draggedIndex: number | null;
  dropTargetIndex: number | null;
  handleMoveByOffset: (index: number, offset: -1 | 1, headerText: string) => void;
  handleDragStart: (index: number) => void;
  handleDragOver: (index: number) => void;
  handleDragLeave: (index: number) => void;
  handleDrop: (index: number) => void;
  handleDragEnd: () => void;
}

function dropEdgeClassName(dropEdge: 'left' | 'right' | null): string | undefined {
  if (dropEdge === 'left') {
    return 'shadow-[inset_2px_0_0_var(--color-primary)]';
  }
  if (dropEdge === 'right') {
    return 'shadow-[inset_-2px_0_0_var(--color-primary)]';
  }
  return undefined;
}

function buildDragProps(enabled: boolean, id: string, index: number, handlers: ReorderHandlers) {
  if (!enabled) {
    return {};
  }
  return {
    draggable: true,
    onDragEnd: handlers.handleDragEnd,
    onDragLeave: () => handlers.handleDragLeave(index),
    onDragOver: (event: DragEvent<HTMLTableCellElement>) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      handlers.handleDragOver(index);
    },
    onDragStart: (event: DragEvent<HTMLTableCellElement>) => {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
      handlers.handleDragStart(index);
    },
    onDrop: (event: DragEvent<HTMLTableCellElement>) => {
      event.preventDefault();
      handlers.handleDrop(index);
    },
  };
}

function ReorderButtons({
  headerText,
  index,
  labels,
  canMoveLeft,
  canMoveRight,
  onMoveByOffset,
}: {
  headerText: string;
  index: number;
  labels: DataTableLabels;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onMoveByOffset: (index: number, offset: -1 | 1, headerText: string) => void;
}) {
  const leftButtonRef = useRef<HTMLButtonElement>(null);
  const rightButtonRef = useRef<HTMLButtonElement>(null);
  const lastMoveRef = useRef<-1 | 1 | null>(null);
  const buttonClassName =
    'inline-flex size-5 cursor-pointer items-center justify-center rounded-sm text-base-content/65 hover:bg-base-300/70 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-30';

  useEffect(() => {
    if (lastMoveRef.current === -1 && !canMoveLeft) {
      rightButtonRef.current?.focus();
    } else if (lastMoveRef.current === 1 && !canMoveRight) {
      leftButtonRef.current?.focus();
    }
    lastMoveRef.current = null;
  }, [canMoveLeft, canMoveRight]);

  return (
    <span className="inline-flex items-center opacity-0 transition-opacity group-hover/th:opacity-100 group-focus-within/th:opacity-100">
      <button
        aria-label={labels.moveColumnLeft(headerText)}
        className={buttonClassName}
        disabled={!canMoveLeft}
        onClick={() => {
          lastMoveRef.current = -1;
          onMoveByOffset(index, -1, headerText);
        }}
        ref={leftButtonRef}
        type="button"
      >
        <Icon className="size-3.5" name="chevronLeft" />
      </button>
      <button
        aria-label={labels.moveColumnRight(headerText)}
        className={buttonClassName}
        disabled={!canMoveRight}
        onClick={() => {
          lastMoveRef.current = 1;
          onMoveByOffset(index, 1, headerText);
        }}
        ref={rightButtonRef}
        type="button"
      >
        <Icon className="size-3.5" name="chevronRight" />
      </button>
    </span>
  );
}

function renderHeaderLabel<T>({
  column,
  id,
  headerNode,
  headerText,
  direction,
  labels,
  onSortActivate,
}: {
  column: DataTableColumn<T>;
  id: string;
  headerNode: ReactNode;
  headerText: string;
  direction: 'ascending' | 'descending' | undefined;
  labels: DataTableLabels;
  onSortActivate?: (id: string) => void;
}): ReactNode {
  const visibleContent = column.srOnlyHeader ? (
    <span className="sr-only">{headerNode}</span>
  ) : (
    headerNode
  );

  if (!column.sortable || !onSortActivate) {
    return visibleContent;
  }

  const sortIcon = direction ? SORT_ICONS[direction] : 'sort';
  return (
    <button
      aria-label={labels.sortBy(headerText)}
      className="inline-flex cursor-pointer items-center gap-1 rounded-sm font-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      onClick={() => onSortActivate(id)}
      type="button"
    >
      {visibleContent}
      <Icon className={direction ? undefined : 'opacity-50'} name={sortIcon} />
    </button>
  );
}

function HeaderCell<T>({
  entry,
  index,
  getHeader,
  sort,
  onSortActivate,
  labels,
  reorderingEnabled,
  canMoveLeft,
  canMoveRight,
  reordering,
}: {
  entry: ResolvedColumn<T>;
  index: number;
  getHeader?: (column: DataTableColumn<T>) => ReactNode;
  sort?: DataTableSort;
  onSortActivate?: (id: string) => void;
  labels: DataTableLabels;
  reorderingEnabled: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  reordering: ReorderHandlers;
}) {
  const { column, id, reorderable } = entry;
  const direction = sort?.column === id ? sort.direction : undefined;
  const headerNode = resolveHeaderNode(column, getHeader);
  const headerText = resolveHeaderText(column, headerNode, id);
  const showReorderControls = reorderingEnabled && reorderable;
  const dropEdge = resolveDropEdge(
    reordering.draggedIndex,
    reordering.dropTargetIndex,
    index,
    reorderable,
  );
  const mainContent = renderHeaderLabel({
    column,
    id,
    headerNode,
    headerText,
    direction,
    labels,
    onSortActivate,
  });

  return (
    <th
      {...buildDragProps(showReorderControls, id, index, reordering)}
      aria-sort={direction}
      className={joinClassNames(
        column.kind === 'number' ? 'text-right' : undefined,
        showReorderControls ? 'group/th cursor-grab select-none active:cursor-grabbing' : undefined,
        reordering.draggedIndex === index ? 'opacity-50' : undefined,
        dropEdgeClassName(dropEdge),
        column.className,
      )}
    >
      {showReorderControls ? (
        <div
          className={joinClassNames(
            'inline-flex items-center gap-1',
            column.kind === 'number' ? 'justify-end' : undefined,
          )}
        >
          {mainContent}
          <ReorderButtons
            canMoveLeft={canMoveLeft}
            canMoveRight={canMoveRight}
            headerText={headerText}
            index={index}
            labels={labels}
            onMoveByOffset={reordering.handleMoveByOffset}
          />
        </div>
      ) : (
        mainContent
      )}
    </th>
  );
}

export function DataTableHead<T>({
  orderedColumns,
  getHeader,
  sort,
  onSortActivate,
  labels,
  hideHeader,
  isVerticalScroll,
  reorderingEnabled,
  reordering,
}: {
  orderedColumns: ReadonlyArray<ResolvedColumn<T>>;
  getHeader?: (column: DataTableColumn<T>) => ReactNode;
  sort?: DataTableSort;
  onSortActivate?: (id: string) => void;
  labels: DataTableLabels;
  hideHeader: boolean;
  isVerticalScroll: boolean;
  reorderingEnabled: boolean;
  reordering: ReorderHandlers;
}) {
  return (
    <thead className={hideHeader ? 'sr-only' : undefined}>
      <tr aria-rowindex={isVerticalScroll ? 1 : undefined}>
        {orderedColumns.map((entry, index) => (
          <HeaderCell
            canMoveLeft={canMoveColumnByOffset(orderedColumns, index, -1)}
            canMoveRight={canMoveColumnByOffset(orderedColumns, index, 1)}
            entry={entry}
            getHeader={getHeader}
            index={index}
            key={entry.id}
            labels={labels}
            onSortActivate={onSortActivate}
            reordering={reordering}
            reorderingEnabled={reorderingEnabled}
            sort={sort}
          />
        ))}
      </tr>
    </thead>
  );
}
