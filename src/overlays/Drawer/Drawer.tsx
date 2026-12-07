import { useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { IconButton } from '../../actions/IconButton';
import { Heading } from '../../typography/Heading';

export type DrawerSide = 'start' | 'end';

export type DrawerProps = {
  /** Whether the drawer is shown. */
  open: boolean;
  /** Called with `false` when Escape, the close button or the backdrop asks to close. */
  onOpenChange: (open: boolean) => void;
  /** Heading of the drawer. It is also the accessible name of the dialog. */
  title: string;
  /**
   * Edge the panel slides in from.
   *
   * @default 'start'
   */
  side?: DrawerSide;
  /**
   * Accessible name of the close button.
   *
   * @default 'Close'
   */
  closeLabel?: string;
  /** Panel content. */
  children: ReactNode;
};

// Literal class names so Tailwind's scanner picks them up. The slide itself lives in theme.css.
const SIDE_CLASS_NAMES: Record<DrawerSide, string> = {
  start: 'me-auto',
  end: 'ms-auto',
};

/**
 * Side panel on a native `<dialog>`. It traps focus, makes the page behind it inert and returns focus to the opener when it closes.
 * Escape, the close button and a click on the backdrop call `onOpenChange(false)`. The panel slides in and back out while the backdrop fades; neither moves when the user prefers reduced motion.
 *
 * @example
 * ```tsx
 * <Drawer onOpenChange={setOpen} open={open} side="end" title="Filters">
 *   <Checkbox label="In stock" />
 * </Drawer>
 * ```
 *
 * @intent drawer, side panel, slide-in panel
 */
export const Drawer = ({
  open,
  onOpenChange,
  title,
  side = 'start',
  closeLabel = 'Close',
  children,
}: DrawerProps) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (open && !dialog.open) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      showDialog(dialog);
      // Start inside the panel so Enter cannot activate the backdrop.
      panelRef.current?.focus();
    }
    if (!open && dialog.open) {
      closeDialog(dialog);
      // The platform restores focus too, but not when the panel itself held focus in every browser.
      if (openerRef.current?.isConnected) {
        openerRef.current.focus();
      }
      openerRef.current = null;
    }
  }, [open]);

  return (
    <dialog
      aria-labelledby={titleId}
      data-drawer=""
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 open:flex"
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      ref={dialogRef}
    >
      <div
        className={`relative z-10 flex h-full w-80 max-w-full flex-col gap-4 overflow-y-auto paper-overlay bg-base-100 p-6 text-base-content outline-none ${SIDE_CLASS_NAMES[side]}`}
        data-drawer-panel=""
        data-side={side}
        ref={panelRef}
        tabIndex={-1}
      >
        <Heading id={titleId} level={3}>
          {title}
        </Heading>
        <IconButton
          className="absolute end-4 top-4 rounded-full"
          label={closeLabel}
          purpose="dismiss"
          onClick={() => onOpenChange(false)}
          size="sm"
        />
        {children}
      </div>
      <button
        aria-hidden="true"
        className="absolute inset-0 z-0 cursor-default"
        onClick={() => onOpenChange(false)}
        onMouseDown={(event) => event.preventDefault()}
        tabIndex={-1}
        type="button"
      />
    </dialog>
  );
};

function showDialog(dialog: HTMLDialogElement) {
  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
    return;
  }
  dialog.setAttribute('open', '');
}

function closeDialog(dialog: HTMLDialogElement) {
  if (typeof dialog.close === 'function') {
    dialog.close();
    return;
  }
  dialog.removeAttribute('open');
}
