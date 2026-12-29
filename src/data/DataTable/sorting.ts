import { useCallback, useMemo, useState } from 'react';
import type { ResolvedColumn } from './columnOrder';
import type { DataTableColumn } from './columns';

export type DataTableSortDirection = 'ascending' | 'descending';

export type DataTableSortMode = 'controlled' | 'client';

export interface DataTableSort {
  /** The column's `id`, or its `key` when it has no `id`. */
  column: string;
  direction: DataTableSortDirection;
}

export function nextSortState(id: string, sort?: DataTableSort): DataTableSort {
  if (sort?.column === id && sort.direction === 'ascending') {
    return { column: id, direction: 'descending' };
  }
  return { column: id, direction: 'ascending' };
}

function isEmptySortValue(value: unknown): boolean {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  if (typeof value === 'number' && Number.isNaN(value)) {
    return true;
  }
  if (value instanceof Date && Number.isNaN(value.getTime())) {
    return true;
  }
  return false;
}

function readComparableValue<T extends object>(column: DataTableColumn<T>, row: T): unknown {
  if (column.sortValue) {
    return column.sortValue(row);
  }
  if (column.key) {
    return row[column.key];
  }
  return undefined;
}

function compareNonEmptyValues(first: unknown, second: unknown, collator: Intl.Collator): number {
  if (typeof first === 'number' && typeof second === 'number') {
    return first - second;
  }
  if (first instanceof Date && second instanceof Date) {
    return first.getTime() - second.getTime();
  }
  if (typeof first === 'boolean' && typeof second === 'boolean') {
    return Number(first) - Number(second);
  }
  return collator.compare(String(first), String(second));
}

function createRowComparator<T extends object>(
  column: DataTableColumn<T>,
  direction: DataTableSortDirection,
  locale?: string,
): (first: T, second: T) => number {
  const multiplier = direction === 'ascending' ? 1 : -1;

  if (column.compare) {
    const customCompare = column.compare;
    return (first, second) => customCompare(first, second) * multiplier;
  }

  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });

  return (first, second) => {
    const firstValue = readComparableValue(column, first);
    const secondValue = readComparableValue(column, second);
    const firstEmpty = isEmptySortValue(firstValue);
    const secondEmpty = isEmptySortValue(secondValue);

    if (firstEmpty && secondEmpty) {
      return 0;
    }
    if (firstEmpty) {
      return 1;
    }
    if (secondEmpty) {
      return -1;
    }

    return compareNonEmptyValues(firstValue, secondValue, collator) * multiplier;
  };
}

export function sortRows<T extends object>(
  rows: readonly T[],
  column: DataTableColumn<T> | undefined,
  sort: DataTableSort | undefined,
  locale?: string,
): readonly T[] {
  if (!sort || !column || rows.length <= 1) {
    return rows;
  }

  const comparator = createRowComparator(column, sort.direction, locale);
  const sorted = [...rows];
  sorted.sort(comparator);
  return sorted;
}

function resolveActiveSort(
  isControlledSort: boolean,
  isClientSort: boolean,
  sort: DataTableSort | undefined,
  internalSort: DataTableSort | undefined,
): DataTableSort | undefined {
  if (isControlledSort) {
    return sort;
  }
  return isClientSort ? internalSort : undefined;
}

export function useDataTableSorting<T extends object>({
  rows,
  orderedColumns,
  sort,
  onSortChange,
  sortMode,
  defaultSort,
  getSubRows,
  locale,
}: {
  rows: readonly T[];
  orderedColumns: ReadonlyArray<ResolvedColumn<T>>;
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  sortMode: DataTableSortMode;
  defaultSort?: DataTableSort;
  getSubRows?: (row: T) => readonly T[] | undefined;
  locale?: string;
}) {
  const [internalSort, setInternalSort] = useState<DataTableSort | undefined>(defaultSort);
  const isControlledSort = onSortChange !== undefined;
  const isClientSort = !isControlledSort && (sortMode === 'client' || defaultSort !== undefined);
  const activeSort = resolveActiveSort(isControlledSort, isClientSort, sort, internalSort);

  const activeSortColumn = useMemo(
    () =>
      activeSort
        ? orderedColumns.find((entry) => entry.id === activeSort.column)?.column
        : undefined,
    [activeSort, orderedColumns],
  );

  const sortedRows = useMemo(
    () =>
      isClientSort && activeSort && activeSortColumn
        ? sortRows(rows, activeSortColumn, activeSort, locale)
        : rows,
    [isClientSort, activeSort, activeSortColumn, rows, locale],
  );

  const sortedGetSubRows = useMemo(() => {
    if (!getSubRows || !isClientSort || !activeSort || !activeSortColumn) {
      return getSubRows;
    }
    return (row: T) => {
      const subRows = getSubRows(row);
      return subRows && subRows.length > 1
        ? sortRows(subRows, activeSortColumn, activeSort, locale)
        : subRows;
    };
  }, [getSubRows, isClientSort, activeSort, activeSortColumn, locale]);

  const handleSortActivate = useCallback(
    (id: string) => {
      if (isControlledSort) {
        onSortChange(nextSortState(id, sort));
        return;
      }
      if (isClientSort) {
        setInternalSort((current) => nextSortState(id, current));
      }
    },
    [isControlledSort, isClientSort, onSortChange, sort],
  );

  return {
    activeSort,
    canSort: isControlledSort || isClientSort,
    sortedRows,
    sortedGetSubRows,
    handleSortActivate,
  };
}
