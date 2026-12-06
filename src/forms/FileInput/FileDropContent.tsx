import { IconButton } from '../../actions/IconButton';
import type { ButtonSize } from '../../actions/Button';
import { styledButtonClassName } from '../../internal/buttonStyle';
import type { ControlSize } from '../Field';
import { TbFile, TbUpload, TbX } from '../../icons';
import { joinClassNames } from '../../internal/classNames';
import { formatFileSize } from './fileSize';

export const COMPACT: Record<ControlSize, boolean> = { xs: true, sm: true, md: false, lg: false };

// Literal class names so Tailwind's scanner picks them up.
export const ZONE_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'min-h-8 px-2 py-1 gap-2',
  sm: 'min-h-10 px-3 py-1.5 gap-3',
  md: 'px-4 py-6 gap-3',
  lg: 'px-6 py-10 gap-4',
};

const ACTION_SIZES: Record<ControlSize, ButtonSize> = { xs: 'xs', sm: 'xs', md: 'sm', lg: 'md' };

export function DropPrompt({
  controlSize,
  dropText,
  browseText,
}: {
  controlSize: ControlSize;
  dropText: string;
  browseText: string;
}) {
  const compact = COMPACT[controlSize];
  return (
    <>
      <TbUpload
        aria-hidden="true"
        className={joinClassNames('shrink-0 text-(--ink-muted)', compact ? 'size-5' : 'size-8')}
      />
      <span
        aria-hidden="true"
        className={joinClassNames('text-sm', compact ? 'min-w-0 flex-1' : undefined)}
      >
        {dropText}
      </span>
      <span
        aria-hidden="true"
        className={styledButtonClassName({
          className: 'pointer-events-none shrink-0',
          look: 'outline',
          size: ACTION_SIZES[controlSize],
          tone: 'default',
        })}
      >
        {browseText}
      </span>
    </>
  );
}

export function SelectedFiles({
  files,
  controlSize,
  disabled,
  removeLabel,
  onRemove,
}: {
  files: File[];
  controlSize: ControlSize;
  disabled?: boolean;
  removeLabel: string;
  onRemove: () => void;
}) {
  return (
    <div className="pointer-events-none relative z-10 flex w-full min-w-0 items-center gap-2 text-left">
      <ul className="min-w-0 flex-1 space-y-1" role="list">
        {files.map((file, index) => (
          <li className="flex min-w-0 items-center gap-2 text-sm" key={`${file.name}-${index}`}>
            <TbFile aria-hidden="true" className="size-4 shrink-0 text-(--ink-muted)" />
            <span className="min-w-0 truncate" title={file.name}>
              {file.name}
            </span>
            <span className="shrink-0 text-xs text-(--ink-muted) tabular-nums">
              {formatFileSize(file.size)}
            </span>
          </li>
        ))}
      </ul>
      <IconButton
        className="pointer-events-auto shrink-0"
        disabled={disabled}
        icon={<TbX aria-hidden="true" />}
        label={removeLabel}
        onClick={onRemove}
        size={COMPACT[controlSize] ? 'xs' : 'sm'}
        type="button"
      />
    </div>
  );
}
