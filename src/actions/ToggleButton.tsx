import type { ReactNode } from 'react';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';

export interface ToggleButtonProps extends Omit<IntentActionProps, 'iconOnly' | 'onClick'> {
  /** Icon shown while the toggle is off, and while on unless `pressedIcon` is set. */
  icon: ReactNode;
  /** Accessible name and tooltip. It stays the same in both states; `aria-pressed` carries the state. */
  label: string;
  /** Called with the next state when the user activates the toggle. */
  onPressedChange: (pressed: boolean) => void;
  /** Current state. Sets `aria-pressed`, and a pressed toggle renders solid. */
  pressed: boolean;
  /** Icon shown while pressed, such as an eye-off icon next to an eye. */
  pressedIcon?: ReactNode;
}

/**
 * Icon-only two-state button. A `toggle` action with `aria-pressed`. Name the thing being switched ("Ignore transaction"), not the state.
 *
 * @example
 * ```tsx
 * import { TbEye, TbEyeOff } from 'react-icons/tb';
 *
 * <ToggleButton
 *   icon={<TbEye />}
 *   label="Show amounts"
 *   onPressedChange={setShowAmounts}
 *   pressed={showAmounts}
 *   pressedIcon={<TbEyeOff />}
 * />
 * ```
 *
 * @intent toggle, switch state, pressed
 */
export function ToggleButton({
  icon,
  onPressedChange,
  pressed,
  pressedIcon,
  ...props
}: ToggleButtonProps) {
  return (
    <IntentButton
      {...props}
      icon={pressed && pressedIcon ? pressedIcon : icon}
      iconOnly
      onClick={() => onPressedChange(!pressed)}
      pressed={pressed}
      purpose="toggle"
    />
  );
}
