export type DownloadResult = 'saved' | 'failed';

/**
 * Saves a blob through an object URL on a temporary anchor. The URL is revoked after the click,
 * so the file does not stay in memory.
 */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}

/** Builds a file with `getFile` and saves it as `filename`. A rejection or a failed save resolves to `failed`. */
export async function saveGeneratedFile(
  getFile: () => Promise<Blob>,
  filename: string,
): Promise<DownloadResult> {
  try {
    saveBlob(await getFile(), filename);
    return 'saved';
  } catch {
    return 'failed';
  }
}
