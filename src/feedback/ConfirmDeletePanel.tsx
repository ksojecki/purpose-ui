import type { ReactNode } from 'react';
import { IconButton } from '../actions';
import { joinClassNames } from '../internal/classNames';
import { Icon } from '../internal/Icon';
import { Alert } from './Alert';

export interface ConfirmDeletePanelProps {
  /** Content shown before the warning, such as a reassignment choice. */
  children?: ReactNode;
  className?: string;
  /** Non-announced warning about what the delete does. */
  warning?: ReactNode;
  /** Error from the last attempt, announced as an alert. */
  error?: ReactNode;
  /**
   * Disables both buttons while the delete request runs.
   *
   * @default false
   */
  saving?: boolean;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Inline confirmation for a destructive action: optional content, warning, error, then cancel and delete.
 *
 * @example
 * ```tsx
 * <ConfirmDeletePanel
 *   cancelLabel="Keep"
 *   confirmLabel="Delete"
 *   onCancel={close}
 *   onConfirm={remove}
 *   saving={isDeleting}
 *   warning="The invoice and its payments are removed."
 * />
 * ```
 *
 * @intent confirm delete, inline delete confirmation
 */
export const ConfirmDeletePanel = ({
  cancelLabel,
  children,
  className,
  confirmLabel,
  error,
  onCancel,
  onConfirm,
  saving = false,
  warning,
}: ConfirmDeletePanelProps) => (
  <div className={joinClassNames('animate-fade-in space-y-3', className)}>
    {children}
    {warning ? (
      <Alert announce={false} emphasis="normal" purpose="warning">
        {warning}
      </Alert>
    ) : null}
    {error ? (
      <Alert emphasis="high" purpose="error">
        {error}
      </Alert>
    ) : null}
    <div className="flex justify-end gap-2">
      <IconButton
        disabled={saving}
        icon={<Icon name="close" />}
        label={cancelLabel}
        onClick={onCancel}
        size="sm"
      />
      <IconButton
        disabled={saving}
        label={confirmLabel}
        onClick={onConfirm}
        purpose="delete"
        size="sm"
      />
    </div>
  </div>
);
