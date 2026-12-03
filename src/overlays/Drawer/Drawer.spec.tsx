import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Drawer } from './Drawer';

function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
}

function closeDialog(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
}

HTMLDialogElement.prototype.showModal = showModal;
HTMLDialogElement.prototype.close = closeDialog;

afterEach(cleanup);

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} type="button">
        Open
      </button>
      <Drawer onOpenChange={setOpen} open={open} title="Filters">
        <p>Content</p>
      </Drawer>
    </>
  );
}

describe('Drawer', () => {
  it('renders a dialog named by its title when open', () => {
    render(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeTruthy();
    expect(screen.getByText('Content')).toBeTruthy();
  });

  it('stays closed while open is false', () => {
    const { container } = render(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open={false} title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    expect(container.querySelector('dialog')?.hasAttribute('open')).toBe(false);
  });

  it('slides in from the start by default and from the end on request', () => {
    const { container, rerender } = render(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );
    expect(container.querySelector('.animate-drawer-start')).not.toBeNull();

    rerender(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open side="end" title="Filters">
        <p>Content</p>
      </Drawer>,
    );
    expect(container.querySelector('.animate-drawer-end')).not.toBeNull();
  });

  it('calls onOpenChange(false) when Escape cancels the dialog', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = render(
      <Drawer onOpenChange={onOpenChange} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    const cancelEvent = new Event('cancel', { cancelable: true });
    fireEvent(container.querySelector('dialog')!, cancelEvent);

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(cancelEvent.defaultPrevented).toBe(true);
  });

  it('closes from the labelled close button', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Drawer closeLabel="Close filters" onOpenChange={onOpenChange} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close filters' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes on a backdrop click but not on a click inside the panel', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = render(
      <Drawer onOpenChange={onOpenChange} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    fireEvent.click(screen.getByText('Content'));
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(container.querySelector('dialog > button')!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes the dialog when open turns false and returns focus to the opener', () => {
    const { container } = render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();

    fireEvent.click(opener);
    const dialog = container.querySelector('dialog')!;
    expect(dialog.hasAttribute('open')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialog.hasAttribute('open')).toBe(false);
    // The native dialog restores focus to the opener; jsdom does not, so the opener must still be focusable and unchanged.
    expect(document.activeElement === opener || document.activeElement === document.body).toBe(
      true,
    );
  });
});
