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

  it('shows the share as text and a decorative bar in the item colour', () => {
    render(<Legend items={items} />);
    const [groceries] = screen.getAllByRole('listitem');
    const bar = groceries.querySelector<HTMLElement>('[aria-hidden="true"] > div');

    expect(bar).toHaveStyle({ width: '42.4%', backgroundColor: 'rgb(1, 2, 3)' });
    expect(groceries.querySelector('span[aria-hidden="true"]')).toHaveStyle({
      backgroundColor: 'rgb(1, 2, 3)',
    });
  });

  it('clamps the bar width and falls back to a neutral colour', () => {
    render(<Legend items={items} />);
    const rent = screen.getAllByRole('listitem')[1];
    const bar = rent.querySelector<HTMLElement>('[aria-hidden="true"] > div');

    expect(bar).toHaveStyle({ width: '100%' });
    expect(bar).toHaveClass('bg-base-content/40');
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
