import { useState } from 'react';
import { buttonClassName, useButtonSize, type ButtonProps } from './Button';
import { TbDownload } from '../icons';
import { IntentButton } from '../internal/IntentButton';
import { saveGeneratedFile, type DownloadResult } from '../internal/saveBlob';
import { useLiveStatus } from '../internal/useLiveStatus';

export type { DownloadResult };

interface DownloadCommonProps extends Pick<
  ButtonProps,
  'className' | 'emphasis' | 'fullWidth' | 'size'
> {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Download'
   */
  label?: string;
  /**
   * Show only the icon. `label` still names the button and shows as its tooltip.
   *
   * @default false
   */
  iconOnly?: boolean;
}

/** A file the server already has: a link with the `download` attribute. */
export interface DownloadLinkProps extends DownloadCommonProps {
  href: string;
  /** Name the browser saves the file under. Without it the browser picks one. */
  filename?: string;
  getFile?: never;
}

/** A file the app builds on demand. */
export interface GeneratedDownloadProps extends DownloadCommonProps, Pick<ButtonProps, 'disabled'> {
  /** Builds the file. The button shows loading until the promise settles. */
  getFile: () => Promise<Blob>;
  /** Name the file is saved under. */
  filename: string;
  href?: never;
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
  /** Called after each attempt, for example to show a toast. */
  onDownloadResult?: (result: DownloadResult) => void;
}

export type DownloadButtonProps = DownloadLinkProps | GeneratedDownloadProps;

function DownloadLink({
  className,
  emphasis,
  filename,
  fullWidth,
  href,
  iconOnly = false,
  label = 'Download',
  size,
}: DownloadLinkProps) {
  const resolvedSize = useButtonSize(size);
  return (
    <a
      aria-label={iconOnly ? label : undefined}
      className={buttonClassName({
        className,
        emphasis,
        fullWidth,
        purpose: 'utility',
        size: resolvedSize,
        square: iconOnly,
      })}
      download={filename ?? true}
      href={href}
      title={iconOnly ? label : undefined}
    >
      <TbDownload />
      {iconOnly ? null : label}
    </a>
  );
}

function GeneratedDownload({
  failedLabel = 'Download failed',
  filename,
  getFile,
  label = 'Download',
  onDownloadResult,
  savedLabel = 'Download complete',
  ...props
}: GeneratedDownloadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { status, announce } = useLiveStatus();

  async function download() {
    setIsLoading(true);
    const result = await saveGeneratedFile(getFile, filename);
    setIsLoading(false);
    announce(result === 'saved' ? savedLabel : failedLabel);
    onDownloadResult?.(result);
  }

  return (
    <span className="relative inline-flex">
      <IntentButton
        {...props}
        icon={<TbDownload />}
        isLoading={isLoading}
        label={label}
        onClick={() => void download()}
        purpose="utility"
      />
      <output className="sr-only">{status}</output>
    </span>
  );
}

/**
 * Saves a file. Pass `href` for a file that exists, or `getFile` and `filename` for one the app builds,
 * such as a CSV from the rows on screen. A `utility` action with a download icon.
 *
 * @example
 * ```tsx
 * <DownloadButton filename="report.csv" href="/report.csv" label="Download CSV" />
 * <DownloadButton filename="rows.json" getFile={() => Promise.resolve(toJsonBlob(rows))} />
 * ```
 *
 * @intent download, save file
 */
export function DownloadButton(props: DownloadButtonProps) {
  if (props.getFile) {
    return <GeneratedDownload {...props} />;
  }
  return <DownloadLink {...props} />;
}
