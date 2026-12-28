import { fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { useState } from 'react';
import { Pagination, type PaginationProps } from './Pagination';

function Harness(props: Partial<PaginationProps>) {
  const [page, setPage] = useState(2);
  return <Pagination onPageChange={setPage} page={page} pageCount={5} {...props} />;
}

describe('Pagination', () => {
  it('renders a named navigation landmark', () => {
    render(<Harness />);

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
  });

  it('calls onPageChange with the next and previous page', () => {
    const onPageChange = vi.fn<(page: number) => void>();
    render(<Pagination onPageChange={onPageChange} page={2} pageCount={5} />);

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));

    expect(onPageChange.mock.calls).toEqual([[3], [1]]);
  });

  it('disables previous on the first page and next on the last', () => {
    const { rerender } = render(
      <Pagination onPageChange={vi.fn<(page: number) => void>()} page={1} pageCount={5} />,
    );
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();

    rerender(<Pagination onPageChange={vi.fn<(page: number) => void>()} page={5} pageCount={5} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('announces the page status in a polite live region', () => {
    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    const status = screen.getByText('Page 3 of 5');
    expect(status).toHaveAttribute('aria-live', 'polite');
  });

  it('shows the summary before the status', () => {
    render(<Harness summary="42 records" />);

    expect(screen.getByRole('navigation')).toHaveTextContent('42 records · Page 2 of 5');
  });

  it('shows only the summary with a single page', () => {
    render(<Harness pageCount={1} summary="3 records" />);

    expect(screen.getByRole('navigation')).toHaveTextContent(/^3 records$/);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('takes translated labels and page text', () => {
    render(
      <Harness
        label="Stronicowanie"
        nextLabel="Następna"
        pageText={(page, count) => `Strona ${page} z ${count}`}
        previousLabel="Poprzednia"
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Stronicowanie' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Poprzednia' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Następna' })).toBeInTheDocument();
    expect(screen.getByText('Strona 2 z 5')).toBeInTheDocument();
  });

  it('moves focus to the other button when one becomes disabled', () => {
    render(<Harness pageCount={3} summary={<button type="button">Export</button>} />);
    const next = screen.getByRole('button', { name: 'Next page' });
    next.focus();

    fireEvent.click(next);

    expect(next).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveFocus();
  });
});
