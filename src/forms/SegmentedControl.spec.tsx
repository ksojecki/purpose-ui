import { fireEvent, render, screen, within } from '@testing-library/react';
import { SegmentedControl } from './SegmentedControl';

it('keeps the depth hook on the group and selection on its buttons', () => {
  const change = vi.fn<(value: string) => void>();
  render(
    <SegmentedControl
      label="View"
      onChange={change}
      options={[
        { value: 'all', label: 'All' },
        { value: 'mine', label: 'Mine' },
        { value: 'archived', label: 'Archived', disabled: true },
      ]}
      value="all"
    />,
  );
  const group = within(screen.getByRole('group', { name: 'View' }));
  expect(screen.getByRole('group', { name: 'View' })).toHaveClass('segmented-track');
  expect(group.getByRole('button', { name: 'All', pressed: true })).toBeEnabled();
  expect(group.getByRole('button', { name: 'Mine', pressed: false })).toBeEnabled();
  fireEvent.click(group.getByRole('button', { name: 'Archived' }));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(group.getByRole('button', { name: 'Mine' }));
  expect(change).toHaveBeenCalledWith('mine');
});

it('sets each option 3px inside the track corner, so the corners are concentric', () => {
  render(
    <SegmentedControl
      label="Period"
      onChange={vi.fn<(value: string) => void>()}
      options={[
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ]}
      value="week"
    />,
  );

  for (const option of screen.getAllByRole('button')) {
    expect(option).toHaveClass('rounded-[max(0px,calc(var(--radius-field)-3px))]');
  }
});
