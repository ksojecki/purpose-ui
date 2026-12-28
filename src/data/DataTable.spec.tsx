import { fireEvent, screen, within } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { DataTable, type DataTableColumn, type DataTableSort } from './DataTable';

interface Row {
  id: number;
  accountName: string;
  balance: number;
}

const rows: Row[] = [
  { id: 1, accountName: 'Main', balance: 12 },
  { id: 2, accountName: 'Savings', balance: 340 },
];

describe('DataTable', () => {
  it('puts the depth hook on the labelled scrolling region', () => {
    render(<DataTable label="Accounts" rows={rows} wrapperClassName="custom-frame" />);
    const region = screen.getByRole('region', { name: 'Accounts' });
    expect(region).toHaveClass('data-table-frame', 'custom-frame');
    expect(within(region).getByRole('table')).toBeInTheDocument();
  });

  it('infers columns and humanised headers from the first row', () => {
    render(<DataTable aria-label="Accounts" rows={rows} />);

    const table = screen.getByRole('table', { name: 'Accounts' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['Id', 'Account name', 'Balance']);
    expect(within(table).getByText('Savings')).toBeTruthy();
  });

  it('aligns number columns, formats values and renders computed columns', () => {
    render(
      <DataTable
        aria-label="Accounts"
        rows={rows}
        columns={[
          { key: 'accountName', header: 'Name' },
          { key: 'balance', header: 'Balance', kind: 'number', format: (value) => `${value} zł` },
          { id: 'edit', header: 'Edit', srOnlyHeader: true, render: (row) => `edit ${row.id}` },
          { key: 'id', hidden: true },
        ]}
      />,
    );

    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
    expect(screen.getByRole('columnheader', { name: 'Balance' }).className).toBe('text-right');
    const cell = screen.getByText('340 zł');
    expect(cell.className).toBe('whitespace-nowrap text-right tabular-nums');
    expect(screen.getByText('edit 2')).toBeTruthy();
    expect(screen.getByText('Edit').className).toBe('sr-only');
  });

  it('renders the empty node instead of a table without rows', () => {
    render(<DataTable<Row> rows={[]} empty={<p>Nothing here</p>} />);

    expect(screen.getByText('Nothing here')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  describe('sorting', () => {
    const columns: Array<DataTableColumn<Row>> = [
      { key: 'accountName', sortable: true },
      { key: 'balance', kind: 'number', sortable: true },
      { key: 'id' },
    ];

    it('reports ascending when an unsorted column header is activated', () => {
      const onSortChange = vi.fn<(sort: DataTableSort) => void>();
      render(
        <DataTable
          aria-label="Accounts"
          columns={columns}
          onSortChange={onSortChange}
          rows={rows}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Balance' }));

      expect(onSortChange).toHaveBeenCalledWith({ column: 'balance', direction: 'ascending' });
    });

    it('reverses the column sorted ascending', () => {
      const onSortChange = vi.fn<(sort: DataTableSort) => void>();
      render(
        <DataTable
          aria-label="Accounts"
          columns={columns}
          onSortChange={onSortChange}
          rows={rows}
          sort={{ column: 'balance', direction: 'ascending' }}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Balance' }));
      fireEvent.click(screen.getByRole('button', { name: 'Account name' }));

      expect(onSortChange.mock.calls).toEqual([
        [{ column: 'balance', direction: 'descending' }],
        [{ column: 'accountName', direction: 'ascending' }],
      ]);
    });

    it('sets aria-sort on the sorted column only and keeps the row order', () => {
      render(
        <DataTable
          aria-label="Accounts"
          columns={columns}
          onSortChange={() => undefined}
          rows={rows}
          sort={{ column: 'balance', direction: 'descending' }}
        />,
      );

      const headers = screen.getAllByRole('columnheader');
      expect(headers.map((th) => th.getAttribute('aria-sort'))).toEqual([null, 'descending', null]);
      expect(screen.queryByRole('button', { name: 'Id' })).toBeNull();
      expect(
        screen
          .getAllByRole('row')
          .slice(1)
          .map((row) => within(row).getAllByRole('cell')[0]?.textContent),
      ).toEqual(['Main', 'Savings']);
    });

    it('names a visually hidden header from its key', () => {
      render(
        <DataTable
          aria-label="Accounts"
          columns={[{ key: 'balance', sortable: true, srOnlyHeader: true }]}
          onSortChange={() => undefined}
          rows={rows}
        />,
      );

      expect(screen.getByRole('button', { name: 'Balance' })).toBeTruthy();
    });

    it('keeps plain headers without onSortChange', () => {
      render(<DataTable aria-label="Accounts" columns={columns} rows={rows} />);

      expect(screen.queryAllByRole('button')).toEqual([]);
    });
  });

  describe('tree rows', () => {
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
      render(
        <DataTable aria-label="Ingredients" columns={treeColumns} hideHeader rows={treeRows} />,
      );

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
});
