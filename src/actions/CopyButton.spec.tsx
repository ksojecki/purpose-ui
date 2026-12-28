import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { CopyButton, type CopyResult } from './CopyButton';

function mockClipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

async function click(button: HTMLElement) {
  await act(async () => {
    fireEvent.click(button);
    await Promise.resolve();
  });
}

describe('CopyButton', () => {
  afterEach(() => {
    vi.useRealTimers();
    mockClipboard(undefined);
  });

  it('copies the value and confirms it for two seconds', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    const onCopyResult = vi.fn<(result: CopyResult) => void>();
    mockClipboard(writeText);
    render(
      <CopyButton
        label="Copy link"
        onCopyResult={onCopyResult}
        value="https://example.com/share/42"
      />,
    );
    const button = screen.getByRole('button', { name: 'Copy link' });

    await click(button);

    expect(writeText).toHaveBeenCalledWith('https://example.com/share/42');
    expect(onCopyResult).toHaveBeenCalledWith('copied');
    expect(screen.getByRole('status').textContent).toBe('Copied');
    expect(button.getAttribute('aria-label')).toBe('Copy link');
    expect(button.getAttribute('type')).toBe('button');
    // The check icon pops in; the copy icon it replaces does not animate.
    expect(button.querySelector('svg.animate-scale-in')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('status').textContent).toBe('');
    expect(button.querySelector('svg.animate-scale-in')).toBeNull();
  });

  it('changes the status text on a repeated copy so it is announced again', async () => {
    mockClipboard(() => Promise.resolve());
    render(<CopyButton value="x" />);
    const button = screen.getByRole('button', { name: 'Copy' });

    await click(button);
    const first = screen.getByRole('status').textContent;
    await click(button);

    expect(screen.getByRole('status').textContent).not.toBe(first);
    expect(screen.getByRole('status').textContent?.trim()).toBe('Copied');
  });

  it('applies the purpose to the button', () => {
    render(<CopyButton purpose="save" value="x" />);

    expect(screen.getByRole('button', { name: 'Copy' }).classList).toContain('btn-primary');
  });

  it('reports failure when the write is rejected', async () => {
    mockClipboard(() => Promise.reject(new Error('denied')));
    const onCopyResult = vi.fn<(result: CopyResult) => void>();
    render(<CopyButton failedLabel="Nie skopiowano" onCopyResult={onCopyResult} value="x" />);

    await click(screen.getByRole('button', { name: 'Copy' }));

    expect(onCopyResult).toHaveBeenCalledWith('failed');
    expect(screen.getByRole('status').textContent).toBe('Nie skopiowano');
  });

  it('reports failure when the clipboard is unavailable', async () => {
    mockClipboard(undefined);
    const onCopyResult = vi.fn<(result: CopyResult) => void>();
    render(<CopyButton onCopyResult={onCopyResult} value="x" />);

    await click(screen.getByRole('button', { name: 'Copy' }));

    expect(onCopyResult).toHaveBeenCalledWith('failed');
    expect(screen.getByRole('status').textContent).toBe('Copying failed');
  });
});
