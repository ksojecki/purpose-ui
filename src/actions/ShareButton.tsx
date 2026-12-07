import { TbShare } from '../icons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';
import { useShare, type ShareData, type UseShareOptions } from './useShare';

export interface ShareButtonProps
  extends Omit<IntentActionProps, 'onClick'>, ShareData, UseShareOptions {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Share'
   */
  label?: string;
}

/**
 * Shares a link with the share sheet where the browser has one, and otherwise copies it to the clipboard
 * and announces it. A `utility` action with a share icon.
 *
 * @deprecated Use `useShare` with a `Button`: `<Button icon={<TbShare />} onClick={() => void share.run({ url })} purpose="utility">`.
 * It also works from a menu item or a dock entry. This component is removed in the next breaking release.
 *
 * @example
 * ```tsx
 * <ShareButton title="Pancakes" url={window.location.href} />
 * ```
 *
 * @intent share
 */
export function ShareButton({
  copiedLabel,
  failedLabel,
  label = 'Share',
  onShareResult,
  text,
  title,
  url,
  ...props
}: ShareButtonProps) {
  const share = useShare({ copiedLabel, failedLabel, onShareResult });

  return (
    <span className="relative inline-flex">
      <IntentButton
        {...props}
        icon={<TbShare />}
        label={label}
        onClick={() => void share.run({ text, title, url })}
        purpose="utility"
      />
      {share.liveRegion}
    </span>
  );
}
