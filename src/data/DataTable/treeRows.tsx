import { useState, type Key, type ReactNode } from 'react';
import { TbChevronRight } from 'react-icons/tb';
import { joinClassNames } from '../../internal/classNames';

export interface DataTableLabels {
  /** Accessible name for a row's expand button. Defaults to `"Expand row"`. */
  expandRow: string;
  /** Accessible name for a row's collapse button. Defaults to `"Collapse row"`. */
  collapseRow: string;
}

export type DataTableDefaultExpanded = 'none' | 'all' | ReadonlySet<Key>;

export const DEFAULT_DATA_TABLE_LABELS: DataTableLabels = {
  expandRow: 'Expand row',
  collapseRow: 'Collapse row',
};

export interface FlattenedTreeRow<T> {
  row: T;
  key: Key;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  isLast: boolean;
  ancestorHasMore: readonly boolean[];
}

export function resolveTreeRowKey<T extends object>(
  row: T,
  index: number,
  getRowKey: ((row: T, index: number) => Key) | undefined,
  parentKey: Key | undefined,
): Key {
  const fallbackKey = parentKey === undefined ? index : `${String(parentKey)}.${index}`;
  if (getRowKey) {
    const customKey = getRowKey(row, index);
    return customKey === undefined || customKey === null ? fallbackKey : customKey;
  }
  const rowWithId = row as { id?: Key | null };
  if (rowWithId.id !== undefined && rowWithId.id !== null) {
    return rowWithId.id;
  }
  return fallbackKey;
}

export function collectExpandableKeys<T extends object>(
  rows: readonly T[],
  getSubRows: (row: T) => readonly T[] | undefined,
  getRowKey: ((row: T, index: number) => Key) | undefined,
  parentKey?: Key,
  result: Set<Key> = new Set(),
): Set<Key> {
  rows.forEach((row, index) => {
    const key = resolveTreeRowKey(row, index, getRowKey, parentKey);
    const children = getSubRows(row);
    if (children && children.length > 0) {
      result.add(key);
      collectExpandableKeys(children, getSubRows, getRowKey, key, result);
    }
  });
  return result;
}

export function initialExpandedKeys<T extends object>(
  defaultExpanded: DataTableDefaultExpanded,
  rows: readonly T[],
  getSubRows: ((row: T) => readonly T[] | undefined) | undefined,
  getRowKey: ((row: T, index: number) => Key) | undefined,
): ReadonlySet<Key> {
  if (!getSubRows || defaultExpanded === 'none') {
    return new Set();
  }
  if (defaultExpanded === 'all') {
    return collectExpandableKeys(rows, getSubRows, getRowKey);
  }
  return new Set(defaultExpanded);
}

export function flattenTreeRows<T extends object>(
  rows: readonly T[],
  getSubRows: (row: T) => readonly T[] | undefined,
  getRowKey: ((row: T, index: number) => Key) | undefined,
  expandedKeys: ReadonlySet<Key>,
  depth = 0,
  ancestorHasMore: readonly boolean[] = [],
  parentKey?: Key,
): Array<FlattenedTreeRow<T>> {
  const flattened: Array<FlattenedTreeRow<T>> = [];

  rows.forEach((row, index) => {
    const key = resolveTreeRowKey(row, index, getRowKey, parentKey);
    const children = getSubRows(row);
    const hasChildren = Boolean(children && children.length > 0);
    const isExpanded = hasChildren && expandedKeys.has(key);
    const isLast = index === rows.length - 1;

    flattened.push({
      row,
      key,
      depth,
      hasChildren,
      isExpanded,
      isLast,
      ancestorHasMore,
    });

    if (isExpanded && children) {
      flattened.push(
        ...flattenTreeRows(
          children,
          getSubRows,
          getRowKey,
          expandedKeys,
          depth + 1,
          [...ancestorHasMore, !isLast],
          key,
        ),
      );
    }
  });

  return flattened;
}

