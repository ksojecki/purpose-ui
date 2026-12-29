import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
  /** Property read from each row. Omit it for computed columns and give `id` and `render` instead. */
  key?: keyof T & string;
  /** Identifies a column without `key`. */
  id?: string;
  /** Header content. Wins over `getHeader` and the humanised `key`. */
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
  /** Makes the header a sort button when `onSortChange`, `defaultSort`, or `sortMode="client"` is set. */
  sortable?: boolean;
  /** Custom comparator for client-side sorting. Receives two rows and returns negative, zero, or positive. */
  compare?: (first: T, second: T) => number;
  /** Extracts the comparable value for client-side sorting. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
  /**
   * Whether this column can be moved when `onColumnOrderChange` is set. Set `false` to pin it.
   *
   * @default true
   */
  reorderable?: boolean;
}

export function humaniseKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/^./, (first) => first.toUpperCase());
}

export function getColumnId<T>(column: DataTableColumn<T>, index: number): string {
  if (column.id !== undefined) {
    return column.id;
  }
  if (column.key !== undefined) {
    return column.key;
  }
  return String(index);
}

interface KeySummary {
  hasValue: boolean;
  allNumbers: boolean;
  allDates: boolean;
  hasNested: boolean;
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

function isNestedValue(value: unknown): boolean {
  return typeof value === 'object' && value !== null && !(value instanceof Date);
}

function updateKeySummary(summary: KeySummary, value: unknown): void {
  if (summary.hasNested || value === null || value === undefined || value === '') {
    return;
  }
  if (isNestedValue(value)) {
    summary.hasNested = true;
    return;
  }
  summary.hasValue = true;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    summary.allNumbers = false;
  }
  if (!isValidDate(value)) {
    summary.allDates = false;
  }
}

function summarizeRowKeys<T extends object>(rows: readonly T[]): Map<string, KeySummary> {
  const summaries = new Map<string, KeySummary>();

  for (const row of rows) {
    const record = row as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      let summary = summaries.get(key);
      if (!summary) {
        summary = { hasValue: false, allNumbers: true, allDates: true, hasNested: false };
        summaries.set(key, summary);
      }
      updateKeySummary(summary, record[key]);
    }
  }

  return summaries;
}

function formatInferredNumber(value: unknown, formatter: Intl.NumberFormat): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return formatter.format(value);
  }
  return String(value);
}

function formatInferredDate(value: unknown, formatter: Intl.DateTimeFormat): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  if (isValidDate(value)) {
    return formatter.format(value);
  }
  return String(value);
}

export function inferColumns<T extends object>(
  rows: readonly T[],
  locale?: string,
): Array<DataTableColumn<T>> {
  if (rows.length === 0) {
    return [];
  }

  const summaries = summarizeRowKeys(rows);
  let numberFormatter: Intl.NumberFormat | undefined;
  let dateFormatter: Intl.DateTimeFormat | undefined;
  const columns: Array<DataTableColumn<T>> = [];

  for (const [key, summary] of summaries) {
    if (summary.hasNested) {
      continue;
    }
    const typedKey = key as keyof T & string;

    if (summary.hasValue && summary.allNumbers) {
      numberFormatter ??= new Intl.NumberFormat(locale);
      const formatter = numberFormatter;
      columns.push({
        key: typedKey,
        kind: 'number',
        format: (value) => formatInferredNumber(value, formatter),
      });
      continue;
    }

    if (summary.hasValue && summary.allDates) {
      dateFormatter ??= new Intl.DateTimeFormat(locale);
      const formatter = dateFormatter;
      columns.push({
        key: typedKey,
        format: (value) => formatInferredDate(value, formatter),
      });
      continue;
    }

    columns.push({ key: typedKey });
  }

  return columns;
}

export function resolveHeaderNode<T>(
  column: DataTableColumn<T>,
  getHeader?: (column: DataTableColumn<T>) => ReactNode,
): ReactNode {
  if (column.header !== undefined) {
    return column.header;
  }
  if (getHeader) {
    const customHeader = getHeader(column);
    if (customHeader !== undefined) {
      return customHeader;
    }
  }
  if (column.key) {
    return humaniseKey(column.key);
  }
  return null;
}

export function resolveHeaderText<T>(
  column: DataTableColumn<T>,
  headerNode: ReactNode,
  fallbackId: string,
): string {
  if (typeof headerNode === 'string' || typeof headerNode === 'number') {
    return String(headerNode);
  }
  if (column.key) {
    return humaniseKey(column.key);
  }
  return fallbackId;
}

export function resolveCellContent<T extends object>(
  column: DataTableColumn<T>,
  row: T,
): ReactNode {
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
