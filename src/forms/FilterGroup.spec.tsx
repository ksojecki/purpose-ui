import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { FilterGroup } from './FilterGroup';

const OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
];

interface HarnessProps {
  initial?: string;
  onChange?: (value: string) => void;
}

const Harness = ({ initial = '', onChange }: HarnessProps) => {
  const [value, setValue] = useState(initial);
  return (
    <FilterGroup
      label="Status"
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      options={OPTIONS}
      resetLabel="Clear status"
      value={value}
    />
  );
};

describe('FilterGroup', () => {
  it('names the group by label', () => {
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Status' })).toBeTruthy();
  });

  it('has no selection and no reset control at first', () => {
    render(<Harness />);
    expect(screen.queryByRole('button', { name: 'Clear status' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Open' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('calls onChange with the option value', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    expect(onChange).toHaveBeenCalledWith('closed');
    expect(screen.getByRole('button', { name: 'Closed' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('resets to an empty string and hides the reset control', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<Harness initial="open" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear status' }));
    expect(onChange).toHaveBeenCalledWith('');
    expect(screen.queryByRole('button', { name: 'Clear status' })).toBeNull();
  });

  it('moves focus to the selected option when the reset control is used', () => {
    render(<Harness initial="open" />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear status' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' }));
  });

  it('renders native buttons that take keyboard focus', () => {
    render(<Harness initial="open" />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button.tagName).toBe('BUTTON');
      expect(button.getAttribute('tabindex')).toBeNull();
    }
    buttons[1].focus();
    expect(document.activeElement).toBe(buttons[1]);
  });
});
