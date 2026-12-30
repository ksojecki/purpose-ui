import { useState } from 'react';
import { act, fireEvent, screen } from '@testing-library/react';

import { IconProvider } from '../icons';
import { render } from '../internal/renderWithIcons';
import { tablerIcons } from '../tabler-icons';
import { Calendar } from './Calendar';

interface HarnessProps {
  initialValue?: string;
  initialMonth?: string;
  min?: string;
  max?: string;
  locale?: string;
  onValueChange?: (value: string) => void;
  onMonthChange?: (month: string) => void;
}

function Harness({
  initialValue = '',
  initialMonth = '2026-03',
  min,
  max,
  locale = 'en-GB',
  onValueChange,
  onMonthChange,
}: HarnessProps) {
  const [value, setValue] = useState(initialValue);
  const [month, setMonth] = useState(initialMonth);

  return (
    <Calendar
      locale={locale}
      max={max}
      min={min}
      month={month}
      onMonthChange={(next) => {
        setMonth(next);
        onMonthChange?.(next);
      }}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      value={value}
    />
  );
}

function press(key: string) {
  fireEvent.keyDown(document.activeElement ?? document.body, { key });
}

function day(dateText: string) {
  return screen.getByRole('button', { name: new RegExp(`, ${dateText}$`) });
}

function gregorianFarsi(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('fa-IR', {
    calendar: 'gregory',
    timeZone: 'UTC',
    ...options,
  }).format(new Date(Date.UTC(2026, 2, 31)));
}

