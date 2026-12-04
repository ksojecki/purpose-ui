import type { ReactNode } from 'react';
import { Button, type ButtonProps } from '../actions/Button';

/** Props the intent actions share. The purpose is fixed by the component, so `purpose`, `tone` and `variant` are not accepted. */
export interface IntentActionProps extends Omit<
  ButtonProps,
  'children' | 'pressed' | 'purpose' | 'square' | 'tone' | 'variant'
> {
  /**
   * Show only the icon. `label` still names the button and shows as its tooltip.
   *
   * @default false
   */
  iconOnly?: boolean;
}

interface IntentButtonProps extends IntentActionProps {
  icon: ReactNode;
  /** Visible text, or the accessible name when `iconOnly`. */
  label: string;
  pressed?: boolean;
  purpose: NonNullable<ButtonProps['purpose']>;
}

/**
 * Button with an icon and a label, or the icon alone. A loading button shows the spinner instead of the icon.
 * Every intent action renders through it, so they all size, name and load the same way.
 */
export function IntentButton({
  icon,
  iconOnly = false,
  isLoading = false,
  label,
  ...props
}: IntentButtonProps) {
  // The icon is decoration: the label names the button, so assistive tech should not announce a graphic.
  const visibleIcon = isLoading ? null : (
    <span aria-hidden="true" className="contents">
      {icon}
    </span>
  );

  if (iconOnly) {
    return (
      <Button {...props} aria-label={label} isLoading={isLoading} square title={label}>
        {visibleIcon}
      </Button>
    );
  }

  return (
    <Button {...props} isLoading={isLoading}>
      {visibleIcon}
      {label}
    </Button>
  );
}
