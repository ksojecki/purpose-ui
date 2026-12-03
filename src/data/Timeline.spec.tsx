import { render, screen, within } from '@testing-library/react';
import { Timeline, type TimelineItem } from './Timeline';

const items: TimelineItem[] = [
  { title: 'Ordered', time: '1 March', dateTime: '2026-03-01' },
  { title: 'Shipped', time: '3 March' },
  { title: 'Delivered', description: 'Left at the door' },
];

describe('Timeline', () => {
  it('renders a named list of items in order with connectors between them', () => {
    const { container } = render(<Timeline aria-label="Order history" items={items} />);

    const list = screen.getByRole('list', { name: 'Order history' });
    expect(list.tagName).toBe('OL');
    const entries = within(list).getAllByRole('listitem');
    expect(entries.map((entry) => entry.textContent)).toEqual([
      '1 MarchOrdered',
      '3 MarchShipped',
      'DeliveredLeft at the door',
    ]);
    expect(container.querySelectorAll('[data-timeline-connector]')).toHaveLength(2);
  });

  it('draws no connector after the last item', () => {
    render(<Timeline aria-label="Order history" items={items} />);

    const entries = screen.getAllByRole('listitem');
    expect(entries[1]?.querySelector('[data-timeline-connector]')).not.toBeNull();
    expect(entries[2]?.querySelector('[data-timeline-connector]')).toBeNull();
  });

  it('renders time in a time element only when dateTime is given', () => {
    render(<Timeline aria-label="Order history" items={items} />);

    const dated = screen.getByText('1 March');
    expect(dated.tagName).toBe('TIME');
    expect(dated).toHaveAttribute('datetime', '2026-03-01');
    expect(screen.getByText('3 March').tagName).toBe('SPAN');
  });

  it('lays out horizontally on request', () => {
    render(<Timeline aria-label="Steps" items={items} orientation="horizontal" />);

    expect(screen.getByRole('list').className).toContain('flex-row');
  });

  it('stacks vertically by default', () => {
    render(<Timeline aria-label="Steps" items={items} />);

    expect(screen.getByRole('list').className).toContain('flex-col');
  });

  it.each([
    ['info', 'bg-info'],
    ['success', 'bg-success'],
    ['warning', 'bg-warning'],
    ['error', 'bg-error'],
  ] as const)('colours the marker for purpose %s', (purpose, className) => {
    const { container } = render(
      <Timeline aria-label="Steps" items={[{ title: 'Step', purpose, status: 'Status text' }]} />,
    );

    expect(container.querySelector('[data-timeline-marker]')?.className).toContain(className);
    expect(screen.getByText('Status text')).toBeInTheDocument();
  });

  it('keeps the status as text for a success item', () => {
    render(
      <Timeline
        aria-label="Steps"
        items={[{ title: 'Paid', purpose: 'success', status: 'Done' }]}
      />,
    );

    expect(screen.getByRole('listitem')).toHaveTextContent('Done');
  });

  it('uses a neutral marker without a purpose and hides icons from assistive technology', () => {
    const { container } = render(
      <Timeline aria-label="Steps" items={[{ title: 'Step', icon: <b>!</b> }]} />,
    );

    const marker = container.querySelector('[data-timeline-marker]');
    expect(marker?.className).toContain('bg-base-300');
    expect(marker).toHaveAttribute('aria-hidden', 'true');
  });

  it('adds no tab stops, so keyboard users move past it', () => {
    const { container } = render(<Timeline aria-label="Steps" items={items} />);

    expect(container.querySelectorAll('[tabindex], a, button, input')).toHaveLength(0);
  });
});
