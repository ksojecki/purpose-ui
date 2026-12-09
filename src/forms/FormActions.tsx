import type { ReactNode } from 'react';
import { Button } from '../actions/Button';
import { Alert } from '../feedback/Alert';

export interface FormActionsProps {
  /** Shown above the buttons as an assertive error alert. */
  error?: ReactNode;
  /**
   * Disables the buttons and switches the save label to `savingLabel`.
   *
   * @default false
   */
  saving?: boolean;
  saveLabel: ReactNode;
  savingLabel?: ReactNode;
  /**
   * Text of the cancel button. Only used when `onCancel` is provided.
   *
   * @default 'Cancel'
   */
  cancelLabel?: ReactNode;
  /** Called when the cancel button is clicked. Omit to render only the submit button. */
  onCancel?: () => void;
  className?: string;
}

/**
 * Error alert plus submit and optional cancel buttons for the end of a form.
 *
 * @example
 * ```tsx
 * <FormActions
 *   cancelLabel="Cancel"
 *   error={saveError}
 *   onCancel={close}
 *   saveLabel="Save"
 *   saving={isSaving}
 *   savingLabel="Saving"
 * />
 * ```
 *
 * @intent form actions, save and cancel, form buttons
 */
export const FormActions = ({
  cancelLabel = 'Cancel',
  className,
  error,
  onCancel,
  saveLabel,
  saving = false,
  savingLabel,
}: FormActionsProps) => (
  <div className={className}>
    {error ? (
      <Alert aria-live="assertive" className="mb-3" emphasis="high" purpose="error">
        {error}
      </Alert>
    ) : null}
    <div className="flex gap-2">
      <Button disabled={saving} purpose="save" size="sm" type="submit">
        {saving && savingLabel ? savingLabel : saveLabel}
      </Button>
      {onCancel !== undefined ? (
        <Button disabled={saving} onClick={onCancel} purpose="cancel" size="sm">
          {cancelLabel}
        </Button>
      ) : null}
    </div>
  </div>
);
