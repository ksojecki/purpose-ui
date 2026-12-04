import type { ButtonHTMLAttributes, ReactNode } from 'react';
import {
  Button,
  type ButtonEmphasis,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
} from './Button';
import type { ActionPurpose } from '../internal/purpose';
import { purposeIcon, type DefaultIconPurpose } from '../internal/purposeIcons';
import { joinClassNames } from '../internal/classNames';

export type IconButtonSize = Extract<ButtonSize, 'xs' | 'sm' | 'md'>;

interface IconButtonBaseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name and tooltip. Name the action, such as "Delete invoice". */
  label: string;
  /** How loud the action is, in the colour of its purpose. */
  emphasis?: ButtonEmphasis;
  /** Pressed state of a `toggle` action. Sets `aria-pressed`, and a pressed toggle renders solid. */
  pressed?: boolean;
  size?: IconButtonSize;
  /**
   * Explicit override of the purpose tone.
   *
   * @deprecated Pick a `purpose` instead. A later release removes `tone`.
   */
  tone?: ButtonTone;
  /**
   * Explicit override of the purpose variant.
   *
   * @deprecated Use `emphasis` instead. A later release removes `variant`.
   */
  variant?: ButtonVariant;
}

/** A purpose with a default icon makes `icon` optional. */
interface IconButtonWithDefaultIconProps extends IconButtonBaseProps {
  /** Semantic action meaning. A purpose with a default icon shows it unless `icon` is set. */
  purpose: DefaultIconPurpose;
  /** The icon to show. It replaces the default icon of the purpose. */
  icon?: ReactNode;
}

/** `utility`, `toggle`, `neutral` and no purpose cover many actions, so the icon says which one. */
interface IconButtonWithIconProps extends IconButtonBaseProps {
  /** `utility`, `toggle` and `neutral` need an `icon`. Without a purpose or `tone`, the button is a ghost button. */
  purpose?: Exclude<ActionPurpose, DefaultIconPurpose>;
  /** Required unless the purpose has a default icon. Decorative: `label` names the button. */
  icon: ReactNode;
}

export type IconButtonProps = IconButtonWithDefaultIconProps | IconButtonWithIconProps;

/**
 * Square icon-only button. `label` is its accessible name and tooltip. Without `purpose` or `tone` it is a ghost button.
 * `save`, `cancel`, `delete`, `create`, `edit`, `confirm`, `proceed`, `back`, `dismiss` and `retry` show their own icon,
 * so `icon` is optional for them.
 *
 * @example
 * ```tsx
 * <IconButton icon={<TbSearch />} label="Search" onClick={openSearch} />
 * <IconButton label="Retry" purpose="retry" onClick={reload} />
 * ```
 *
 * @intent icon button, icon-only action, edit, delete, create
 */
export function IconButton({
  icon,
  label,
  purpose,
  size,
  tone,
  variant,
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      aria-label={label}
      className={joinClassNames('btn-square', className)}
      purpose={purpose}
      size={size}
      title={label}
      // Without a purpose or explicit tone, icon-only buttons default to ghost.
      tone={tone ?? (purpose ? undefined : 'ghost')}
      variant={variant}
    >
      {icon ?? purposeIcon(purpose)}
    </Button>
  );
}
