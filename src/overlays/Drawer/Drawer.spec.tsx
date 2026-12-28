import { readFileSync } from 'node:fs';
import { useState } from 'react';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { render } from '../../internal/renderWithIcons';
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
    expect(container.querySelector('[data-drawer-panel]')?.getAttribute('data-side')).toBe('start');

    rerender(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open side="end" title="Filters">
        <p>Content</p>
      </Drawer>,
    );
    expect(container.querySelector('[data-drawer-panel]')?.getAttribute('data-side')).toBe('end');
  });

  // The slide and the backdrop fade are transitions in theme.css, so closing animates as well.
  it('slides with transitions that run both ways and stop under reduced motion', () => {
    const css = readFileSync('theme.css', 'utf8');

    expect(css).toMatch(
      /dialog\[data-drawer\] \{\s*transition:\s*display var\(--motion-slow\) allow-discrete,\s*overlay var\(--motion-slow\) allow-discrete;/,
    );
    expect(css).toMatch(/dialog\[data-drawer\]\[open\] \[data-drawer-panel\] \{\s*translate: 0 0;/);
    expect(css).toMatch(
      /@starting-style \{[^}]*\}\s*dialog\[data-drawer\]\[open\] \[data-drawer-panel\] \{\s*translate: var\(--drawer-offset\) 0;/,
    );
    expect(css).toMatch(
      /\[data-drawer-panel\]\[data-side='end'\],\s*\[dir='rtl'\] \[data-drawer-panel\]\[data-side='start'\],\s*\[dir='rtl'\] \[dir='ltr'\] \[data-drawer-panel\]\[data-side='end'\] \{\s*--drawer-offset: 100%;/,
    );
    expect(css).toMatch(
      /\[dir='rtl'\] \[data-drawer-panel\]\[data-side='end'\],\s*\[dir='rtl'\] \[dir='ltr'\] \[data-drawer-panel\]\[data-side='start'\] \{\s*--drawer-offset: -100%;/,
    );
    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*dialog\[data-drawer\],\s*dialog\[data-drawer\]::backdrop,\s*\[data-drawer-panel\] \{\s*transition: none;/,
    );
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
    expect(document.activeElement).toBe(opener);
  });

  it('moves initial focus into the panel, not the backdrop', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));

    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.getAttribute('aria-hidden')).toBeNull();
  });

  it('keeps the backdrop after the panel so native focus selection reaches the panel first', () => {
    const { container } = render(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    const dialog = container.querySelector('dialog');
    expect(dialog?.lastElementChild?.getAttribute('aria-hidden')).toBe('true');
  });

  it('does not let a pointer press on the backdrop take focus, but still closes on click', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = render(
      <Drawer onOpenChange={onOpenChange} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );
    const backdrop = container.querySelector('dialog')?.lastElementChild as HTMLElement;

    const pressNotPrevented = fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);

    expect(pressNotPrevented).toBe(false);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  // jsdom has no layout or :has() scroll locking, so the CSS rule is only checked as a marker the rule targets.
  it('marks the dialog so the root scroll lock applies while it is open', () => {
    const { container } = render(
      <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open title="Filters">
        <p>Content</p>
      </Drawer>,
    );

    expect(container.querySelector('dialog')?.hasAttribute('data-drawer')).toBe(true);
  });
});
