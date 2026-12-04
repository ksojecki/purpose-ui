export type ClipboardResult = 'copied' | 'failed';

/** Writes `value` to the clipboard. The clipboard can be missing or refuse the write, which counts as `failed`. */
export async function writeClipboard(value: string): Promise<ClipboardResult> {
  try {
    await navigator.clipboard.writeText(value);
    return 'copied';
  } catch {
    return 'failed';
  }
}
