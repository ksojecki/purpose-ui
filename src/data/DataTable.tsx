import type { Key, ReactNode } from 'react';
import { TbArrowDown, TbArrowUp, TbArrowsSort } from 'react-icons/tb';
import { joinClassNames } from '../internal/classNames';
import {
  TreeCell,
  resolveDataTableLabels,
  useTreeExpansion,
  type DataTableDefaultExpanded,
  type DataTableLabels,
  type FlattenedTreeRow,
} from './DataTable/treeRows';
import { Table, type TableProps } from './Table';

export type { DataTableDefaultExpanded, DataTableLabels };

export interface DataTableColumn<T> {
  /** Property read from each row. Omit it for computed columns and give `id` and `render` instead. */
  key?: keyof T & string;
  /** Identifies a column without `key`. */
  id?: string;
  /** Header content. Defaults to the humanised `key`. */
  header?: ReactNode;
  /** `number` right-aligns the column with tabular, non-wrapping figures. */
  kind?: 'text' | 'number';
  /** Formats the raw property value. */
  format?: (value: T[keyof T], row: T) => ReactNode;
  /** Renders the whole cell content from the row; wins over `format`. */
  render?: (row: T) => ReactNode;
  className?: string;
  /** Hides the header visually but keeps it for screen readers, for action columns. */
  srOnlyHeader?: boolean;
  hidden?: boolean;
  /** Makes the header a sort button when the table has `onSortChange`. */
  sortable?: boolean;
}

export type DataTableSortDirection = 'ascending' | 'descending';

export interface DataTableSort {
  /** The column's `id`, or its `key` when it has no `id`. */
  column: string;
  direction: DataTableSortDirection;
}

export interface DataTableProps<T extends object> extends Omit<TableProps, 'children'> {
  rows: readonly T[];
  /** One column per property of the first row when omitted. */
  columns?: ReadonlyArray<DataTableColumn<T>>;
  /**
   * Defaults to `row.id`, then the row index.
   *
   * @default (row, index) => row.id ?? index
   */
  getRowKey?: (row: T, index: number) => Key;
  /** Rendered instead of the table when there are no rows. */
  empty?: ReactNode;
  /** The sorted column. `DataTable` does not reorder `rows`; pass them in this order. */
  sort?: DataTableSort;
  /** Called with the new sort when a `sortable` header is activated. */
  onSortChange?: (sort: DataTableSort) => void;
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
  /** Overrides built-in accessible labels (such as tree expand and collapse buttons). */
  labels?: Partial<DataTableLabels>;
}

const NUMBER_CELL = 'whitespace-nowrap text-right tabular-nums';

const humanise = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/^./, (first) => first.toUpperCase());

const columnId = <T,>(column: DataTableColumn<T>, index: number) =>
  column.id ?? column.key ?? String(index);

function inferColumns<T extends object>(rows: readonly T[]): Array<DataTableColumn<T>> {
  return rows[0] ? (Object.keys(rows[0]) as Array<keyof T & string>).map((key) => ({ key })) : [];
}

function headerContent<T>(column: DataTableColumn<T>): ReactNode {
  const header = column.header ?? (column.key ? humanise(column.key) : null);
  return column.srOnlyHeader ? <span className="sr-only">{header}</span> : header;
}

const nextSort = (id: string, sort?: DataTableSort): DataTableSort => ({
  column: id,
  direction: sort?.column === id && sort.direction === 'ascending' ? 'descending' : 'ascending',
});

const SORT_ICONS = { ascending: TbArrowUp, descending: TbArrowDown };

interface HeaderCellProps<T> {
  column: DataTableColumn<T>;
  id: string;
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
}

function HeaderCell<T>({ column, id, sort, onSortChange }: HeaderCellProps<T>) {
  const direction = sort?.column === id ? sort.direction : undefined;
  const content = headerContent(column);
  const SortIcon = direction ? SORT_ICONS[direction] : TbArrowsSort;
  return (
    <th
      aria-sort={direction}
      className={joinClassNames(
        column.kind === 'number' ? 'text-right' : undefined,
        column.className,
      )}
    >
      {column.sortable && onSortChange ? (
        <button
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm font-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={() => onSortChange(nextSort(id, sort))}
          type="button"
        >
          {content}
          <SortIcon aria-hidden className={direction ? undefined : 'opacity-50'} />
        </button>
      ) : (
        content
      )}
    </th>
  );
}

function cellContent<T extends object>(column: DataTableColumn<T>, row: T): ReactNode {
  if (column.render) {
    return column.render(row);
  }
  if (!column.key) {
    return null;
  }
  const value = row[column.key];
  if (column.format) {
    return column.format(value, row);
  }
  return value === null || value === undefined ? '' : String(value);
}

