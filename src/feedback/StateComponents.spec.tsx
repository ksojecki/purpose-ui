import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';

describe('ErrorState', () => {
  it('announces the message as an alert', () => {
    render(<ErrorState message="Could not load accounts." />);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load accounts.');
  });

  it('falls back to a generic message', () => {
    render(<ErrorState />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong.');
  });

  it('calls onRetry once when Retry is activated', () => {
    const onRetry = vi.fn<() => void>();
    render(<ErrorState message="Could not load accounts." onRetry={onRetry} />);

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders a soft alert with the retry icon outside the alert icon', () => {
    render(<ErrorState message="Could not load accounts." onRetry={() => undefined} />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('alert-soft');
    const retryIcon = screen.getByRole('button', { name: 'Retry' }).querySelector('svg');
    expect(retryIcon?.closest('[data-alert-icon]')).toBeNull();
    expect(alert.querySelectorAll(':scope > [data-alert-icon]')).toHaveLength(1);
  });

  it('renders no button without onRetry', () => {
    render(<ErrorState message="Could not load accounts." />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows loading on the retry button while retrying', () => {
    render(<ErrorState onRetry={vi.fn<() => void>()} retrying />);

    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('takes a translated retry label', () => {
    render(<ErrorState onRetry={vi.fn<() => void>()} retryLabel="Spróbuj ponownie" />);

    expect(screen.getByRole('button', { name: 'Spróbuj ponownie' })).toBeInTheDocument();
  });
});

describe('LoadingState', () => {
  it('announces its label in a status region', () => {
    render(<LoadingState label="Loading transactions" />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading transactions');
  });

  it('is named Loading by default', () => {
    render(<LoadingState />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('shows a spinner by default and skeleton lines on request', () => {
    const { container, rerender } = render(<LoadingState />);
    expect(container.querySelector('.loading-spinner')).not.toBeNull();
    expect(container.querySelector('.skeleton')).toBeNull();

    rerender(<LoadingState appearance="skeleton" />);

    expect(container.querySelector('.skeleton')).not.toBeNull();
    expect(container.querySelector('.loading-spinner')).toBeNull();
  });

  it('marks the region around its children busy', () => {
    render(
      <LoadingState label="Refreshing">
        <p>Old rows</p>
      </LoadingState>,
    );

    expect(screen.getByText('Old rows').parentElement).toHaveAttribute('aria-busy', 'true');
  });

  it('keeps the status outside the busy region so it is announced', () => {
    render(
      <LoadingState label="Refreshing">
        <p>Old rows</p>
      </LoadingState>,
    );

    const busy = screen.getByText('Old rows').parentElement;
    expect(busy).toHaveAttribute('aria-busy', 'true');
    expect(busy).not.toContainElement(screen.getByRole('status'));
  });

  it('sets no aria-busy without children', () => {
    const { container } = render(<LoadingState />);

    expect(container.querySelector('[aria-busy]')).toBeNull();
  });

  it('keeps a previous count of zero in the busy region', () => {
    render(<LoadingState>{0}</LoadingState>);

    expect(screen.getByText('0')).toHaveAttribute('aria-busy', 'true');
  });

  it('sets no aria-busy for children that render nothing', () => {
    const { container } = render(
      <LoadingState>
        {false}
        {null}
      </LoadingState>,
    );

    expect(container.querySelector('[aria-busy]')).toBeNull();
  });

  it('delays showing the loading indicator when delayMs is set', () => {
    vi.useFakeTimers();
    const { container } = render(<LoadingState delayMs={200} label="Loading recipe" />);

    expect(screen.queryByRole('status')).toBeNull();
    expect(container.querySelector('.loading-spinner')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(screen.queryByRole('status')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('status')).toHaveTextContent('Loading recipe');
    expect(container.querySelector('.loading-spinner')).not.toBeNull();
    vi.useRealTimers();
  });
});
