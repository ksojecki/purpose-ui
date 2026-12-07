import { TbX } from '../icons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';

export interface CloseButtonProps extends Omit<IntentActionProps, 'children' | 'iconOnly'> {
  /**
   * Accessible name and tooltip.
   *
   * @default 'Close'
   */
  label?: string;
}

/**
 * Icon-only button that dismisses a panel, dialog or alert. A `dismiss` action with a cross icon.
 * `ModalWindow` uses it, so every close control looks and reads the same.
 *
 * @deprecated Use `<IconButton label="Close" purpose="dismiss" />`. This component is removed in the next breaking release.
 *
 * @example
 * ```tsx
 * <CloseButton onClick={closePanel} />
 * ```
 *
 * @intent close, dismiss
 */
export function CloseButton({ label = 'Close', ...props }: CloseButtonProps) {
  return <IntentButton {...props} icon={<TbX />} iconOnly label={label} purpose="dismiss" />;
}
