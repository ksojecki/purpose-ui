import { screen, within } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { describe, expect, it } from 'vitest';
import { StepList, type StepListItem } from './StepList';

const steps: StepListItem[] = [
  { label: 'Main account', status: 'done', detail: '120 rows' },
  { label: 'Savings', status: 'active', detail: 'Importing' },
  { label: 'Card', status: 'pending' },
];

describe('StepList', () => {
  it('renders a named ordered list with one item per step', () => {
    render(<StepList items={steps} label="Import steps" />);

    const list = screen.getByRole('list', { name: 'Import steps' });
    expect(list.tagName).toBe('OL');
    // Hidden markers make Safari drop the implicit list role.
    expect(list).toHaveAttribute('role', 'list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  });

  it('reads a status word for each step and hides the icons', () => {
    render(<StepList items={steps} />);

    const [done, active, pending] = screen.getAllByRole('listitem');
    expect(done).toHaveTextContent('Main accountDone120 rows');
    expect(active).toHaveTextContent('SavingsIn progressImporting');
    expect(pending).toHaveTextContent('CardWaiting');
    for (const item of [done, pending]) {
      expect(item.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
    expect(active.querySelector('.loading')).toHaveAttribute('aria-hidden', 'true');
    expect(active.querySelector('.loading')).toHaveClass(
      'text-[var(--color-accent-ink,var(--color-accent))]',
    );
  });

  it('translates the status words', () => {
    render(
      <StepList
        items={[
          { label: 'Konto', status: 'done' },
          { label: 'Karta', status: 'failed' },
        ]}
        labels={{ done: 'Gotowe', failed: 'Błąd' }}
      />,
    );

    const [done, failed] = screen.getAllByRole('listitem');
    expect(done).toHaveTextContent('KontoGotowe');
    expect(failed).toHaveTextContent('KartaBłąd');
  });

  it('marks only the active step as current', () => {
    render(<StepList items={steps} />);

    const items = screen.getAllByRole('listitem');
    expect(items.map((item) => item.getAttribute('aria-current'))).toEqual([null, 'step', null]);
  });

  it('shows the detail of a failed step in the error colour', () => {
    render(
      <StepList
        items={[
          { label: 'Main account', status: 'done', detail: '120 rows' },
          { label: 'Card', status: 'failed', detail: 'Server error' },
        ]}
      />,
    );

    expect(screen.getByText('Server error')).toHaveClass('text-error');
    expect(screen.getByText('120 rows')).not.toHaveClass('text-error');
  });
});
