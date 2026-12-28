import { Icon } from '../internal/Icon';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';
import type { ActionPurpose } from '../internal/purpose';
import { useCopy, type UseCopyOptions } from './useCopy';

export interface CopyButtonProps
  extends Omit<IntentActionProps, 'isLoading' | 'onClick'>, UseCopyOptions {
  /** Text written to the clipboard. */
  value: string;
  /**
   * Accessible name and tooltip, such as "Copy link", and the visible text when `iconOnly` is `false`.
   *
   * @default 'Copy'
   */
  label?: string;
  /**
   * Show only the icon. `label` still names the button and shows as its tooltip.
   *
   * @default true
   */
  iconOnly?: boolean;
  /** Semantic action meaning, as on `IconButton`. Without it the button is a ghost button. */
  purpose?: ActionPurpose;
}

// The result icon replaces the copy icon, so it mounts fresh and pops in when the result appears.
const RESULT_ICONS = {
  copied: <Icon className="animate-scale-in" name="check" />,
  failed: <Icon className="animate-scale-in" name="close" />,
};

/**
 * Copies `value` to the clipboard and confirms the result for two seconds. Icon-only unless `iconOnly` is `false`.
 * To copy from a menu item or another control, use `useCopy`.
 *
 * @example
 * ```tsx
 * <CopyButton label="Copy link" value={shareUrl} />
 * <CopyButton iconOnly={false} label="Copy code" value={code} />
 * ```
 *
 * @intent copy, clipboard
 */
export function CopyButton({
  copiedLabel,
  failedLabel,
  iconOnly = true,
  label = 'Copy',
  onCopyResult,
  purpose,
  value,
  ...props
}: CopyButtonProps) {
  const copy = useCopy({ copiedLabel, failedLabel, onCopyResult });

  return (
    <span className="relative inline-flex">
      <IntentButton
        {...props}
        icon={copy.result ? RESULT_ICONS[copy.result] : <Icon name="copy" />}
        iconOnly={iconOnly}
        label={label}
        onClick={() => void copy.run(value)}
        // Without a purpose it keeps the ghost look of an icon-only `IconButton`.
        purpose={purpose ?? 'dismiss'}
      />
      {copy.liveRegion}
    </span>
  );
}

export type { CopyResult } from './useCopy';
