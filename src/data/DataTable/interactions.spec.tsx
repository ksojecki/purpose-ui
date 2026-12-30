import { readFileSync } from 'node:fs';
import { useState } from 'react';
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
    expect(screen.getByText('Row 1')).toHaveClass('whitespace-nowrap');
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

  it('resets virtual window to the top when rows return after an empty state', () => {
    const manyRows = Array.from({ length: 200 }, (_, index) => ({
      id: index + 1,
      name: `Row ${index + 1}`,
    }));
    const { rerender } = render(
      <DataTable
        columns={[{ key: 'name', header: 'Name' }]}
        label="Results"
        maxHeight={180}
        rows={manyRows}
        scroll="vertical"
      />,
    );

    const region = screen.getByRole('region', { name: 'Results' });
    Object.defineProperty(region, 'scrollTop', { value: 36 * 100, configurable: true });
    fireEvent.scroll(region);
    expect(screen.getByText('Row 101')).toBeInTheDocument();

    rerender(
      <DataTable
        columns={[{ key: 'name', header: 'Name' }]}
        label="Results"
        maxHeight={180}
        rows={[]}
        scroll="vertical"
      />,
    );
    rerender(
      <DataTable
        columns={[{ key: 'name', header: 'Name' }]}
        label="Results"
        maxHeight={180}
        rows={manyRows}
        scroll="vertical"
      />,
    );

    expect(screen.getByText('Row 1')).toBeInTheDocument();
    expect(screen.queryByText('Row 101')).toBeNull();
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

  it('disables reordering when onColumnOrderChange is omitted', () => {
    render(
      <DataTable
        aria-label="Accounts"
        columnOrder={['balance', 'accountName', 'id']}
        columns={reorderColumns}
        rows={rows}
      />,
    );

    expect(screen.queryAllByRole('button')).toEqual([]);
    for (const header of screen.getAllByRole('columnheader')) {
      expect(header).not.toHaveAttribute('draggable');
      expect(header).not.toHaveAttribute('tabindex');
    }
  });

  it('reorders columns via pointer drag-and-drop without move buttons and announces moves', () => {
    const onColumnOrderChange = vi.fn<(order: string[]) => void>();
    const { container } = render(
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

    expect(screen.queryAllByRole('button')).toEqual([]);

    const idHeader = screen.getByRole('columnheader', { name: 'ID' });
    const balanceHeader = screen.getByRole('columnheader', { name: 'Balance' });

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
    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toBe('Balance moved to position 1 of 3');
  });

  it('reorders columns via arrow keys on focused headers and respects pinned columns', () => {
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
    const accountHeader = screen.getByRole('columnheader', { name: 'Account' });
    const balanceHeader = screen.getByRole('columnheader', { name: 'Balance' });

    expect(idHeader).not.toHaveAttribute('draggable');
    expect(idHeader).not.toHaveAttribute('tabindex');
    expect(accountHeader).toHaveAttribute('draggable', 'true');
    expect(accountHeader).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(accountHeader, { key: 'ArrowLeft' });
    expect(onColumnOrderChange).not.toHaveBeenCalled();

    fireEvent.keyDown(balanceHeader, { key: 'ArrowLeft' });
    expect(onColumnOrderChange).toHaveBeenCalledWith(['id', 'balance', 'accountName']);
    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toBe('Balance moved to position 2 of 3');
  });

  function ControlledReorderTable() {
    const [order, setOrder] = useState(['id', 'accountName', 'balance']);
    return (
      <DataTable
        aria-label="Accounts"
        columnOrder={order}
        columns={reorderColumns}
        onColumnOrderChange={setOrder}
        rows={rows}
      />
    );
  }

  it('keeps keyboard focus on the moved header when reordering to a boundary', () => {
    render(<ControlledReorderTable />);

    const balanceHeader = screen.getByRole('columnheader', { name: 'Balance' });
    balanceHeader.focus();
    fireEvent.keyDown(balanceHeader, { key: 'ArrowLeft' });

    expect(screen.getByRole('columnheader', { name: 'Balance' })).toHaveFocus();
  });
});