describe('Calendar', () => {
  it('renders a named grid with weekday headers in the locale', () => {
    render(<Harness />);

    expect(screen.getByRole('grid', { name: 'March 2026' })).toBeTruthy();
    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
  });

  it('calls onValueChange with an ISO date when a day is activated', () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(<Harness onValueChange={onValueChange} />);

    fireEvent.click(day('15 March 2026'));

    expect(onValueChange).toHaveBeenCalledWith('2026-03-15');
  });

  it('marks the selected day with aria-selected', () => {
    const { container } = render(<Harness initialValue="2026-03-15" />);

    const cells = container.querySelectorAll('[aria-selected="true"]');
    expect(cells).toHaveLength(1);
    expect(cells[0]?.textContent).toBe('15');
  });

  it('disables days outside min and max', () => {
    render(<Harness max="2026-03-20" min="2026-03-10" />);

    expect(day('9 March 2026').hasAttribute('disabled')).toBe(true);
    expect(day('10 March 2026').hasAttribute('disabled')).toBe(false);
    expect(day('21 March 2026').hasAttribute('disabled')).toBe(true);
  });

  it('does not call onValueChange for a disabled day', () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(<Harness min="2026-03-10" onValueChange={onValueChange} />);

    fireEvent.click(day('9 March 2026'));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('puts only one day in the tab order, the selected one when shown', () => {
    render(<Harness initialValue="2026-03-15" />);

    const tabbable = screen
      .getAllByRole('button')
      .filter((button) => button.getAttribute('tabindex') === '0');
    const days = tabbable.filter((button) => button.hasAttribute('data-date'));
    expect(days).toHaveLength(1);
    expect(days[0]?.getAttribute('data-date')).toBe('2026-03-15');
  });

  it('falls back to the first day when nothing is selected in the month', () => {
    render(<Harness />);

    expect(day('1 March 2026').getAttribute('tabindex')).toBe('0');
  });

  it('gives the tab stop to the first enabled day when the selected day is out of range', () => {
    render(<Harness initialValue="2026-03-05" min="2026-03-10" />);

    expect(day('5 March 2026').getAttribute('tabindex')).toBe('-1');
    expect(day('10 March 2026').getAttribute('tabindex')).toBe('0');
    const tabbableDays = screen
      .getAllByRole('button')
      .filter((button) => button.hasAttribute('data-date'))
      .filter((button) => button.getAttribute('tabindex') === '0');
    expect(tabbableDays).toHaveLength(1);
  });

  it('keeps a tab stop in a month that is partly out of range', () => {
    render(<Harness initialMonth="2026-04" min="2026-04-20" />);

    expect(day('20 April 2026').getAttribute('tabindex')).toBe('0');
  });

  it('moves the tab stop with focus in both directions', () => {
    render(<Harness initialValue="2026-03-14" />);

    act(() => day('14 March 2026').focus());
    press('ArrowRight');
    expect(day('15 March 2026').getAttribute('tabindex')).toBe('0');
    expect(day('14 March 2026').getAttribute('tabindex')).toBe('-1');

    press('ArrowLeft');
    press('ArrowLeft');
    expect(day('13 March 2026').getAttribute('tabindex')).toBe('0');
    expect(day('15 March 2026').getAttribute('tabindex')).toBe('-1');
  });

  it('keeps the tab stop on the focused day after a keyboard month change', () => {
    render(<Harness initialValue="2026-03-31" />);

    act(() => day('31 March 2026').focus());
    press('ArrowRight');

    expect(day('1 April 2026').getAttribute('tabindex')).toBe('0');
  });

  it('names days and months in the Gregorian calendar for a locale with another default', () => {
    const defaultCalendar = new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'full',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2026, 2, 31)));
    const expectedLabel = gregorianFarsi({ dateStyle: 'full' });
    expect(expectedLabel).not.toBe(defaultCalendar);

    render(<Harness locale="fa-IR" />);

    expect(screen.getByRole('button', { name: expectedLabel }).getAttribute('data-date')).toBe(
      '2026-03-31',
    );
    expect(screen.getByRole('grid').getAttribute('aria-labelledby')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      gregorianFarsi({ month: 'long', year: 'numeric' }),
    );
  });

  describe('keyboard', () => {
    it('moves a week down with Down Arrow', () => {
      render(<Harness initialValue="2026-03-11" />);

      act(() => day('11 March 2026').focus());
      press('ArrowDown');

      expect(document.activeElement).toBe(day('18 March 2026'));
    });

    it('moves a week up with Up Arrow', () => {
      render(<Harness initialValue="2026-03-11" />);

      act(() => day('11 March 2026').focus());
      press('ArrowUp');

      expect(document.activeElement).toBe(day('4 March 2026'));
    });

    it('moves a day with Left and Right Arrow', () => {
      render(<Harness initialValue="2026-03-11" />);

      act(() => day('11 March 2026').focus());
      press('ArrowRight');
      expect(document.activeElement).toBe(day('12 March 2026'));
      press('ArrowLeft');
      press('ArrowLeft');
      expect(document.activeElement).toBe(day('10 March 2026'));
    });

    it('moves to the start and end of the week with Home and End', () => {
      render(<Harness initialValue="2026-03-11" />);

      act(() => day('11 March 2026').focus());
      press('Home');
      expect(document.activeElement).toBe(day('9 March 2026'));
      press('End');
      expect(document.activeElement).toBe(day('15 March 2026'));
    });

    it('changes month and focus when an arrow key leaves the month', () => {
      const onMonthChange = vi.fn<(month: string) => void>();
      render(<Harness initialValue="2026-03-31" onMonthChange={onMonthChange} />);

      act(() => day('31 March 2026').focus());
      press('ArrowRight');

      expect(onMonthChange).toHaveBeenCalledWith('2026-04');
      expect(document.activeElement).toBe(day('1 April 2026'));
    });

    it('changes the month with PageDown and PageUp and clamps the day', () => {
      const onMonthChange = vi.fn<(month: string) => void>();
      render(
        <Harness initialValue="2026-01-31" initialMonth="2026-01" onMonthChange={onMonthChange} />,
      );

      act(() => day('31 January 2026').focus());
      press('PageDown');
      expect(onMonthChange).toHaveBeenLastCalledWith('2026-02');
      expect(document.activeElement).toBe(day('28 February 2026'));

      press('PageUp');
      expect(onMonthChange).toHaveBeenLastCalledWith('2026-01');
      expect(document.activeElement).toBe(day('28 January 2026'));
    });

    it('does not move focus onto a day before min', () => {
      render(<Harness initialValue="2026-03-10" min="2026-03-10" />);

      act(() => day('10 March 2026').focus());
      press('ArrowLeft');

      expect(document.activeElement).toBe(day('10 March 2026'));
    });

    it('selects the day after moving focus', () => {
      const onValueChange = vi.fn<(value: string) => void>();
      render(<Harness initialValue="2026-03-11" onValueChange={onValueChange} />);

      act(() => day('11 March 2026').focus());
      press('ArrowRight');
      fireEvent.click(day('12 March 2026'));

      expect(onValueChange).toHaveBeenCalledWith('2026-03-12');
    });
  });

  it('changes month with the previous and next buttons', () => {
    const onMonthChange = vi.fn<(month: string) => void>();
    render(<Harness onMonthChange={onMonthChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-04');
    expect(screen.getByRole('grid', { name: 'April 2026' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-03');
  });

  it('disables month navigation past the min and max month boundaries', () => {
    const onMonthChange = vi.fn<(month: string) => void>();
    render(
      <Harness
        initialMonth="2026-03"
        max="2026-04-15"
        min="2026-03-10"
        onMonthChange={onMonthChange}
      />,
    );

    const previous = screen.getByRole('button', { name: 'Previous month' });
    const next = screen.getByRole('button', { name: 'Next month' });

    expect(previous.hasAttribute('disabled')).toBe(true);
    expect(next.hasAttribute('disabled')).toBe(false);

    fireEvent.click(previous);
    expect(onMonthChange).not.toHaveBeenCalled();

    fireEvent.click(next);
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-04');
    expect(previous.hasAttribute('disabled')).toBe(false);
    expect(next.hasAttribute('disabled')).toBe(true);

    fireEvent.click(next);
    expect(onMonthChange).toHaveBeenCalledTimes(1);
  });

  it('moves keyboard focus at a boundary month without stealing focus on later external jumps', () => {
    const props = {
      max: '2026-05-15',
      min: '2026-03-10',
      onMonthChange: () => {},
      onValueChange: () => {},
      value: '',
    };
    const { rerender, unmount } = render(<Calendar {...props} month="2026-03" />);
    const next = screen.getByRole('button', { name: 'Next month' });
    act(() => next.focus());
    fireEvent.click(next);
    rerender(<Calendar {...props} month="2026-04" />);
    act(() => next.blur());
    rerender(<Calendar {...props} month="2026-05" />);
    expect(document.activeElement).toBe(document.body);
    unmount();

    render(<Harness initialMonth="2026-03" max="2026-04-15" min="2026-03-10" />);
    const previous = screen.getByRole('button', { name: 'Previous month' });
    const nextBtn = screen.getByRole('button', { name: 'Next month' });
    act(() => nextBtn.focus());
    fireEvent.click(nextBtn);
    expect(document.activeElement).toBe(previous);
    fireEvent.click(previous);
    expect(document.activeElement).toBe(nextBtn);
  });

  it('draws the month arrows from the icon set and keeps the button names', () => {
    render(
      <IconProvider
        icons={{
          ...tablerIcons,
          chevronLeft: (props) => <svg {...props} data-testid="custom-left" />,
          chevronRight: (props) => <svg {...props} data-testid="custom-right" />,
        }}
      >
        <Harness />
      </IconProvider>,
    );

    const previous = screen.getByRole('button', { name: 'Previous month' });
    const next = screen.getByRole('button', { name: 'Next month' });
    expect(previous.contains(screen.getByTestId('custom-left'))).toBe(true);
    expect(next.contains(screen.getByTestId('custom-right'))).toBe(true);
    expect(screen.getByTestId('custom-left').classList.contains('rtl:-scale-x-100')).toBe(true);
    expect(screen.getByTestId('custom-right').classList.contains('rtl:-scale-x-100')).toBe(true);
  });
});
