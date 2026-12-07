import { createElement, useState, type ReactElement } from 'react';
import { saveGeneratedFile, type DownloadResult } from '../internal/saveBlob';
import { LiveRegion, useLiveStatus } from '../internal/useLiveStatus';

export type { DownloadResult };

/** A file the app builds on demand. */
export interface GeneratedFile {
  /** Builds the file. */
  getFile: () => Promise<Blob>;
  /** Name the file is saved under. */
  filename: string;
}

export interface UseDownloadOptions<File extends GeneratedFile = GeneratedFile> {
  /**
   * Announced after the file is saved.
   *
   * @default 'Download complete'
   */
  savedLabel?: string;
  /**
   * Announced when `getFile` rejects or the file cannot be saved.
   *
   * @default 'Download failed'
   */
  failedLabel?: string;
  /** Called after each attempt with the file that was asked for, for example to show a toast. */
  onDownloadResult?: (result: DownloadResult, file: File) => void;
}

export interface UseDownloadResult<File extends GeneratedFile = GeneratedFile> {
  /** Builds the file, saves it and announces the result. */
  run: (file: File) => Promise<DownloadResult>;
  /** `true` while the file is being built. */
  isPending: boolean;
  /** The last result. */
  result: DownloadResult | undefined;
  /** Polite live region with the announcement. Render it once. */
  liveRegion: ReactElement;
}

/**
 * Builds a file and saves it from any control, and announces the result. For a file the server already has,
 * use a link with the `download` attribute, or `DownloadButton` with `href`.
 *
 * @example
 * ```tsx
 * const download = useDownload();
 * <Button disabled={download.isPending} onClick={() => void download.run({ filename: 'rows.csv', getFile: buildCsv })}>
 *   CSV
 * </Button>
 * {download.liveRegion}
 * ```
 *
 * @intent download, save file, export
 */
export function useDownload<File extends GeneratedFile = GeneratedFile>({
  failedLabel = 'Download failed',
  onDownloadResult,
  savedLabel = 'Download complete',
}: UseDownloadOptions<File> = {}): UseDownloadResult<File> {
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<DownloadResult>();
  const { status, announce } = useLiveStatus();

  async function run(file: File) {
    setIsPending(true);
    const next = await saveGeneratedFile(file.getFile, file.filename);
    setIsPending(false);
    setResult(next);
    announce(next === 'saved' ? savedLabel : failedLabel);
    onDownloadResult?.(next, file);
    return next;
  }

  return { run, isPending, result, liveRegion: createElement(LiveRegion, { status }) };
}
