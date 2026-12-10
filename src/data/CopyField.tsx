import { useId, type ReactNode } from 'react';
import { CopyButton } from '../actions/CopyButton';
import type { CopyResult } from '../actions/useCopy';
import { joinClassNames } from '../internal/classNames';

export interface CopyFieldProps {
  /** Visible label that names the value, such as "Access token". */
  label: string;
  /** Text shown in full and written to the clipboard. */
  value: string;
  /** Short note under the value, such as "Shown once." It describes the field for screen readers. */
  hint?: ReactNode;
  /**
   * Visible text of the copy button.
   *
   * @default 'Copy'
   */
  copyLabel?: string;
  /**
   * Announced after a successful copy.
   *
   * @default 'Copied'
   */
  copiedLabel?: string;
  /**
   * Announced when the clipboard is unavailable or refuses the write.
   *
   * @default 'Copying failed'
   */
  failedLabel?: string;
  /** Called with the result of each copy, for analytics or a toast. */
  onCopyResult?: (result: CopyResult) => void;
  className?: string;
}

/**
 * A labelled, read-only value with a copy button: an access token, an ID or a link. The value is
 * monospace and wraps, so a long token is never cut off, and one click selects all of it.
 *
 * To show a secret once, put it in a `ModalWindow` with a soft warning `Alert`, not inside an alert.
 *
 * @example
 * ```tsx
 * <CopyField hint="Shown once. Store it somewhere safe." label="Access token" value={token} />
 * ```
 *
 * @intent copy value, token, api key, secret, share link, id
 */
export function CopyField({
  className,
  copiedLabel,
  copyLabel = 'Copy',
  failedLabel,
  hint,
  label,
  onCopyResult,
  value,
}: CopyFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    // A fieldset is a native group: its legend names it, so the button is announced inside "Access token".
    <fieldset
      aria-describedby={hint === undefined ? undefined : hintId}
      className={joinClassNames('flex min-w-0 flex-col gap-1.5', className)}
    >
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex items-start gap-2 rounded-[calc(var(--radius-field)+0.25rem)] border border-(--hairline) bg-base-200 p-1">
        <span className="min-w-0 flex-1 px-2 py-1.5 font-mono text-sm leading-5 break-all select-all">
          {value}
        </span>
        <CopyButton
          copiedLabel={copiedLabel}
          failedLabel={failedLabel}
          iconOnly={false}
          label={copyLabel}
          onCopyResult={onCopyResult}
          purpose="utility"
          size="sm"
          value={value}
        />
      </div>
      {hint === undefined ? null : (
        <span className="text-sm text-base-content/70" id={hintId}>
          {hint}
        </span>
      )}
    </fieldset>
  );
}
