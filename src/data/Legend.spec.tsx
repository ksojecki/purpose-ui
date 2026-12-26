import { render, screen, within } from '@testing-library/react';
import { Legend } from './Legend';

const items = [
  { key: 'food', label: 'Groceries', color: 'rgb(1, 2, 3)', value: '1 240 zł', share: 42.4 },
  { key: 'rent', label: 'Rent', value: '2 000 zł', share: 120 },
  { key: 'tram', label: 'Tram', swatch: <i data-testid="line" /> },
];

describe('Legend', () => {
  it('lists each item in a named list', () => {
    render(<Legend items={items} label="Spending by category" />);
    const list = screen.getByRole('list', { name: 'Spending by category' });
    const rows = within(list).getAllByRole('listitem');

    // Explicit because Safari drops the implicit role once list markers are hidden.
    expect(list).toHaveAttribute('role', 'list');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Groceries1 240 zł42%');
  });

  it('lets a long label truncate inside its row instead of widening the list', () => {
    render(<Legend items={[{ label: 'A very long series name that cannot fit at 375px' }]} />);
    const [row] = screen.getAllByRole('listitem');

    expect(row).toHaveClass('min-w-0');
    expect(row.querySelector('.truncate')).toHaveClass('min-w-0');
    expect(row.querySelector('.truncate')).toHaveTextContent('A very long series name');
  });

  it('shows the share as text and a decorative bar in the item colour', () => {
    render(<Legend items={items} />);
    const [groceries] = screen.getAllByRole('listitem');
    const bar = groceries.querySelector<HTMLElement>('[aria-hidden="true"] > div');

    expect(bar).toHaveStyle({ width: '42.4%', backgroundColor: 'rgb(1, 2, 3)' });
    expect(groceries.querySelector('span[aria-hidden="true"]')).toHaveStyle({
      backgroundColor: 'rgb(1, 2, 3)',
    });
  });

  it('clamps the bar width and falls back to the chart colour for its position', () => {
    render(<Legend items={items} />);
    const rent = screen.getAllByRole('listitem')[1];
    const bar = rent.querySelector<HTMLElement>('[aria-hidden="true"] > div');

    expect(bar).toHaveStyle({ width: '100%' });
    expect(bar?.style.backgroundColor).toBe('var(--chart-2, var(--color-neutral))');
  });

  it('colours items without a colour with --chart-1 to --chart-6 in order, repeating', () => {
    const plain = Array.from({ length: 7 }, (_, index) => ({ label: `Item ${index + 1}` }));
    render(<Legend items={plain} />);
    const dots = screen
      .getAllByRole('listitem')
      .map((item) => item.querySelector<HTMLElement>('.rounded-full')?.style.backgroundColor);
    expect(dots).toEqual([
      'var(--chart-1, var(--color-neutral))',
      'var(--chart-2, var(--color-neutral))',
      'var(--chart-3, var(--color-neutral))',
      'var(--chart-4, var(--color-neutral))',
      'var(--chart-5, var(--color-neutral))',
      'var(--chart-6, var(--color-neutral))',
      'var(--chart-1, var(--color-neutral))',
    ]);
  });

  it('shows a custom swatch in place of the dot, hidden from screen readers', () => {
    render(<Legend items={items} />);
    const tram = screen.getAllByRole('listitem')[2];

    expect(within(tram).getByTestId('line').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(tram.querySelector('.rounded-full')).toBeNull();
    expect(tram).toHaveTextContent('Tram');
  });

  it('formats shares with formatShare', () => {
    render(<Legend formatShare={(share) => `${share.toFixed(1)} %`} items={items.slice(0, 1)} />);

    expect(screen.getByText('42.4 %')).toBeInTheDocument();
  });
});
