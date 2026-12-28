import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '../../internal/renderWithIcons';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
}

function closeDialog(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
}

function renderDialog(props: Partial<ConfirmDialogProps> = {}) {
  const onCancel = vi.fn<() => void>();
  const onConfirm = vi.fn<() => void | Promise<void>>();
  render(
    <ConfirmDialog
      confirmLabel="Delete"
      onCancel={onCancel}
      onConfirm={onConfirm}
      open
      title="Delete account?"
      {...props}
    >
      The account is removed.
    </ConfirmDialog>,
  );
  return { onCancel, onConfirm };
}

describe('ConfirmDialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = closeDialog;
  });

  it('names the dialog by its title and shows the question', () => {
    renderDialog();

    const dialog = screen.getByRole('dialog', { name: 'Delete account?' });
    expect(dialog).toHaveTextContent('The account is removed.');
  });

  it('renders a solid primary confirm button by default', () => {
    renderDialog({ confirmLabel: 'Confirm' });

    const classes = screen.getByRole('button', { name: 'Confirm' }).classList;
    expect(classes).toContain('btn-primary');
    expect(classes).not.toContain('btn-soft');
  });

  it('renders a solid error confirm button for delete', () => {
    renderDialog({ purpose: 'delete' });

    const classes = screen.getByRole('button', { name: 'Delete' }).classList;
    expect(classes).toContain('btn-error');
    expect(classes).not.toContain('btn-soft');
  });

  it('starts with focus on cancel', () => {
    renderDialog();

    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it('calls onConfirm from the confirm button and not onCancel', () => {
    const { onCancel, onConfirm } = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('calls onCancel from the cancel button', () => {
    const { onCancel, onConfirm } = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('calls onCancel once and not onConfirm on Escape', () => {
    const { onCancel, onConfirm } = renderDialog();

    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('calls onCancel when the backdrop is clicked', () => {
    const { onCancel } = renderDialog();
    const backdrop = screen.getByRole('button', { name: 'Close' });

    // The backdrop is a method="dialog" form button. jsdom cannot submit it, so cancel the submit and send the close event by hand.
    screen
      .getByRole('dialog')
      .addEventListener('submit', (event) => event.preventDefault(), { once: true });
    fireEvent.click(backdrop);
    screen.getByRole('dialog').dispatchEvent(new Event('close'));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('waits for an async confirm, with loading and Escape ignored', async () => {
    const pending = deferred();
    const { onCancel } = renderDialog({ onConfirm: () => pending.promise });
    const confirm = screen.getByRole('button', { name: 'Delete' });

    await act(async () => {
      fireEvent.click(confirm);
      await Promise.resolve();
    });

    expect(confirm).toBeDisabled();
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expect(
      screen
        .getAllByRole('button', { name: 'Cancel' })
        .every((button) => button.hasAttribute('disabled')),
    ).toBe(true);
    const escape = new Event('cancel', { cancelable: true });
    fireEvent(screen.getByRole('dialog'), escape);
    expect(escape.defaultPrevented).toBe(true);

    await act(async () => {
      pending.resolve();
      await Promise.resolve();
    });

    expect(confirm).toBeEnabled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('keeps the dialog usable when the async confirm rejects', async () => {
    renderDialog({ onConfirm: () => Promise.reject(new Error('failed')) });
    const confirm = screen.getByRole('button', { name: 'Delete' });

    await act(async () => {
      fireEvent.click(confirm);
      await Promise.resolve();
    });

    expect(confirm).toBeEnabled();
  });

  it('renders an assertive solid error alert when error is provided', () => {
    renderDialog({ error: 'Could not delete account.' });

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Could not delete account.');
    expect(alert).toHaveAttribute('aria-live', 'assertive');
    expect(alert).toHaveClass('alert-error');
    expect(alert).not.toHaveClass('alert-soft');
  });
});

function deferred() {
  const resolvers: Array<() => void> = [];
  const promise = new Promise<void>((resolve) => {
    resolvers.push(resolve);
  });
  return {
    promise,
    resolve: () => {
      for (const resolve of resolvers) {
        resolve();
      }
    },
  };
}
