import { useEffect, useState, type ButtonHTMLAttributes } from 'react';
import { IconButton, type IconButtonSize } from './IconButton';
import { TbCheck, TbCopy, TbX } from '../icons';
import { writeClipboard, type ClipboardResult } from '../internal/clipboard';
import type { ActionPurpose } from '../internal/purpose';

export type CopyResult = ClipboardResult;

export interface CopyButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'onClick' | 'type' | 'value'
> {
  /** Text written to the clipboard. */
  value: string;
  /**
   * Accessible name and tooltip, such as "Copy link".
   *
   * @default 'Copy'
   */
  label?: string;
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
  /** Called after each attempt, for example to show a toast. */
  onCopyResult?: (result: CopyResult) => void;
  /** Semantic action meaning, as on `IconButton`. Without it the button is a ghost button. */
  purpose?: ActionPurpose;
  /** Button size. */
  size?: IconButtonSize;
}

const RESET_MS = 2000;

// The result icon replaces the copy icon, so it mounts fresh and pops in when the result appears.
const RESULT_ICONS = {
  copied: <TbCheck className="animate-scale-in" />,
  failed: <TbX className="animate-scale-in" />,
};

/**
 * Icon button that copies `value` to the clipboard and confirms the result for two seconds.
 *
 * @example
 * ```tsx
 * <CopyButton label="Copy link" value={shareUrl} />
 * ```
 *
 * @intent copy, clipboard
 */
export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  failedLabel = 'Copying failed',
  onCopyResult,
  ...rest
}: CopyButtonProps) {
  const [result, setResult] = useState<{ value: CopyResult; attempt: number }>();

  useEffect(() => {
    if (!result) {
      return undefined;
    }
    const timer = setTimeout(() => setResult(undefined), RESET_MS);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    const next = await writeClipboard(value);
    // A new object restarts the reset timer on repeated clicks.
    setResult((previous) => ({ value: next, attempt: (previous?.attempt ?? 0) + 1 }));
    onCopyResult?.(next);
  };

  const message = result ? { copied: copiedLabel, failed: failedLabel }[result.value] : '';
  // Screen readers only announce a changed live region, so a repeated result alternates a trailing no-break space.
  const status = result && result.attempt % 2 === 0 ? `${message}\u00A0` : message;

  return (
    <span className="relative inline-flex">
      <IconButton
        {...rest}
        icon={result ? RESULT_ICONS[result.value] : <TbCopy />}
        label={label}
        onClick={() => void copy()}
        type="button"
      />
      <output className="sr-only">{status}</output>
    </span>
  );
}
