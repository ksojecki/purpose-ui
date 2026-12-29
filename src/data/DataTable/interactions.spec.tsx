import { readFileSync } from 'node:fs';
import { fireEvent, screen, within } from '@testing-library/react';
import { render } from '../../internal/renderWithIcons';
import { DataTable, type DataTableColumn } from '../DataTable';

interface Row {
  id: number;
  accountName: string;
  balance: number;
}

const rows: Row[] = [
  { id: 1, accountName: 'Main', balance: 12 },
  { id: 2, accountName: 'Savings', balance: 340 },
];

describe('DataTable scrolling and virtualisation', () => {
  it('renders all rows without sticky header in default scroll="none" mode', () => {
    render(<DataTable aria-label="Accounts" label="Accounts" rows={rows} />);

    const table = screen.getByRole('table', { name: 'Accounts' });
    expect(table).not.toHaveClass('table-pin-rows');
    expect(table).not.toHaveAttribute('aria-rowcount');
    expect(screen.getAllByRole('row')).toHaveLength(3);
  });

  it('virtualises 100,000 rows in scroll="vertical" mode and updates on scroll', () => {
    const largeRows = Array.from({ length: 100_000 }, (_, index) => ({
      id: index + 1,
      name: `Row ${index + 1}`,
      value: index * 10,
    }));

    render(
      <DataTable
        aria-label="Large table"
        columns={[{ key: 'id', kind: 'number' }, { key: 'name' }, { key: 'value', kind: 'number' }]}
        label="Large table"
        maxHeight={360}
        rows={largeRows}
        scroll="vertical"
        tableSize="sm"
      />,
    );

    const region = screen.getByRole('region', { name: 'Large table' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region.style.maxHeight).toBe('360px');

    const table = within(region).getByRole('table', { name: 'Large table' });
    expect(table).toHaveClass('table-pin-rows');
    expect(table).toHaveAttribute('aria-rowcount', '100001');

    const initialRows = within(table).getAllByRole('row');
    expect(initialRows.length).toBeLessThan(30);
    expect(initialRows[0]).toHaveAttribute('aria-rowindex', '1');
    expect(initialRows[1]).toHaveAttribute('aria-rowindex', '2');
    expect(screen.getByText('Row 1')).toBeInTheDocument();
    expect(screen.queryByText('Row 50000')).toBeNull();

    Object.defineProperty(region, 'scrollTop', { value: 36 * 50_000, configurable: true });
    fireEvent.scroll(region);

    expect(screen.getByText('Row 50001')).toBeInTheDocument();
    expect(screen.queryByText('Row 1')).toBeNull();
    const scrolledRows = within(table).getAllByRole('row');
    expect(scrolledRows.length).toBeLessThan(35);
    expect(
      scrolledRows.some((row) => row.getAttribute('aria-rowindex') === String(50_000 + 2)),
    ).toBe(true);
  });

  it('defines sticky header surface and spacer row rules in theme.css', () => {
    const css = readFileSync('theme.css', 'utf8');
    expect(css).toContain('.table.table-pin-rows :where(thead th)');
    expect(css).toContain('background-color: var(--color-base-100);');
    expect(css).toContain('.table :where(tbody tr.data-table-spacer)');
  });
});

describe('DataTable column reordering', () => {
  const reorderColumns: Array<DataTableColumn<Row>> = [
    { key: 'id', header: 'ID', reorderable: false },
    { key: 'accountName', header: 'Account' },
    { key: 'balance', header: 'Balance', kind: 'number' },
  ];

  it('disables reordering controls when onColumnOrderChange is omitted', () => {
    render(
      <DataTable
        aria-label="Accounts"
        columnOrder={['balance', 'accountName', 'id']}
        columns={reorderColumns}
        rows={rows}
      />,
    );

    expect(screen.queryByRole('button', { name: /Move / })).toBeNull();
    for (const header of screen.getAllByRole('columnheader')) {
      expect(header).not.toHaveAttribute('draggable');
    }
  });

  it('reorders columns via keyboard buttons, respects pinned columns, and announces moves', () => {
    const onColumnOrderChange = vi.fn<(order: string[]) => void>();
    const { container } = render(
      <DataTable
        aria-label="Accounts"
        columnOrder={['id', 'accountName', 'balance']}
        columns={reorderColumns}
        onColumnOrderChange={onColumnOrderChange}
        rows={rows}
      />,
    );

    const idHeader = screen.getByRole('columnheader', { name: 'ID' });
    expect(idHeader).not.toHaveAttribute('draggable');
    expect(within(idHeader).queryAllByRole('button')).toEqual([]);

    expect(screen.getByRole('button', { name: 'Move Account left' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move Account right' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Move Balance left' }));

    expect(onColumnOrderChange).toHaveBeenCalledWith(['id', 'balance', 'accountName']);
    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toBe('Balance moved to position 2 of 3');
  });

  it('reorders columns via pointer drag-and-drop', () => {
    const onColumnOrderChange = vi.fn<(order: string[]) => void>();
    render(
      <DataTable
        aria-label="Accounts"
        columns={[
          { key: 'id', header: 'ID' },
          { key: 'accountName', header: 'Account' },
          { key: 'balance', header: 'Balance', kind: 'number' },
        ]}
        onColumnOrderChange={onColumnOrderChange}
        rows={rows}
      />,
    );

    const idHeader = screen.getByRole('columnheader', { name: /ID/ });
    const balanceHeader = screen.getByRole('columnheader', { name: /Balance/ });

    const dataTransfer = {
      effectAllowed: 'move',
      dropEffect: 'move',
      setData: vi.fn<() => void>(),
    };

    fireEvent.dragStart(balanceHeader, { dataTransfer });
    fireEvent.dragOver(idHeader, { dataTransfer });
    fireEvent.drop(idHeader, { dataTransfer });
    fireEvent.dragEnd(balanceHeader);

    expect(onColumnOrderChange).toHaveBeenCalledWith(['balance', 'id', 'accountName']);
  });
});

describe('DataTable tree rows', () => {
  interface TreeRow {
    id: string;
    name: string;
    amount: string;
    children?: TreeRow[];
  }

  const treeRows: TreeRow[] = [
    { id: 'flour', name: 'Flour', amount: '160 g' },
    {
      id: 'cream',
      name: 'Vanilla cream',
      amount: '80 g',
      children: [
        { id: 'milk', name: 'Milk', amount: '64 ml' },
        {
          id: 'syrup',
          name: 'Vanilla syrup',
          amount: '16 g',
          children: [{ id: 'pod', name: 'Vanilla pod', amount: '1 pcs' }],
        },
      ],
    },
  ];

  const treeColumns: Array<DataTableColumn<TreeRow>> = [
    { key: 'name', header: 'Ingredient' },
    { key: 'amount', header: 'Amount', kind: 'number' },
  ];

  it('collapses child rows by default and expands them when toggled', () => {
    render(
      <DataTable
        aria-label="Ingredients"
        columns={treeColumns}
        getSubRows={(row) => row.children}
        rows={treeRows}
      />,
    );

    expect(screen.getByText('Flour')).toBeInTheDocument();
    expect(screen.getByText('Vanilla cream')).toBeInTheDocument();
    expect(screen.queryByText('Milk')).toBeNull();

    const expandButton = screen.getByRole('button', { name: 'Expand row' });
    expect(expandButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(expandButton);

    expect(screen.getByText('Milk')).toBeInTheDocument();
    expect(screen.getByText('Vanilla syrup')).toBeInTheDocument();
    expect(screen.queryByText('Vanilla pod')).toBeNull();
    expect(screen.getByRole('button', { name: 'Collapse row' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('expands every level with defaultExpanded="all" and sets aria-level', () => {
    render(
      <DataTable
        aria-label="Ingredients"
        columns={treeColumns}
        defaultExpanded="all"
        getSubRows={(row) => row.children}
        rows={treeRows}
      />,
    );

    expect(screen.getByText('Vanilla pod')).toBeInTheDocument();
    const bodyRows = screen.getAllByRole('row').slice(1);
    expect(bodyRows.map((row) => row.getAttribute('aria-level'))).toEqual([
      '1',
      '1',
      '2',
      '2',
      '3',
    ]);
  });

  it('supports controlled expanded state and custom labels', () => {
    const onExpandedChange = vi.fn<(expanded: ReadonlySet<React.Key>) => void>();

    render(
      <DataTable
        aria-label="Ingredients"
        columns={treeColumns}
        expanded={new Set(['cream'])}
        getSubRows={(row) => row.children}
        labels={{ expandRow: 'Rozwiń', collapseRow: 'Zwiń' }}
        onExpandedChange={onExpandedChange}
        rows={treeRows}
      />,
    );

    expect(screen.getByText('Milk')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Zwiń' }));

    expect(onExpandedChange).toHaveBeenCalledTimes(1);
    expect(Array.from(onExpandedChange.mock.calls[0]?.[0] ?? [])).toEqual([]);
    expect(screen.getByText('Milk')).toBeInTheDocument();
  });

  it('hides the header visually with hideHeader while keeping columnheaders for screen readers', () => {
    render(<DataTable aria-label="Ingredients" columns={treeColumns} hideHeader rows={treeRows} />);

    const header = screen.getByRole('columnheader', { name: 'Ingredient' });
    expect(header.closest('thead')).toHaveClass('sr-only');
  });

  it('omits focusable sort buttons when hideHeader is enabled', () => {
    const sortableColumns: Array<DataTableColumn<TreeRow>> = [
      { key: 'name', header: 'Ingredient', sortable: true },
      { key: 'amount', header: 'Amount', kind: 'number', sortable: true },
    ];
    render(
      <DataTable
        aria-label="Ingredients"
        columns={sortableColumns}
        hideHeader
        onSortChange={vi.fn<() => void>()}
        rows={treeRows}
      />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Ingredient' })).toBeInTheDocument();
  });

  it('falls back to positional keys when branch rows have null ids', () => {
    interface NullableIdRow {
      id: string | null;
      name: string;
      amount: string;
      children?: NullableIdRow[];
    }
    const rowsWithNullIds: NullableIdRow[] = [
      {
        id: null,
        name: 'First branch',
        amount: '100 g',
        children: [{ id: null, name: 'First leaf', amount: '100 g' }],
      },
      {
        id: null,
        name: 'Second branch',
        amount: '200 g',
        children: [{ id: null, name: 'Second leaf', amount: '200 g' }],
      },
    ];
    const columns: Array<DataTableColumn<NullableIdRow>> = [
      { key: 'name', header: 'Ingredient' },
      { key: 'amount', header: 'Amount', kind: 'number' },
    ];

    render(
      <DataTable
        aria-label="Ingredients"
        columns={columns}
        getSubRows={(row) => row.children}
        rows={rowsWithNullIds}
      />,
    );

    const toggles = screen.getAllByRole('button', { name: 'Expand row' });
    fireEvent.click(toggles[0]);

    expect(screen.getByText('First leaf')).toBeInTheDocument();
    expect(screen.queryByText('Second leaf')).not.toBeInTheDocument();
  });
});
