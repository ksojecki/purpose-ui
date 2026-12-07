import { createElement, useState, type ReactElement } from 'react';
import { writeClipboard } from '../internal/clipboard';
import { LiveRegion, useLiveStatus } from '../internal/useLiveStatus';

export type ShareResult = 'shared' | 'copied' | 'failed';

/** What to share. */
export interface ShareData {
  /** Address to share. */
  url: string;
  /** Title for the share sheet. */
  title?: string;
  /** Text for the share sheet. */
  text?: string;
}

export interface UseShareOptions {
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

export interface UseShareResult {
  /** Opens the share sheet, or copies the link where there is none. Resolves to `cancelled` when the user closes the sheet. */
  run: (data: ShareData) => Promise<ShareResult | 'cancelled'>;
  /** `true` while the share sheet is open or the link is being copied. */
  isPending: boolean;
  /** The last result. A cancelled share leaves it unchanged. */
  result: ShareResult | undefined;
  /** Polite live region with the announcement. Render it once. */
  liveRegion: ReactElement;
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError';
}

type ShareOutcome = ShareResult | 'cancelled';

async function shareOrCopy(data: ShareData): Promise<ShareOutcome> {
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
 * Shares a link with the share sheet where the browser has one, and otherwise copies it and announces it.
 * Works from any control, such as a button, a menu item or a dock entry.
 *
 * @example
 * ```tsx
 * const share = useShare();
 * <MenuButton onClick={() => void share.run({ title: 'Pancakes', url })}>Share</MenuButton>
 * {share.liveRegion}
 * ```
 *
 * @intent share
 */
export function useShare({
  copiedLabel = 'Link copied',
  failedLabel = 'Sharing failed',
  onShareResult,
}: UseShareOptions = {}): UseShareResult {
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<ShareResult>();
  const { status, announce } = useLiveStatus();

  async function run(data: ShareData) {
    setIsPending(true);
    const outcome = await shareOrCopy(data);
    setIsPending(false);
    if (outcome === 'cancelled') {
      return outcome;
    }
    if (outcome === 'copied') {
      announce(copiedLabel);
    }
    if (outcome === 'failed') {
      announce(failedLabel);
    }
    setResult(outcome);
    onShareResult?.(outcome);
    return outcome;
  }

  return { run, isPending, result, liveRegion: createElement(LiveRegion, { status }) };
}
