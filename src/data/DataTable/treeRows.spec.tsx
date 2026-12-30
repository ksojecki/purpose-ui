import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '../../internal/renderWithIcons';
import { DataTable, type DataTableColumn } from '../DataTable';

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
