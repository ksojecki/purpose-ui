import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type Key,
  type ReactNode,
} from 'react';
import { joinClassNames } from '../internal/classNames';
import { DataTableBody } from './DataTable/BodyRows';
import { DataTableHead } from './DataTable/HeaderCell';
import { resolveOrderedColumns, useColumnReordering } from './DataTable/columnOrder';
import { inferColumns, type DataTableColumn } from './DataTable/columns';
import { resolveDataTableLabels, type DataTableLabels } from './DataTable/labels';
import {
  useDataTableSorting,
  type DataTableSort,
  type DataTableSortDirection,
  type DataTableSortMode,
} from './DataTable/sorting';
import { useTreeExpansion, type DataTableDefaultExpanded } from './DataTable/treeRows';
import { useVirtualRowWindow } from './DataTable/virtualRows';
import type { TableProps } from './Table';
import { TableShell } from './tableShell';

export type {
  DataTableColumn,
  DataTableDefaultExpanded,
  DataTableLabels,
  DataTableSort,
  DataTableSortDirection,
  DataTableSortMode,
};

export type DataTableScrollMode = 'none' | 'vertical';

export interface DataTableProps<T extends object> extends Omit<TableProps, 'children'> {
  rows: readonly T[];
  /** Explicit column definitions. When omitted, columns are inferred across all rows. */
  columns?: ReadonlyArray<DataTableColumn<T>>;
  /** Maps columns without an explicit `header` to translated header content. */
  getHeader?: (column: DataTableColumn<T>) => ReactNode;
  /**
   * BCP 47 locale for inferred number/date formatting and client-side string sorting.
   * Falls back to the nearest ancestor `lang` attribute, then the runtime locale.
   */
  locale?: string;
  /**
   * Defaults to `row.id`, then the row index.
   *
   * @default (row, index) => row.id ?? index
   */
  getRowKey?: (row: T, index: number) => Key;
  /** Rendered instead of the table when there are no rows. Defaults to `labels.empty`. */
  empty?: ReactNode;
  /** The sorted column in controlled mode. `DataTable` does not reorder `rows` when `onSortChange` is set. */
  sort?: DataTableSort;
  /** Called with the new sort when a `sortable` header is activated (controlled sorting). */
  onSortChange?: (sort: DataTableSort) => void;
  /**
   * Enables uncontrolled client-side sorting when set to `'client'` without `onSortChange`.
   *
   * @default 'controlled'
   */
  sortMode?: DataTableSortMode;
  /** Initial sort state for uncontrolled client-side sorting when `onSortChange` is omitted. */
  defaultSort?: DataTableSort;
  /**
   * Vertical scrolling mode. `'vertical'` caps wrapper height, pins the header, and virtualises body rows.
   *
   * @default 'none'
   */
  scroll?: DataTableScrollMode;
  /**
   * Maximum height of the scrolling wrapper when `scroll="vertical"`.
   *
   * @default '24rem'
   */
  maxHeight?: number | string;
  /** Controlled order of visible column ids. Unlisted columns stay after listed ones. */
  columnOrder?: readonly string[];
  /** Called with the next column id order when a column is moved. Without it, reordering is disabled. */
  onColumnOrderChange?: (order: string[]) => void;
  /** Returns child rows for a tree table. Omit for flat tables. */
  getSubRows?: (row: T) => readonly T[] | undefined;
  /** Controlled set of expanded row keys when `getSubRows` is set. */
  expanded?: ReadonlySet<Key>;
  /** Called with the next set of expanded row keys when a tree row is toggled. */
  onExpandedChange?: (expanded: ReadonlySet<Key>) => void;
  /**
   * Initial expanded rows when `expanded` is omitted.
   *
   * @default 'none'
   */
  defaultExpanded?: DataTableDefaultExpanded;
  /**
   * Hides the table header row visually while keeping column headers for screen readers.
   *
   * @default false
   */
  hideHeader?: boolean;
  /** Overrides built-in accessible and visible labels. */
  labels?: Partial<DataTableLabels>;
}

function resolveMaxHeightStyle(
  isVerticalScroll: boolean,
  maxHeight: number | string,
): CSSProperties | undefined {
  if (!isVerticalScroll) {
    return undefined;
  }
  return { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight };
}

function renderEmptyState(empty: ReactNode | undefined, fallbackLabel: string): ReactNode {
  if (empty !== undefined) {
    return <>{empty}</>;
  }
  return <p className="py-6 text-center text-sm text-base-content/60">{fallbackLabel}</p>;
}

function resolveDataTableDefaults<T extends object>(props: DataTableProps<T>) {
  return {
    tableSize: props.tableSize ?? 'sm',
    zebra: props.zebra ?? false,
    maxHeight: props.maxHeight ?? '24rem',
    sortMode: props.sortMode ?? 'controlled',
    defaultExpanded: props.defaultExpanded ?? 'none',
    hideHeader: props.hideHeader ?? false,
    isVerticalScroll: props.scroll === 'vertical',
  };
}