function TreeGuides({
  depth,
  isLast,
  ancestorHasMore,
}: {
  depth: number;
  isLast: boolean;
  ancestorHasMore: readonly boolean[];
}) {
  if (depth === 0) {
    return null;
  }

  const ancestorLevels = ancestorHasMore.slice(1);

  return (
    <span aria-hidden="true" className="inline-flex shrink-0 self-stretch">
      {ancestorLevels.map((hasMore, levelIndex) => (
        <span className="relative inline-block w-6 shrink-0" key={levelIndex}>
          {hasMore ? <span className="absolute inset-y-0 left-3 w-px bg-base-content/15" /> : null}
        </span>
      ))}
      <span className="relative inline-block w-6 shrink-0">
        <span
          className={joinClassNames(
            'absolute left-3 top-0 w-px bg-base-content/15',
            isLast ? 'h-1/2' : 'bottom-0',
          )}
        />
        <span className="absolute left-3 top-1/2 h-px w-2.5 bg-base-content/15" />
      </span>
    </span>
  );
}

function renderToggleSlot<T extends object>({
  item,
  hasRootBranches,
  labels,
  onToggle,
}: {
  item: FlattenedTreeRow<T>;
  hasRootBranches: boolean;
  labels: DataTableLabels;
  onToggle: (key: Key) => void;
}): ReactNode {
  if (item.hasChildren) {
    return (
      <button
        aria-expanded={item.isExpanded}
        aria-label={item.isExpanded ? labels.collapseRow : labels.expandRow}
        className="mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-base-content/65 transition-colors hover:bg-base-300/70 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        onClick={() => onToggle(item.key)}
        type="button"
      >
        <TbChevronRight
          aria-hidden="true"
          className={joinClassNames(
            'size-4 transition-transform motion-reduce:transition-none',
            item.isExpanded ? 'rotate-90' : undefined,
          )}
        />
      </button>
    );
  }

  if (item.depth === 0 && hasRootBranches) {
    return <span aria-hidden="true" className="mr-1 inline-block size-6 shrink-0" />;
  }

  return null;
}

export function resolveDataTableLabels(labels?: Partial<DataTableLabels>): DataTableLabels {
  return {
    expandRow: labels?.expandRow ?? DEFAULT_DATA_TABLE_LABELS.expandRow,
    collapseRow: labels?.collapseRow ?? DEFAULT_DATA_TABLE_LABELS.collapseRow,
  };
}

export function useTreeExpansion<T extends object>({
  rows,
  getSubRows,
  getRowKey,
  expanded,
  onExpandedChange,
  defaultExpanded,
}: {
  rows: readonly T[];
  getSubRows?: (row: T) => readonly T[] | undefined;
  getRowKey?: (row: T, index: number) => Key;
  expanded?: ReadonlySet<Key>;
  onExpandedChange?: (expanded: ReadonlySet<Key>) => void;
  defaultExpanded: DataTableDefaultExpanded;
}): {
  treeRows: Array<FlattenedTreeRow<T>> | null;
  toggleRow: (key: Key) => void;
} {
  const [internalExpanded, setInternalExpanded] = useState<ReadonlySet<Key>>(() =>
    initialExpandedKeys(defaultExpanded, rows, getSubRows, getRowKey),
  );

  const activeExpanded = expanded ?? internalExpanded;

  const toggleRow = (key: Key) => {
    const next = new Set(activeExpanded);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    if (expanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  const treeRows = getSubRows ? flattenTreeRows(rows, getSubRows, getRowKey, activeExpanded) : null;

  return { treeRows, toggleRow };
}

export function TreeCell<T extends object>({
  item,
  hasRootBranches,
  labels,
  onToggle,
  children,
}: {
  item: FlattenedTreeRow<T>;
  hasRootBranches: boolean;
  labels: DataTableLabels;
  onToggle: (key: Key) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-6 min-w-0 items-center">
      <TreeGuides ancestorHasMore={item.ancestorHasMore} depth={item.depth} isLast={item.isLast} />
      {renderToggleSlot({ item, hasRootBranches, labels, onToggle })}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
