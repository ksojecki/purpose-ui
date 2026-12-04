import { render, screen } from '@testing-library/react';
import { Metric } from './Metric';

describe('Metric', () => {
  it('renders without a frame by default', () => {
    const { container } = render(<Metric label="Inventory" value="120 items" />);

    const stat = container.firstElementChild as HTMLElement;
    expect(stat.classList.contains('stat')).toBe(true);
    expect(stat.classList.contains('border')).toBe(false);
    expect(screen.getByText('120 items').classList.contains('stat-value')).toBe(true);
  });

  it('adds a bordered card for the boxed appearance', () => {
    const { container } = render(
      <Metric appearance="boxed" className="p-4" label="Due" value="3" />,
    );

    const stat = container.firstElementChild as HTMLElement;
    expect(stat.classList.contains('stat')).toBe(true);
    expect(stat.classList.contains('rounded-box')).toBe(true);
    expect(stat.classList.contains('border')).toBe(true);
    expect(stat.classList.contains('border-(--hairline)')).toBe(true);
    expect(stat.classList.contains('bg-base-100')).toBe(true);
    expect(stat.classList.contains('p-4')).toBe(true);
  });

  it('colours the value with the role ink, not the fill', () => {
    render(<Metric label="Overdue" tone="warning" value="3" />);

    const classes = screen.getByText('3').className;
    expect(classes).toContain('text-(--color-warning-ink)');
    expect(classes).not.toContain('text-warning');
  });

  it('shows a delta under the value', () => {
    render(<Metric delta={<span>up 12%</span>} label="Stock" value="112" />);

    const value = screen.getByText('112');
    expect(value.nextElementSibling).toHaveTextContent('up 12%');
  });
});
