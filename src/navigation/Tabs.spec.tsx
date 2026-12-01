import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Tabs, type TabItem } from './Tabs';

const items: TabItem[] = [
  { id: 'summary', label: 'Summary', content: <p>Summary panel</p> },
  { id: 'categories', label: 'Categories', content: <input aria-label="Search categories" /> },
  { id: 'accounts', label: 'Accounts', content: <p>Accounts panel</p> },
];

function ControlledTabs({
  tabs = items,
  initial = 'summary',
}: {
  tabs?: TabItem[];
  initial?: string;
}) {
  const [value, setValue] = useState(initial);
  return <Tabs items={tabs} label="Report" onValueChange={setValue} value={value} />;
}

describe('Tabs', () => {
  it('renders a named tab list with labelled panels', () => {
    render(<ControlledTabs />);

    expect(screen.getByRole('tablist', { name: 'Report' })).toBeTruthy();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    const selected = screen.getByRole('tab', { name: 'Summary' });
    expect(selected.getAttribute('aria-selected')).toBe('true');
    const panel = screen.getByRole('tabpanel', { name: 'Summary' });
    expect(selected.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.textContent).toBe('Summary panel');
  });

  it('reports the clicked tab', () => {
    const onValueChange = vi.fn<(id: string) => void>();
    render(<Tabs items={items} label="Report" onValueChange={onValueChange} value="summary" />);

    fireEvent.click(screen.getByRole('tab', { name: 'Categories' }));

    expect(onValueChange).toHaveBeenCalledWith('categories');
  });

  it('keeps hidden panels mounted with their state', () => {
    render(<ControlledTabs />);

    fireEvent.click(screen.getByRole('tab', { name: 'Categories' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Search categories' }), {
      target: { value: 'food' },
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Summary' }));

    expect(
      screen
        .getByRole('textbox', { hidden: true, name: 'Search categories' })
        .closest('[role="tabpanel"]')
        ?.hasAttribute('hidden'),
    ).toBe(true);
    fireEvent.click(screen.getByRole('tab', { name: 'Categories' }));
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Search categories' }).value).toBe(
      'food',
    );
  });

  it('keeps only the selected tab in the Tab order', () => {
    render(<ControlledTabs initial="categories" />);

    expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('labels panels when item ids contain spaces', () => {
    const spaced = items.map((item) => ({ ...item, id: `${item.id} view` }));
    render(<ControlledTabs initial="summary view" tabs={spaced} />);

    expect(screen.getByRole('tabpanel', { name: 'Summary' })).toBeTruthy();
  });

  it('keeps a tab stop when the selected tab is disabled', () => {
    const tabs = items.map((item) => (item.id === 'summary' ? { ...item, disabled: true } : item));
    render(<ControlledTabs tabs={tabs} />);

    expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('moves with arrow keys, wrapping and skipping disabled tabs', () => {
    const tabs = items.map((item) => (item.id === 'summary' ? { ...item, disabled: true } : item));
    render(<ControlledTabs initial="accounts" tabs={tabs} />);

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Accounts' }), { key: 'ArrowRight' });
    const categories = screen.getByRole('tab', { name: 'Categories' });
    expect(categories.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(categories);

    fireEvent.keyDown(categories, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Accounts' }));
  });

  it('goes to the first and last enabled tab with Home and End', () => {
    render(<ControlledTabs />);

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Summary' }), { key: 'End' });
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Accounts' }));
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Accounts' }), { key: 'Home' });
    expect(screen.getByRole('tab', { name: 'Summary' }).getAttribute('aria-selected')).toBe('true');
  });
});
