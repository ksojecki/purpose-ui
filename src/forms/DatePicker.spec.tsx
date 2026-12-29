import { fireEvent, screen } from '@testing-library/react';
import { IconProvider } from '../icons';
import { render } from '../internal/renderWithIcons';
import { tablerIcons } from '../tabler-icons';
import { DatePicker, type DatePickerProps } from './DatePicker';

function renderPicker(overrides: Partial<DatePickerProps> = {}) {
  const onChange = vi.fn<(value: string) => void>();
  render(
    <DatePicker
      id="date"
      locale="en-GB"
      nextLabel="Next month"
      onChange={onChange}
      previousLabel="Previous month"
      value="2030-02-03"
      {...overrides}
    />,
  );
  return onChange;
}

describe('DatePicker', () => {
  it('formats the value for the locale in the trigger', () => {
    renderPicker({ value: '2030-02-03' });

    expect(screen.getByRole('button', { hidden: true, name: '03/02/2030' })).toBeTruthy();
  });

  it('shows a dash for an invalid value', () => {
    renderPicker({ value: '' });

    expect(screen.getByRole('button', { hidden: true, name: '—' })).toBeTruthy();
  });
  it('selects a day from the calendar grid and reports an ISO date', () => {
    const onChange = renderPicker({ value: '2030-02-03' });

    fireEvent.click(screen.getByRole('button', { hidden: true, name: /14 February 2030$/ }));

    expect(onChange).toHaveBeenCalledWith('2030-02-14');
  });

  it('navigates months with the previous and next buttons', () => {
    renderPicker({ value: '2030-02-03' });

    fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Next month' }));
    expect(screen.getByRole('grid', { hidden: true, name: 'March 2030' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Previous month' }));
    expect(screen.getByRole('grid', { hidden: true, name: 'February 2030' })).toBeTruthy();
  });

  it('disables days outside min and max', () => {
    renderPicker({ max: '2030-02-20', min: '2030-02-10', value: '2030-02-15' });

    expect(
      screen
        .getByRole('button', { hidden: true, name: /, 9 February 2030$/ })
        .hasAttribute('disabled'),
    ).toBe(true);
    expect(
      screen
        .getByRole('button', { hidden: true, name: /, 10 February 2030$/ })
        .hasAttribute('disabled'),
    ).toBe(false);
    expect(
      screen
        .getByRole('button', { hidden: true, name: /, 21 February 2030$/ })
        .hasAttribute('disabled'),
    ).toBe(true);
  });

  it('treats empty min and max strings as unset', () => {
    renderPicker({ max: '', min: '', value: '2030-02-15' });

    expect(
      screen
        .getByRole('button', { hidden: true, name: /, 15 February 2030$/ })
        .hasAttribute('disabled'),
    ).toBe(false);
  });

  it('uses the locale first day of the week by default', () => {
    renderPicker({ locale: 'en-US', value: '2030-02-03' });

    const headers = screen.getAllByRole('columnheader', { hidden: true });
    expect(headers[0]?.textContent).toBe('Sun');
  });

  it('draws the month arrows from the icon set and keeps button labels', () => {
    render(
      <IconProvider
        icons={{
          ...tablerIcons,
          chevronLeft: (props) => <svg {...props} data-testid="custom-left" />,
          chevronRight: (props) => <svg {...props} data-testid="custom-right" />,
        }}
      >
        <DatePicker
          id="date"
          locale="en-GB"
          nextLabel="Next month"
          onChange={vi.fn<(value: string) => void>()}
          previousLabel="Previous month"
          value=""
        />
      </IconProvider>,
    );

    const previous = screen.getByTestId('custom-left').closest('button');
    const next = screen.getByTestId('custom-right').closest('button');
    expect(previous?.getAttribute('aria-label')).toBe('Previous month');
    expect(next?.getAttribute('aria-label')).toBe('Next month');
  });
});
