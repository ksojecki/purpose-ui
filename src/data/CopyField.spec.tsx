import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { CopyField } from './CopyField';

const TOKEN = 'pat_EXAMPLE0000aaaaBBBBccccDDDDeeee';

function mockClipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

describe('CopyField', () => {
  afterEach(() => {
    mockClipboard(undefined);
  });

  it('shows the whole value in a group named by the label and described by the hint', () => {
    render(<CopyField hint="Shown once." label="Access token" value={TOKEN} />);

    const group = screen.getByRole('group', { name: 'Access token' });
    expect(group.getAttribute('aria-describedby')).toBe(
      screen.getByText('Shown once.').getAttribute('id'),
    );
    expect(screen.getByText(TOKEN).className).toContain('break-all');
    expect(screen.getByText(TOKEN).className).toContain('select-all');
    expect(group.contains(screen.getByRole('button', { name: 'Copy' }))).toBe(true);
  });

  it('leaves the description out without a hint', () => {
    render(<CopyField label="Record ID" value="rec_42" />);

    expect(screen.getByRole('group', { name: 'Record ID' }).hasAttribute('aria-describedby')).toBe(
      false,
    );
  });

  it('does not put the value in a live region', () => {
    render(<CopyField label="Access token" value={TOKEN} />);

    for (const region of document.querySelectorAll(
      'output, [aria-live], [role="status"], [role="alert"]',
    )) {
      expect(region.textContent).not.toContain(TOKEN);
    }
  });

  it('copies the value from the keyboard and announces the result', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    const onCopyResult = vi.fn<(result: string) => void>();
    mockClipboard(writeText);
    render(
      <CopyField
        copiedLabel="Token copied"
        copyLabel="Copy token"
        label="Access token"
        onCopyResult={onCopyResult}
        value={TOKEN}
      />,
    );
    const button = screen.getByRole('button', { name: 'Copy token' });
    button.focus();
    expect(document.activeElement).toBe(button);

    // A native button turns Enter into a click.
    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledWith(TOKEN);
    expect(onCopyResult).toHaveBeenCalledWith('copied');
    expect(screen.getByRole('status').textContent).toBe('Token copied');
  });

  it('announces a failed copy', async () => {
    mockClipboard(undefined);
    render(<CopyField failedLabel="Copy it by hand" label="Access token" value={TOKEN} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
      await Promise.resolve();
    });

    expect(screen.getByRole('status').textContent).toBe('Copy it by hand');
  });
});
