import { act, fireEvent, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { render } from '../internal/renderWithIcons';
import { TimePicker, type TimePickerProps } from './TimePicker';

function ControlledPicker() {
  const [value, setValue] = useState('08:15');
  return (
    <TimePicker
      id="time"
      label="Time"
      onChange={setValue}
      selectHourLabel="Select hour"
      selectMinuteLabel="Select minute"
      value={value}
    />
  );
}

function renderPicker(props: Partial<TimePickerProps> = {}) {
  const onChange = vi.fn<(value: string) => void>();
  render(
    <TimePicker
      id="time"
      label="Time"
      onChange={onChange}
      selectHourLabel="Select hour"
      selectMinuteLabel="Select minute"
      value="08:15"
      {...props}
    />,
  );
  return onChange;
}

function hourButton(name: string) {
  const group = screen.getByRole('group', { hidden: true, name: 'Select hour' });
  return within(group).getByRole('button', { hidden: true, name });
}

function minuteButton(name: string) {
  const group = screen.getByRole('group', { hidden: true, name: 'Select minute' });
  return within(group).getByRole('button', { hidden: true, name });
}

describe('TimePicker', () => {
  it('keeps hour selection as a draft until a minute is picked and reports HH:MM', () => {
    const onChange = renderPicker();

    fireEvent.click(hourButton('09'));
    expect(onChange).not.toHaveBeenCalled();
    expect(hourButton('09').getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(minuteButton('30'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith('09:30');
  });

  it('discards an unfinished draft hour when the popover closes', () => {
    const onChange = renderPicker({ value: '08:15' });
    const panel = screen
      .getByRole('group', { hidden: true, name: 'Select hour' })
      .closest<HTMLElement>('[popover]');
    if (!panel) {
      throw new Error('Popover panel not found');
    }

    fireEvent(panel, Object.assign(new Event('toggle'), { newState: 'open' }));
    fireEvent.click(hourButton('09'));
    expect(hourButton('09').getAttribute('aria-pressed')).toBe('true');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent(panel, Object.assign(new Event('toggle'), { newState: 'closed' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(hourButton('08').getAttribute('aria-pressed')).toBe('true');
    expect(hourButton('09').getAttribute('aria-pressed')).toBe('false');
  });

  it('includes the selected time in the accessible name after changing it', () => {
    render(<ControlledPicker />);
    const trigger = screen.getByRole('button', { name: 'Time, 08:15' });

    fireEvent.click(hourButton('09'));
    fireEvent.click(minuteButton('30'));

    expect(screen.getByRole('button', { name: 'Time, 09:30' })).toBe(trigger);
  });

  it('marks the selected hour and minute with aria-pressed', () => {
    renderPicker({ value: '14:45' });

    expect(hourButton('14').getAttribute('aria-pressed')).toBe('true');
    expect(hourButton('08').getAttribute('aria-pressed')).toBe('false');
    expect(minuteButton('45').getAttribute('aria-pressed')).toBe('true');
    expect(minuteButton('00').getAttribute('aria-pressed')).toBe('false');
  });

  it('disables hours and minutes outside min and max for the drafted hour', () => {
    const onChange = renderPicker({ max: '22:30', min: '06:15', value: '08:45' });

    expect(hourButton('05').hasAttribute('disabled')).toBe(true);
    expect(hourButton('06').hasAttribute('disabled')).toBe(false);
    expect(hourButton('22').hasAttribute('disabled')).toBe(false);
    expect(hourButton('23').hasAttribute('disabled')).toBe(true);

    fireEvent.click(hourButton('22'));
    expect(onChange).not.toHaveBeenCalled();
    expect(minuteButton('30').hasAttribute('disabled')).toBe(false);
    expect(minuteButton('35').hasAttribute('disabled')).toBe(true);
    expect(minuteButton('45').getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(hourButton('06'));
    expect(onChange).not.toHaveBeenCalled();
    expect(minuteButton('10').hasAttribute('disabled')).toBe(true);
    expect(minuteButton('15').hasAttribute('disabled')).toBe(false);

    fireEvent.click(minuteButton('15'));
    expect(onChange).toHaveBeenCalledWith('06:15');
  });

  it('supports arrow, PageUp/PageDown, Home and End keyboard navigation with roving tabindex', () => {
    renderPicker({ value: '08:15' });
    const panel = screen
      .getByRole('group', { hidden: true, name: 'Select hour' })
      .closest<HTMLElement>('[popover]');
    // jsdom does not implement showPopover(), so unhide the popover container to test focus.
    panel?.removeAttribute('popover');

    const start = hourButton('08');
    expect(start.getAttribute('tabindex')).toBe('0');
    expect(hourButton('09').getAttribute('tabindex')).toBe('-1');

    act(() => start.focus());
    fireEvent.keyDown(start, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(hourButton('09'));

    fireEvent.keyDown(hourButton('09'), { key: 'PageDown' });
    expect(document.activeElement).toBe(hourButton('14'));

    fireEvent.keyDown(hourButton('14'), { key: 'ArrowUp' });
    expect(document.activeElement).toBe(hourButton('13'));

    fireEvent.keyDown(hourButton('13'), { key: 'PageUp' });
    expect(document.activeElement).toBe(hourButton('08'));

    fireEvent.keyDown(hourButton('08'), { key: 'Home' });
    expect(document.activeElement).toBe(hourButton('00'));

    fireEvent.keyDown(hourButton('00'), { key: 'End' });
    expect(document.activeElement).toBe(hourButton('23'));
  });

  it('supports minuteStep up to 60 minutes', () => {
    renderPicker({ minuteStep: 60, value: '08:00' });
    const group = screen.getByRole('group', { hidden: true, name: 'Select minute' });

    expect(within(group).getAllByRole('button', { hidden: true })).toHaveLength(1);
    expect(minuteButton('00')).toBeTruthy();
  });

  it('shows a dash when value is empty', () => {
    renderPicker({ value: '' });

    expect(screen.getByRole('button', { name: 'Time' }).textContent).toBe('—');
  });
});