function defaultRowKey<T extends object>(row: T, index: number): Key {
  const rowWithId = row as { id?: Key };
  return rowWithId.id ?? index;
}

function TreeBodyRows<T extends object>({
  treeRows,
  visible,
  labels,
  onToggle,
}: {
  treeRows: ReadonlyArray<FlattenedTreeRow<T>>;
  visible: ReadonlyArray<DataTableColumn<T>>;
  labels: DataTableLabels;
  onToggle: (key: Key) => void;
}) {
  const hasRootBranches = treeRows.some((item) => item.depth === 0 && item.hasChildren);

  return (
    <>
      {treeRows.map((item) => {
        const rowClassName = joinClassNames(
          item.hasChildren && item.isExpanded ? 'bg-primary/[0.06]' : undefined,
          item.depth > 0 ? 'text-base-content/80' : undefined,
        );

        return (
          <tr
            aria-level={item.depth + 1}
            className={rowClassName}
            data-depth={item.depth}
            key={item.key}
          >
            {visible.map((column, index) => {
              const content = cellContent(column, item.row);
              return (
                <td
                  key={columnId(column, index)}
                  className={joinClassNames(
                    column.kind === 'number' ? NUMBER_CELL : undefined,
                    column.className,
                  )}
                >
                  {index === 0 ? (
                    <TreeCell
                      hasRootBranches={hasRootBranches}
                      item={item}
                      labels={labels}
                      onToggle={onToggle}
                    >
                      {content}
                    </TreeCell>
                  ) : (
                    content
                  )}
                </td>
              );
            })}
          </tr>
        );
      })}
    </>
  );
}

function FlatBodyRows<T extends object>({
  rows,
  visible,
  getRowKey,
}: {
  rows: readonly T[];
  visible: ReadonlyArray<DataTableColumn<T>>;
  getRowKey?: (row: T, index: number) => Key;
}) {
  const resolveKey = getRowKey ?? defaultRowKey;

  return (
    <>
      {rows.map((row, rowIndex) => (
        <tr key={resolveKey(row, rowIndex)}>
          {visible.map((column, index) => (
            <td
              key={columnId(column, index)}
              className={joinClassNames(
                column.kind === 'number' ? NUMBER_CELL : undefined,
                column.className,
              )}
            >
              {cellContent(column, row)}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/**
 * Table driven by plain objects: pass `rows` and optional `columns`, not markup.
 *
 * @example
 * ```tsx
 * <DataTable
 *   columns={[
 *     { key: 'name' },
 *     { key: 'quantity', kind: 'number' },
 *     { id: 'status', header: 'Status', render: (row) => <Badge purpose="success">{row.status}</Badge> },
 *   ]}
 *   empty="No items."
 *   label="Items"
 *   rows={items}
 * />
 * ```
 *
 * Sorting is controlled: mark columns `sortable`, pass `sort` and `onSortChange`, and order
 * `rows` yourself. Pass `getSubRows` for expandable tree rows.
 *
 * @intent data table, sortable table, tree table, rows and columns
 */
export function DataTable<T extends object>({
  rows,
  columns,
  getRowKey,
  empty,
  sort,
  onSortChange,
  getSubRows,
  expanded,
  onExpandedChange,
  defaultExpanded = 'none',
  hideHeader = false,
  labels,
  ...tableProps
}: DataTableProps<T>) {
  const { treeRows, toggleRow } = useTreeExpansion({
    rows,
    getSubRows,
    getRowKey,
    expanded,
    onExpandedChange,
    defaultExpanded,
  });

  if (rows.length === 0 && empty !== undefined) {
    return <>{empty}</>;
  }

  const visible = (columns ?? inferColumns(rows)).filter((column) => !column.hidden);
  const resolvedLabels = resolveDataTableLabels(labels);

  return (
    <Table
      {...tableProps}
      wrapperClassName={joinClassNames('data-table-frame', tableProps.wrapperClassName)}
    >
      <thead className={hideHeader ? 'sr-only' : undefined}>
        <tr>
          {visible.map((column, index) => (
            <HeaderCell
              key={columnId(column, index)}
              column={column}
              id={columnId(column, index)}
              onSortChange={hideHeader ? undefined : onSortChange}
              sort={sort}
            />
          ))}
        </tr>
      </thead>
      <tbody>
        {treeRows ? (
          <TreeBodyRows
            labels={resolvedLabels}
            onToggle={toggleRow}
            treeRows={treeRows}
            visible={visible}
          />
        ) : (
          <FlatBodyRows getRowKey={getRowKey} rows={rows} visible={visible} />
        )}
      </tbody>
    </Table>
  );
}
