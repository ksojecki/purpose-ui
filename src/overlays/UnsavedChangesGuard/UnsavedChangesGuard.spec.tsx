import { fireEvent, render, screen } from '@testing-library/react';
import { UnsavedChangesGuard, type NavigationBlocker } from './UnsavedChangesGuard';

function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
}

function closeDialog(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
}

function fireBeforeUnload() {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event;
}

describe('UnsavedChangesGuard', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = closeDialog;
  });

  it('cancels beforeunload while there are unsaved changes', () => {
    render(<UnsavedChangesGuard when />);

    expect(fireBeforeUnload().defaultPrevented).toBe(true);
  });

  it('registers no beforeunload listener when nothing is unsaved', () => {
    const add = vi.spyOn(window, 'addEventListener');
    render(<UnsavedChangesGuard when={false} />);

    expect(add).not.toHaveBeenCalledWith('beforeunload', expect.any(Function));
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
    add.mockRestore();
  });

  it('removes the listener when the changes are saved or the guard unmounts', () => {
    const { rerender, unmount } = render(<UnsavedChangesGuard when />);

    rerender(<UnsavedChangesGuard when={false} />);
    expect(fireBeforeUnload().defaultPrevented).toBe(false);

    rerender(<UnsavedChangesGuard when />);
    unmount();
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });

  it('shows no dialog until a navigation is blocked', () => {
    render(<UnsavedChangesGuard blocker={{ state: 'unblocked' }} when />);

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('lets a blocked navigation proceed when the user leaves', () => {
    const blocker: NavigationBlocker = {
      proceed: vi.fn<() => void>(),
      reset: vi.fn<() => void>(),
      state: 'blocked',
    };
    render(<UnsavedChangesGuard blocker={blocker} when />);

    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));

    expect(blocker.proceed).toHaveBeenCalledTimes(1);
    expect(blocker.reset).not.toHaveBeenCalled();
  });

  it('resets a blocked navigation when the user stays', () => {
    const blocker: NavigationBlocker = {
      proceed: vi.fn<() => void>(),
      reset: vi.fn<() => void>(),
      state: 'blocked',
    };
    render(<UnsavedChangesGuard blocker={blocker} when />);

    fireEvent.click(screen.getByRole('button', { name: 'Stay' }));

    expect(blocker.reset).toHaveBeenCalledTimes(1);
    expect(blocker.proceed).not.toHaveBeenCalled();
  });

  it('uses the proceed purpose and a custom title', () => {
    render(<UnsavedChangesGuard blocker={{ state: 'blocked' }} title="Discard the draft?" when />);

    expect(screen.getByRole('dialog', { name: 'Discard the draft?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Leave' }).classList).toContain('btn-primary');
  });
});
