import { screen } from '@testing-library/react';
import { IconProvider } from '../icons';
import { render } from '../internal/renderWithIcons';
import { tablerIcons } from '../tabler-icons';
import { DatePicker } from './DatePicker';

function renderPicker(value: string) {
  render(
    <DatePicker
      id="date"
      locale="en-GB"
      nextLabel="Next month"
      onChange={vi.fn<(value: string) => void>()}
      previousLabel="Previous month"
      value={value}
    />,
  );
}

describe('DatePicker', () => {
  it('formats the value for the locale in the trigger', () => {
    renderPicker('2030-02-03');

    expect(screen.getByRole('button', { hidden: true, name: '03/02/2030' })).toBeTruthy();
  });

  it('shows a dash for an invalid value', () => {
    renderPicker('');

    expect(screen.getByRole('button', { hidden: true, name: '—' })).toBeTruthy();
  });

  it('draws the month arrows from the icon set and keeps the slot labels', () => {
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

    const previous = screen.getByTestId('custom-left').closest('[slot="previous"]');
    const next = screen.getByTestId('custom-right').closest('[slot="next"]');
    expect(previous?.textContent).toBe('Previous month');
    expect(next?.textContent).toBe('Next month');
  });
});
