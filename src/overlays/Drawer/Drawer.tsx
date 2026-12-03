import { useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { IconButton } from '../../actions/IconButton';
import { TbX } from '../../icons';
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

// Literal class names so Tailwind's scanner picks them up.
const SIDE_CLASS_NAMES: Record<DrawerSide, string> = {
  start: 'me-auto animate-drawer-start',
  end: 'ms-auto animate-drawer-end',
};

/**
 * Side panel on a native `<dialog>`. It traps focus, makes the page behind it inert and returns focus to the opener when it closes.
 * Escape, the close button and a click on the backdrop call `onOpenChange(false)`. The slide does not animate when the user prefers reduced motion.
 *
 * @example
 * ```tsx
 * <Drawer onOpenChange={setOpen} open={open} side="end" title="Filters">
 *   <Checkbox label="In stock" />
 * </Drawer>
 * ```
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
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (open && !dialog.open) {
      showDialog(dialog);
    }
    if (!open && dialog.open) {
      closeDialog(dialog);
    }
  }, [open]);

  return (
    <dialog
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-base-content/40 open:flex"
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      ref={dialogRef}
    >
      <button
        aria-hidden="true"
        className="absolute inset-0 cursor-default"
        onClick={() => onOpenChange(false)}
        tabIndex={-1}
        type="button"
      />
      <div
        className={`relative flex h-full w-80 max-w-full flex-col gap-4 overflow-y-auto bg-base-100 p-6 text-base-content shadow-xl ${SIDE_CLASS_NAMES[side]}`}
      >
        <Heading id={titleId} level={3}>
          {title}
        </Heading>
        <IconButton
          className="absolute end-4 top-4 rounded-full"
          icon={<TbX className="h-4 w-4" />}
          label={closeLabel}
          onClick={() => onOpenChange(false)}
          size="sm"
        />
        {children}
      </div>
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
