import { screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { Delta } from './Delta';

describe('Delta', () => {
  it('shows a percentage change with its direction in words', () => {
    render(<Delta locale="en-GB" previous={1000} value={1200} />);

    const delta = screen.getByText('20%').closest('span');
    expect(delta).toHaveTextContent('up 20%');
  });

  it('colours a rise as good news by default', () => {
    render(<Delta locale="en-GB" previous={1000} value={1200} />);

    expect(screen.getByText('20%').className).toContain('--color-success-ink');
  });

  it('colours a fall as bad news by default', () => {
    render(<Delta locale="en-GB" previous={1000} value={800} />);

    const delta = screen.getByText('20%');
    expect(delta.className).toContain('--color-error-ink');
    expect(delta).toHaveTextContent('down 20%');
  });

  it('swaps the colours when a fall is good news', () => {
    render(<Delta higherIsBetter={false} locale="en-GB" previous={1000} value={800} />);

    const delta = screen.getByText('20%');
    expect(delta.className).toContain('--color-success-ink');
    expect(delta).toHaveTextContent('down');
  });

  it('shows the difference with format absolute', () => {
    render(<Delta format="absolute" locale="en-GB" previous={1000} value={1250} />);

    expect(screen.getByText('250')).toBeInTheDocument();
  });

  it('shows the difference as money when a currency is given', () => {
    render(<Delta currency="EUR" format="absolute" locale="en-GB" previous={1000} value={750} />);

    expect(screen.getByText('€250.00')).toBeInTheDocument();
  });

  it('falls back to the difference when the previous value is zero', () => {
    render(<Delta locale="en-GB" previous={0} value={40} />);

    const delta = screen.getByText('40');
    expect(delta).toHaveTextContent('up 40');
  });

  it('shows no number and no colour when nothing changed', () => {
    render(<Delta locale="en-GB" previous={500} value={500} />);

    const delta = screen.getByText('no change').closest('span') as HTMLElement;
    expect(delta.textContent?.trim()).toBe('no change');
    expect(delta.className).not.toContain('--color-');
  });

  it('takes translated direction words', () => {
    render(<Delta downLabel="spadek" locale="pl-PL" previous={100} value={50} />);

    expect(screen.getByText('50%')).toHaveTextContent('spadek');
  });
});
