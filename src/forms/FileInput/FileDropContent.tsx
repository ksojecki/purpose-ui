import { IconButton } from '../../actions/IconButton';
import type { ButtonSize } from '../../actions/Button';
import { styledButtonClassName } from '../../internal/buttonStyle';
import type { ControlSize } from '../Field';
import { TbFile, TbUpload, TbX } from 'react-icons/tb';
import { joinClassNames } from '../../internal/classNames';
import { formatFileSize } from './fileSize';

export const COMPACT: Record<ControlSize, boolean> = { xs: true, sm: true, md: false, lg: false };

// Literal class names so Tailwind's scanner picks them up.
export const ZONE_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'min-h-8 px-2.5 py-1.5 gap-2',
  sm: 'min-h-10 px-3.5 py-2 gap-3',
  md: 'px-5 py-6 gap-3',
  lg: 'px-6 py-9 gap-4',
};

const ACTION_SIZES: Record<ControlSize, ButtonSize> = { xs: 'xs', sm: 'xs', md: 'sm', lg: 'md' };

function UploadGlyph({ controlSize, dragging }: { controlSize: ControlSize; dragging: boolean }) {
  if (COMPACT[controlSize]) {
    return (
      <TbUpload
        aria-hidden="true"
        className={joinClassNames(
          'shrink-0 transition-colors',
          controlSize === 'xs' ? 'size-4' : 'size-5',
          dragging ? 'text-primary' : 'text-(--ink-muted)',
        )}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={joinClassNames(
        'flex shrink-0 items-center justify-center rounded-field border transition-colors',
        controlSize === 'lg' ? 'size-11' : 'size-10',
        dragging
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-(--hairline) bg-base-100 text-(--ink-muted)',
      )}
    >
      <TbUpload className="size-5" />
    </span>
  );
}

export function DropPrompt({
  controlSize,
  dropText,
  browseText,
  requirements,
  requirementsId,
  dragging,
}: {
  controlSize: ControlSize;
  dropText: string;
  browseText: string;
  requirements?: string;
  requirementsId?: string;
  dragging: boolean;
}) {
  const compact = COMPACT[controlSize];
  return (
    <>
      <UploadGlyph controlSize={controlSize} dragging={dragging} />
      <div className={joinClassNames('min-w-0', compact ? 'flex-1 space-y-0.5' : 'space-y-1')}>
        <p aria-hidden="true" className="text-sm font-medium text-base-content">
          {dropText}
        </p>
        {requirements ? (
          <p className="text-xs text-(--ink-muted)" id={requirementsId}>
            {requirements}
          </p>
        ) : null}
      </div>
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
    <div className="pointer-events-none relative z-10 flex w-full min-w-0 items-center gap-2 text-start">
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