function useDataTableState<T extends object>(props: DataTableProps<T>) {
  const defaults = resolveDataTableDefaults(props);
  const [ancestorLang, setAncestorLang] = useState<string>();
  const resolvedLocale = props.locale ?? ancestorLang;
  const resolvedLabels = useMemo(() => resolveDataTableLabels(props.labels), [props.labels]);

  const orderedColumns = useMemo(() => {
    const baseColumns = props.columns ?? inferColumns(props.rows, resolvedLocale);
    return resolveOrderedColumns(baseColumns, props.columnOrder);
  }, [props.columns, props.rows, resolvedLocale, props.columnOrder]);

  const sorting = useDataTableSorting({
    rows: props.rows,
    orderedColumns,
    sort: props.sort,
    onSortChange: props.onSortChange,
    sortMode: defaults.sortMode,
    defaultSort: props.defaultSort,
    getSubRows: props.getSubRows,
    locale: resolvedLocale,
  });

  const { treeRows, toggleRow } = useTreeExpansion({
    rows: sorting.sortedRows,
    getSubRows: sorting.sortedGetSubRows,
    getRowKey: props.getRowKey,
    expanded: props.expanded,
    onExpandedChange: props.onExpandedChange,
    defaultExpanded: defaults.defaultExpanded,
  });

  const totalRows = treeRows ? treeRows.length : sorting.sortedRows.length;
  const {
    window: virtualWindow,
    scrollContainerRef,
    onScroll,
  } = useVirtualRowWindow({
    enabled: defaults.isVerticalScroll,
    totalRows,
    tableSize: defaults.tableSize,
    maxHeight: defaults.maxHeight,
  });

  const reordering = useColumnReordering({
    orderedColumns,
    getHeader: props.getHeader,
    labels: resolvedLabels,
    onColumnOrderChange: props.onColumnOrderChange,
  });

  const handleWrapperRef = useCallback(
    (element: HTMLDivElement | null) => {
      scrollContainerRef(element);
      if (element && props.locale === undefined) {
        const lang = element.closest('[lang]')?.getAttribute('lang')?.trim();
        setAncestorLang(lang || undefined);
      }
    },
    [scrollContainerRef, props.locale],
  );

  const reorderingEnabled = !defaults.hideHeader && props.onColumnOrderChange !== undefined;
  const onSortActivate =
    !defaults.hideHeader && sorting.canSort ? sorting.handleSortActivate : undefined;

  return {
    tableSize: defaults.tableSize,
    zebra: defaults.zebra,
    isVerticalScroll: defaults.isVerticalScroll,
    resolvedLabels,
    orderedColumns,
    sorting,
    treeRows,
    toggleRow,
    virtualWindow,
    reordering,
    handleWrapperRef,
    reorderingEnabled,
    onSortActivate,
    ariaRowCount: defaults.isVerticalScroll ? totalRows + 1 : undefined,
    onWrapperScroll: defaults.isVerticalScroll ? onScroll : undefined,
    wrapperStyle: resolveMaxHeightStyle(defaults.isVerticalScroll, defaults.maxHeight),
  };
}

/**
 * Table driven by plain objects: pass `rows` and optional `columns`, not markup.
 *
 * @example
 * ```tsx
 * <DataTable
 *   columns={[
 *     { key: 'name', sortable: true },
 *     { key: 'quantity', kind: 'number', sortable: true },
 *     { id: 'status', header: 'Status', render: (row) => <Badge purpose="success">{row.status}</Badge> },
 *   ]}
 *   empty="No items."
 *   label="Items"
 *   rows={items}
 *   sortMode="client"
 * />
 * ```
 *
 * Supports multi-row column inference, prop-based header and label translations, vertical scrolling
 * with fixed-height row virtualisation, controlled column reordering, controlled or uncontrolled
 * sorting, and expandable tree rows via `getSubRows`.
 *
 * @intent data table, sortable table, virtualised table, tree table, rows and columns
 */
export function DataTable<T extends object>(props: DataTableProps<T>) {
  const {
    rows,
    columns: _columns,
    getHeader,
    locale: _locale,
    getRowKey,
    empty,
    sort: _sort,
    onSortChange: _onSortChange,
    sortMode: _sortMode = 'controlled',
    defaultSort: _defaultSort,
    scroll: _scroll = 'none',
    maxHeight: _maxHeight = '24rem',
    columnOrder: _columnOrder,
    onColumnOrderChange: _onColumnOrderChange,
    getSubRows: _getSubRows,
    expanded: _expanded,
    onExpandedChange: _onExpandedChange,
    defaultExpanded: _defaultExpanded = 'none',
    hideHeader = false,
    labels: _labels,
    tableSize: _tableSize,
    zebra: _zebra,
    wrapperClassName,
    ...tableProps
  } = props;
  const state = useDataTableState(props);

  if (rows.length === 0) {
    return renderEmptyState(empty, state.resolvedLabels.empty);
  }

  return (
    <>
      <TableShell
        {...tableProps}
        aria-rowcount={state.ariaRowCount}
        onWrapperScroll={state.onWrapperScroll}
        stickyHeader={state.isVerticalScroll}
        tableSize={state.tableSize}
        wrapperClassName={joinClassNames('data-table-frame', wrapperClassName)}
        wrapperRef={state.handleWrapperRef}
        wrapperStyle={state.wrapperStyle}
        zebra={state.zebra}
      >
        <DataTableHead
          getHeader={getHeader}
          hideHeader={hideHeader}
          isVerticalScroll={state.isVerticalScroll}
          labels={state.resolvedLabels}
          onSortActivate={state.onSortActivate}
          orderedColumns={state.orderedColumns}
          reordering={state.reordering}
          reorderingEnabled={state.reorderingEnabled}
          sort={state.sorting.activeSort}
        />
        <DataTableBody
          getRowKey={getRowKey}
          labels={state.resolvedLabels}
          onToggle={state.toggleRow}
          rows={state.sorting.sortedRows}
          treeRows={state.treeRows}
          virtualised={state.isVerticalScroll}
          virtualWindow={state.virtualWindow}
          visible={state.orderedColumns}
          zebra={state.zebra}
        />
      </TableShell>
      {state.reorderingEnabled ? (
        <div aria-atomic="true" aria-live="polite" className="sr-only">
          {state.reordering.liveAnnouncement}
        </div>
      ) : null}
    </>
  );
}
