import { render, screen } from '@testing-library/react';
import { Amount } from './Amount';

describe('Amount', () => {
  it('formats money the way Intl does for the locale', () => {
    render(<Amount currency="PLN" locale="pl-PL" value={-1234.5} />);

    const expected = new Intl.NumberFormat('pl-PL', { currency: 'PLN', style: 'currency' }).format(
      -1234.5,
    );
    expect(
      screen.getByText(
        (_, element) => element?.tagName === 'SPAN' && element.textContent === expected,
      ),
    ).toBeInTheDocument();
  });

  it('uses tabular figures', () => {
    render(<Amount currency="EUR" locale="en-GB" value={10} />);

    expect(screen.getByText('€10.00').classList).toContain('tabular-nums');
  });

  it('reads the language of the nearest ancestor when no locale is given', () => {
    render(
      <div lang="de-DE">
        <Amount currency="EUR" value={1234.5} />
      </div>,
    );

    const expected = new Intl.NumberFormat('de-DE', { currency: 'EUR', style: 'currency' }).format(
      1234.5,
    );
    expect(
      screen.getByText(
        (_, element) => element?.tagName === 'SPAN' && element.textContent === expected,
      ),
    ).toBeInTheDocument();
  });

  it('lets an explicit locale win over the ancestor language', () => {
    render(
      <div lang="de-DE">
        <Amount currency="EUR" locale="en-GB" value={1234.5} />
      </div>,
    );

    expect(screen.getByText('€1,234.50')).toBeInTheDocument();
  });

  it('shows a plus sign and the success ink for income when signed', () => {
    render(<Amount currency="EUR" locale="en-GB" signed value={250} />);

    const amount = screen.getByText('+€250.00');
    expect(amount.className).toContain('--color-success-ink');
  });

  it('shows the minus sign and the error ink for expenses when signed', () => {
    render(<Amount currency="EUR" locale="en-GB" signed value={-250} />);

    const amount = screen.getByText('-€250.00');
    expect(amount.className).toContain('--color-error-ink');
  });

  it('leaves zero uncoloured and unsigned when signed', () => {
    render(<Amount currency="EUR" locale="en-GB" signed value={0} />);

    const amount = screen.getByText('€0.00');
    expect(amount.className).not.toContain('--color-');
  });

  it('does not colour or add a plus sign without signed', () => {
    render(<Amount currency="EUR" locale="en-GB" value={250} />);

    const amount = screen.getByText('€250.00');
    expect(amount.className).not.toContain('--color-');
  });
});
