import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { ToastProvider, useToast, type ToastApi, type ToastProviderProps } from './ToastProvider';

let api: ToastApi;
const keepApi = (value: ToastApi) => {
  api = value;
};

function Capture() {
  const toast = useToast();
  useEffect(() => keepApi(toast), [toast]);
  return null;
}

const renderProvider = (props: Partial<ToastProviderProps> = {}) =>
  render(
    <ToastProvider {...props}>
      <Capture />
    </ToastProvider>,
  );

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a toast with its purpose in the region', () => {
    renderProvider();

    act(() => {
      api.show('Saved.', { purpose: 'success' });
    });

    const toast = screen.getByText('Saved.').closest('.alert');
    expect(toast).toHaveClass('alert-success');
    expect(screen.getByRole('status')).toContainElement(toast as HTMLElement);
  });

  it('keeps the newest toasts up to max', () => {
    renderProvider({ max: 3 });

    act(() => {
      ['One', 'Two', 'Three', 'Four'].forEach((text) => api.show(text));
    });

    expect(screen.queryByText('One')).not.toBeInTheDocument();
    expect(screen.getByText('Two')).toBeInTheDocument();
    expect(screen.getByText('Four')).toBeInTheDocument();
  });

  it('hides a toast after the provider duration', () => {
    renderProvider();
    act(() => {
      api.show('Saved.');
    });

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByText('Saved.')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText('Saved.')).not.toBeInTheDocument();
  });

  it('uses the per-toast duration and keeps null-duration toasts', () => {
    renderProvider({ duration: null });
    act(() => {
      api.show('Sticky');
      api.show('Quick', { duration: 1000 });
    });

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByText('Sticky')).toBeInTheDocument();
    expect(screen.queryByText('Quick')).not.toBeInTheDocument();
  });

  it('removes a toast with its dismiss button or dismiss(id)', () => {
    renderProvider({ dismissLabel: 'Zamknij' });
    let second = 0;
    act(() => {
      api.show('First');
      second = api.show('Second');
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Zamknij' })[0]);
    expect(screen.queryByText('First')).not.toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();

    act(() => api.dismiss(second));
    expect(screen.queryByText('Second')).not.toBeInTheDocument();
  });

  it('does nothing without a provider', () => {
    render(<Capture />);

    expect(api.show('Lost')).toBe(-1);
    expect(() => api.dismiss(1)).not.toThrow();
    expect(screen.queryByText('Lost')).not.toBeInTheDocument();
  });

  it('trims the queue when max is lowered without resetting remaining timers', () => {
    const { rerender } = renderProvider();
    act(() => {
      ['One', 'Two', 'Three'].forEach((text) => api.show(text));
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    rerender(
      <ToastProvider max={0}>
        <Capture />
      </ToastProvider>,
    );

    expect(screen.queryByText('Two')).not.toBeInTheDocument();
    expect(screen.getByText('Three')).toBeInTheDocument();

    rerender(
      <ToastProvider max={3}>
        <Capture />
      </ToastProvider>,
    );
    expect(screen.queryByText('One')).not.toBeInTheDocument();
    expect(screen.queryByText('Two')).not.toBeInTheDocument();
    expect(screen.getByText('Three')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText('Three')).not.toBeInTheDocument();
  });

  it('gives each toast a focusable dismiss button and alerts for warnings and errors', () => {
    renderProvider();
    act(() => {
      api.show('Saved.', { purpose: 'success' });
      api.show('Sync failed.', { purpose: 'error' });
    });

    const [first] = screen.getAllByRole('button', { name: 'Dismiss' });
    act(() => first.focus());
    expect(first).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('Sync failed.');
    expect(screen.getAllByRole('alert')).toHaveLength(1);
  });

  it('renders every toast solid', () => {
    renderProvider();

    act(() => {
      api.show('Could not save.', { purpose: 'error' });
      api.show('Saved.', { purpose: 'success' });
    });

    for (const text of ['Could not save.', 'Saved.']) {
      expect(screen.getByText(text).closest('.alert')).not.toHaveClass('alert-soft');
    }
  });
});
