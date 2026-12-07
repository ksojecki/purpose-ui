import { createElement, useEffect, useState, type ReactElement } from 'react';
import { writeClipboard, type ClipboardResult } from '../internal/clipboard';
import { LiveRegion, useLiveStatus } from '../internal/useLiveStatus';

export type CopyResult = ClipboardResult;

export interface UseCopyOptions {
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
}

export interface UseCopyResult {
  /** Writes `value` to the clipboard and announces the result. */
  run: (value: string) => Promise<CopyResult>;
  /** `true` while the clipboard write is pending. */
  isPending: boolean;
  /** The last result. It and the announcement clear two seconds after it arrives. */
  result: CopyResult | undefined;
  /** Polite live region with the announcement. Render it once. */
  liveRegion: ReactElement;
}

const RESET_MS = 2000;

/**
 * Copies text to the clipboard from any control, such as a button or a menu item, and announces the result.
 *
 * @example
 * ```tsx
 * const copy = useCopy({ copiedLabel: 'Link copied' });
 * <MenuButton onClick={() => void copy.run(url)}>Copy link</MenuButton>
 * {copy.liveRegion}
 * ```
 *
 * @intent copy, clipboard
 */
export function useCopy({
  copiedLabel = 'Copied',
  failedLabel = 'Copying failed',
  onCopyResult,
}: UseCopyOptions = {}): UseCopyResult {
  const [isPending, setIsPending] = useState(false);
  // A new object restarts the reset timer on repeated copies.
  const [last, setLast] = useState<{ value: CopyResult }>();
  const { status, announce, clear } = useLiveStatus();

  useEffect(() => {
    if (!last) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setLast(undefined);
      clear();
    }, RESET_MS);
    return () => clearTimeout(timer);
  }, [last, clear]);

  async function run(value: string) {
    setIsPending(true);
    const result = await writeClipboard(value);
    setIsPending(false);
    setLast({ value: result });
    announce(result === 'copied' ? copiedLabel : failedLabel);
    onCopyResult?.(result);
    return result;
  }

  return { run, isPending, result: last?.value, liveRegion: createElement(LiveRegion, { status }) };
}
