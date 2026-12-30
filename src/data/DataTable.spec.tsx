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

function readFirstColumnTexts(): Array<string | null | undefined> {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent);
}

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

  it('infers sparse keys across rows, skips nested values, and aligns numeric columns', () => {
    const sparseRows = [
      { name: 'Alpha', price: 1200 },
      {
        name: 'Beta',
        price: 50,
        note: 'New',
        meta: { tag: 1 },
        tags: ['featured'],
      },
    ];

    render(<DataTable aria-label="Products" locale="en-US" rows={sparseRows} />);

    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((th) => th.textContent)).toEqual(['Name', 'Price', 'Note']);
    expect(screen.getByRole('columnheader', { name: 'Price' })).toHaveClass('text-right');
    expect(screen.getByText('1,200')).toHaveClass(
      'whitespace-nowrap',
      'text-right',
      'tabular-nums',
    );
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('uses explicit columns without inferring extra keys', () => {
    const extraRows = [
      { name: 'Alpha', price: 1200 },
      { name: 'Beta', price: 50, note: 'Extra' },
    ];

    render(<DataTable aria-label="Products" columns={[{ key: 'name' }]} rows={extraRows} />);

    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Name']);
    expect(screen.queryByText('1200')).toBeNull();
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

  it('renders the default empty label when rows are empty and empty is omitted', () => {
    render(<DataTable<Row> rows={[]} />);

    expect(screen.getByText('No data')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });

  describe('translations and locale', () => {
    it('resolves headers via column.header, then getHeader, then humanised key', () => {
      const translatedHeaders: Record<string, string> = {
        accountName: 'Nazwa konta',
        balance: 'Saldo',
      };

      render(
        <DataTable
          aria-label="Konta"
          columns={[
            { key: 'id', header: 'Numer' },
            { key: 'accountName', sortable: true },
            { key: 'balance' },
          ]}
          getHeader={(column) => (column.key ? translatedHeaders[column.key] : undefined)}
          labels={{ sortBy: (column) => `Sortuj według ${column}` }}
          onSortChange={() => undefined}
          rows={rows}
        />,
      );

      expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
        'Numer',
        'Nazwa konta',
        'Saldo',
      ]);
      expect(screen.getByRole('button', { name: 'Sortuj według Nazwa konta' })).toBeInTheDocument();
    });

    it('uses labels.empty when rows are empty', () => {
      render(<DataTable<Row> labels={{ empty: 'Brak danych' }} rows={[]} />);

      expect(screen.getByText('Brak danych')).toBeInTheDocument();
    });

    it('formats inferred numbers and dates using locale and falls back to ancestor lang', () => {
      const sampleDate = new Date(2026, 2, 15);
      const datedRows = [{ amount: 1234.5, createdAt: sampleDate }];
      const expectedNumber = new Intl.NumberFormat('pl-PL').format(1234.5);
      const expectedDate = new Intl.DateTimeFormat('pl-PL').format(sampleDate);

      render(
        <div lang="pl-PL">
          <DataTable aria-label="Transakcje" rows={datedRows} />
        </div>,
      );

      expect(screen.getByText(expectedNumber)).toBeInTheDocument();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('ignores an empty ancestor lang attribute instead of throwing', () => {
      const sampleDate = new Date(2026, 2, 15);
      render(
        <div lang="">
          <DataTable aria-label="Unknown language" rows={[{ amount: 42, when: sampleDate }]} />
        </div>,
      );

      expect(screen.getByRole('table', { name: 'Unknown language' })).toBeInTheDocument();
    });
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

      fireEvent.click(screen.getByRole('button', { name: 'Sort by Balance' }));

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

      fireEvent.click(screen.getByRole('button', { name: 'Sort by Balance' }));
      fireEvent.click(screen.getByRole('button', { name: 'Sort by Account name' }));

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
      expect(screen.queryByRole('button', { name: 'Sort by Id' })).toBeNull();
      expect(readFirstColumnTexts()).toEqual(['Main', 'Savings']);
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

      expect(screen.getByRole('button', { name: 'Sort by Balance' })).toBeTruthy();
    });

    it('keeps plain headers while preserving read-only aria-sort when sort is passed alone', () => {
      render(
        <DataTable
          aria-label="Accounts"
          columns={columns}
          rows={rows}
          sort={{ column: 'balance', direction: 'descending' }}
        />,
      );

      expect(screen.queryAllByRole('button')).toEqual([]);
      expect(screen.getByRole('columnheader', { name: 'Balance' })).toHaveAttribute(
        'aria-sort',
        'descending',
      );
    });

    it('sorts rows client-side with sortMode="client" and keeps empty values last', () => {
      const items = [
        { id: 1, name: 'Gamma', price: null as number | null },
        { id: 2, name: 'Alpha', price: 300 },
        { id: 3, name: 'Beta', price: 25 },
      ];

      render(
        <DataTable
          aria-label="Items"
          columns={[
            { key: 'name', sortable: true },
            { key: 'price', kind: 'number', sortable: true },
          ]}
          locale="en-US"
          rows={items}
          sortMode="client"
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Sort by Price' }));
      expect(readFirstColumnTexts()).toEqual(['Beta', 'Alpha', 'Gamma']);
      expect(screen.getByRole('columnheader', { name: 'Price' })).toHaveAttribute(
        'aria-sort',
        'ascending',
      );

      fireEvent.click(screen.getByRole('button', { name: 'Sort by Price' }));
      expect(readFirstColumnTexts()).toEqual(['Alpha', 'Beta', 'Gamma']);
      expect(screen.getByRole('columnheader', { name: 'Price' })).toHaveAttribute(
        'aria-sort',
        'descending',
      );
    });

    it('supports defaultSort, sortValue, and custom compare in uncontrolled mode', () => {
      const orders = [
        { id: 1, label: 'Low', priority: 3 },
        { id: 2, label: 'High', priority: 1 },
        { id: 3, label: 'Medium', priority: 2 },
      ];

      render(
        <DataTable
          aria-label="Orders"
          columns={[
            {
              id: 'rank',
              header: 'Rank',
              sortable: true,
              sortValue: (row) => row.priority,
              render: (row) => row.label,
            },
            {
              key: 'label',
              sortable: true,
              compare: (first, second) => first.label.length - second.label.length,
            },
          ]}
          defaultSort={{ column: 'rank', direction: 'ascending' }}
          rows={orders}
        />,
      );

      expect(readFirstColumnTexts()).toEqual(['High', 'Medium', 'Low']);
      expect(screen.getByRole('columnheader', { name: 'Rank' })).toHaveAttribute(
        'aria-sort',
        'ascending',
      );

      fireEvent.click(screen.getByRole('button', { name: 'Sort by Label' }));
      expect(readFirstColumnTexts()).toEqual(['Low', 'High', 'Medium']);
    });
  });
});
