import { TbShare } from '../icons';
import { writeClipboard } from '../internal/clipboard';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';
import { useLiveStatus } from '../internal/useLiveStatus';

export type ShareResult = 'shared' | 'copied' | 'failed';

export interface ShareButtonProps extends Omit<IntentActionProps, 'onClick'> {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Share'
   */
  label?: string;
  /** Address to share. */
  url: string;
  /** Title for the share sheet. */
  title?: string;
  /** Text for the share sheet. */
  text?: string;
  /**
   * Announced after the link is copied because the browser has no share sheet.
   *
   * @default 'Link copied'
   */
  copiedLabel?: string;
  /**
   * Announced when sharing and copying both fail.
   *
   * @default 'Sharing failed'
   */
  failedLabel?: string;
  /** Called after each attempt, for example to show a toast. A share the user cancels does not call it. */
  onShareResult?: (result: ShareResult) => void;
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError';
}

type ShareOutcome = ShareResult | 'cancelled';

async function shareOrCopy(data: {
  url: string;
  title?: string;
  text?: string;
}): Promise<ShareOutcome> {
  if (typeof navigator.share !== 'function') {
    return writeClipboard(data.url);
  }
  try {
    await navigator.share(data);
    return 'shared';
  } catch (error) {
    return isAbortError(error) ? 'cancelled' : 'failed';
  }
}

/**
 * Shares a link with the share sheet where the browser has one, and otherwise copies it to the clipboard
 * and announces it. A `utility` action with a share icon.
 *
 * @example
 * ```tsx
 * <ShareButton title="Pancakes" url={window.location.href} />
 * ```
 *
 * @intent share
 */
export function ShareButton({
  copiedLabel = 'Link copied',
  failedLabel = 'Sharing failed',
  label = 'Share',
  onShareResult,
  text,
  title,
  url,
  ...props
}: ShareButtonProps) {
  const { status, announce } = useLiveStatus();

  async function share() {
    const outcome = await shareOrCopy({ url, title, text });
    if (outcome === 'cancelled') {
      return;
    }
    if (outcome === 'copied') {
      announce(copiedLabel);
    }
    if (outcome === 'failed') {
      announce(failedLabel);
    }
    onShareResult?.(outcome);
  }

  return (
    <span className="relative inline-flex">
      <IntentButton
        {...props}
        icon={<TbShare />}
        label={label}
        onClick={() => void share()}
        purpose="utility"
      />
      <output className="sr-only">{status}</output>
    </span>
  );
}
