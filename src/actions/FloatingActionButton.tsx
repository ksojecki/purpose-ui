import type { ReactNode } from 'react';
import type { ActionPurpose } from '../internal/purpose';
import { joinClassNames } from '../internal/classNames';
import { IconButton } from './IconButton';

export type FloatingActionButtonPlacement = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start';

export interface FloatingActionButtonProps {
  /** Icon shown inside the button. */
  icon: ReactNode;
  /** Accessible name and tooltip of the button. */
  label: string;
  /**
   * Semantic purpose that sets the colour: a solid primary button for `confirm`.
   *
   * @default 'confirm'
   */
  purpose?: ActionPurpose;
  /**
   * Viewport corner the button is fixed to.
   *
   * @default 'bottom-end'
   */
  placement?: FloatingActionButtonPlacement;
  /** Called when the button is activated by click, Enter or Space. */
  onClick?: () => void;
  /** Extra classes for the button, for example to offset it from a dock. */
  className?: string;
}

const PLACEMENT_CLASSES: Record<FloatingActionButtonPlacement, string> = {
  'bottom-end': 'bottom-4 end-4',
  'bottom-start': 'bottom-4 start-4',
  'top-end': 'top-4 end-4',
  'top-start': 'top-4 start-4',
};

/**
 * Icon-only button fixed to a corner of the viewport for the main action of a page.
 * `label` is its accessible name. Keep one per page; there is no speed dial.
 *
 * @example
 * ```tsx
 * import { TbPlus } from 'react-icons/tb';
 *
 * <FloatingActionButton icon={<TbPlus />} label="New message" onClick={compose} />
 * ```
 *
 * @intent floating action, primary mobile action
 */
export function FloatingActionButton({
  icon,
  label,
  purpose = 'confirm',
  placement = 'bottom-end',
  onClick,
  className,
}: FloatingActionButtonProps) {
  return (
    <IconButton
      className={joinClassNames(
        'floating-action btn-circle fixed z-20',
        PLACEMENT_CLASSES[placement],
        className,
      )}
      icon={icon}
      label={label}
      onClick={onClick}
      purpose={purpose}
      type="button"
    />
  );
}
