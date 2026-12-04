import type { Key, ReactNode } from 'react';
import { TbArrowDown, TbArrowUp, TbArrowsSort } from '../icons';
import { joinClassNames } from '../internal/classNames';
import { Table, type TableProps } from './Table';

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
 * `rows` yourself.
 *
 * @intent data table, sortable table, rows and columns
 */
export function DataTable<T extends object>({
  rows,
  columns,
  getRowKey = (row, index) => (row as { id?: Key }).id ?? index,
  empty,
  sort,
  onSortChange,
  ...tableProps
}: DataTableProps<T>) {
  if (rows.length === 0 && empty !== undefined) {
    return <>{empty}</>;
  }

  const visible = (columns ?? inferColumns(rows)).filter((column) => !column.hidden);

  return (
    <Table
      {...tableProps}
      wrapperClassName={joinClassNames('data-table-frame', tableProps.wrapperClassName)}
    >
      <thead>
        <tr>
          {visible.map((column, index) => (
            <HeaderCell
              key={columnId(column, index)}
              column={column}
              id={columnId(column, index)}
              onSortChange={onSortChange}
              sort={sort}
            />
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={getRowKey(row, rowIndex)}>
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
      </tbody>
    </Table>
  );
}
