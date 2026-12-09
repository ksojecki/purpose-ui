import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../actions/Button';
import { Alert } from '../../feedback/Alert';
import { NativeDialog, type DialogSize } from '../ModalWindow/ModalWindow';

export type ConfirmDialogPurpose = 'confirm' | 'proceed' | 'delete';

export interface ConfirmDialogProps {
  /**
   * Accessible name of the invisible backdrop button that cancels the dialog. Keep it different from `cancelLabel`.
   *
   * @default 'Close'
   */
  backdropLabel?: string;
  /** The question, and what the step does. */
  children: ReactNode;
  /**
   * Text of the cancel button.
   *
   * @default 'Cancel'
   */
  cancelLabel?: string;
  /**
   * Text of the confirm button. Name the step ("Delete account"), not "OK".
   *
   * @default 'Confirm'
   */
  confirmLabel?: string;
  /** Shown below the body as an assertive error alert. */
  error?: ReactNode;
  /** Called by the cancel button, Escape and the backdrop. */
  onCancel: () => void;
  /**
   * Called by the confirm button. Return a promise to keep the dialog open, with loading on the button,
   * until it settles. A rejected promise leaves the dialog open, so show the error from your own handler.
   */
  onConfirm: () => void | Promise<void>;
  /** Whether the dialog is shown. The parent owns it and closes it from `onCancel` or after `onConfirm`. */
  open: boolean;
  /**
   * What the confirm button means: `confirm` or `proceed` is solid primary, `delete` solid error.
   *
   * @default 'confirm'
   */
  purpose?: ConfirmDialogPurpose;
  /**
   * Dialog width.
   *
   * @default 'sm'
   */
  size?: DialogSize;
  title: string;
}

/**
 * Asks the user to confirm a step before it happens. A modal dialog with cancel and confirm buttons; focus starts on cancel,
 * the safe choice. Use `ConfirmDeletePanel` for a delete that stays inline.
 *
 * @example
 * ```tsx
 * <ConfirmDialog
 *   confirmLabel="Delete account"
 *   onCancel={close}
 *   onConfirm={removeAccount}
 *   open={isOpen}
 *   purpose="delete"
 *   title="Delete account?"
 * >
 *   The account and its transactions are removed.
 * </ConfirmDialog>
 * ```
 *
 * @intent asking for confirmation, confirm dialog, are you sure
 */
export function ConfirmDialog({
  backdropLabel = 'Close',
  cancelLabel = 'Cancel',
  children,
  confirmLabel = 'Confirm',
  error,
  onCancel,
  onConfirm,
  open,
  purpose = 'confirm',
  size = 'sm',
  title,
}: ConfirmDialogProps) {
  const [confirming, setConfirming] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  // The native dialog focuses its first control, which can be a field in `children`; the safe choice is cancel.
  useEffect(() => {
    if (open) {
      actionsRef.current?.querySelector('button')?.focus();
    }
  }, [open]);

  async function confirm() {
    const result = onConfirm();
    if (!(result instanceof Promise)) {
      return;
    }
    setConfirming(true);
    try {
      await result;
    } catch {
      // The dialog stays open; the caller's handler is where the failure is shown.
    } finally {
      setConfirming(false);
    }
  }

  return (
    <NativeDialog
      backdropLabel={backdropLabel}
      onClose={onCancel}
      open={open}
      saving={confirming}
      size={size}
      title={title}
    >
      <div className="py-4">
        {children}
        {error ? (
          <Alert aria-live="assertive" className="mt-3" emphasis="high" purpose="error">
            {error}
          </Alert>
        ) : null}
      </div>
      <div className="modal-action" ref={actionsRef}>
        <Button disabled={confirming} onClick={onCancel} purpose="cancel">
          {cancelLabel}
        </Button>
        <Button
          emphasis="high"
          isLoading={confirming}
          onClick={() => void confirm()}
          purpose={purpose}
        >
          {confirmLabel}
        </Button>
      </div>
    </NativeDialog>
  );
}
