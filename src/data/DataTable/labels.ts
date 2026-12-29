export interface DataTableLabels {
  /** Accessible name for a row's expand button. Defaults to `"Expand row"`. */
  expandRow: string;
  /** Accessible name for a row's collapse button. Defaults to `"Collapse row"`. */
  collapseRow: string;
  /** Default empty message when `rows` is empty and `empty` is omitted. Defaults to `"No data"`. */
  empty: string;
  /** Accessible name for a sortable column header button. Defaults to `(column) => \`Sort by \${column}\``. */
  sortBy: (column: string) => string;
  /** Accessible name for moving a reorderable column left. Defaults to `(column) => \`Move \${column} left\``. */
  moveColumnLeft: (column: string) => string;
  /** Accessible name for moving a reorderable column right. Defaults to `(column) => \`Move \${column} right\``. */
  moveColumnRight: (column: string) => string;
  /** Live-region announcement after a column moves. Defaults to `(column, position, total) => \`\${column} moved to position \${position} of \${total}\``. */
  columnMoved: (column: string, position: number, total: number) => string;
}

export const DEFAULT_DATA_TABLE_LABELS: DataTableLabels = {
  expandRow: 'Expand row',
  collapseRow: 'Collapse row',
  empty: 'No data',
  sortBy: (column) => `Sort by ${column}`,
  moveColumnLeft: (column) => `Move ${column} left`,
  moveColumnRight: (column) => `Move ${column} right`,
  columnMoved: (column, position, total) => `${column} moved to position ${position} of ${total}`,
};

export function resolveDataTableLabels(labels?: Partial<DataTableLabels>): DataTableLabels {
  if (!labels) {
    return DEFAULT_DATA_TABLE_LABELS;
  }
  const merged: DataTableLabels = { ...DEFAULT_DATA_TABLE_LABELS };
  for (const key of Object.keys(DEFAULT_DATA_TABLE_LABELS) as Array<keyof DataTableLabels>) {
    const value = labels[key];
    if (value !== undefined) {
      Object.assign(merged, { [key]: value });
    }
  }
  return merged;
}
