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
