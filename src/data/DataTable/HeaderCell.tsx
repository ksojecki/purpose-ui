import type { DragEvent, KeyboardEvent, ReactNode } from 'react';
import { Icon } from '../../internal/Icon';
import { joinClassNames } from '../../internal/classNames';
import { resolveDropEdge, type ResolvedColumn } from './columnOrder';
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

function buildReorderProps(
  enabled: boolean,
  id: string,
  index: number,
  headerText: string,
  hasSortButton: boolean,
  handlers: ReorderHandlers,
) {
  if (!enabled) {
    return {};
  }
  return {
    'aria-keyshortcuts': 'ArrowLeft ArrowRight',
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
    onKeyDown: (event: KeyboardEvent<HTMLTableCellElement>) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlers.handleMoveByOffset(index, -1, headerText);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handlers.handleMoveByOffset(index, 1, headerText);
      }
    },
    tabIndex: hasSortButton ? undefined : 0,
  };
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
  reordering,
}: {
  entry: ResolvedColumn<T>;
  index: number;
  getHeader?: (column: DataTableColumn<T>) => ReactNode;
  sort?: DataTableSort;
  onSortActivate?: (id: string) => void;
  labels: DataTableLabels;
  reorderingEnabled: boolean;
  reordering: ReorderHandlers;
}) {
  const { column, id, reorderable } = entry;
  const direction = sort?.column === id ? sort.direction : undefined;
  const headerNode = resolveHeaderNode(column, getHeader);
  const headerText = resolveHeaderText(column, headerNode, id);
  const showReorderControls = reorderingEnabled && reorderable;
  const hasSortButton = Boolean(column.sortable && onSortActivate);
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
      {...buildReorderProps(showReorderControls, id, index, headerText, hasSortButton, reordering)}
      aria-sort={direction}
      className={joinClassNames(
        column.kind === 'number' ? 'text-right' : undefined,
        showReorderControls
          ? 'cursor-grab select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary active:cursor-grabbing'
          : undefined,
        reordering.draggedIndex === index ? 'opacity-50' : undefined,
        dropEdgeClassName(dropEdge),
        column.className,
      )}
    >
      {mainContent}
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
