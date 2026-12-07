import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react';
import type { ActionPurpose } from '../internal/purpose';
import { purposeIcon, type DefaultIconPurpose } from '../internal/purposeIcons';
import {
  ButtonSizeContext,
  resolveButtonStyle,
  styledButtonClassName,
  type ButtonEmphasis,
  type ButtonSize,
} from '../internal/buttonStyle';
import { StyledButton } from '../internal/StyledButton';

export type { ButtonEmphasis, ButtonSize } from '../internal/buttonStyle';
export { useButtonSize } from '../internal/buttonStyle';

interface ButtonOwnProps {
  children: ReactNode;
  /** @default false */
  fullWidth?: boolean;
  /** @default false */
  isLoading?: boolean;
  /** How loud the action is, in the colour of its purpose. Without it the purpose's own weight applies. */
  emphasis?: ButtonEmphasis;
  /**
   * Pressed state of a `toggle` action. Sets `aria-pressed`, and a pressed toggle renders solid.
   */
  pressed?: boolean;
  size?: ButtonSize;
  /** Square icon-only button. */
  square?: boolean;
}

/** An icon of your own, before the label. */
interface ButtonWithIconElement {
  /** Icon before the label, hidden from assistive technology. `true` uses the purpose's default icon. */
  icon?: ReactElement;
  /** Semantic action meaning. The colour comes from it. */
  purpose?: ActionPurpose;
}

/** The purpose's default icon, the same one `IconButton` shows. */
interface ButtonWithPurposeIcon {
  /** Icon before the label, hidden from assistive technology. `true` uses the purpose's default icon. */
  icon: true;
  /** Semantic action meaning. The colour and, with `icon`, the icon come from it. */
  purpose: DefaultIconPurpose;
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonOwnProps &
  (ButtonWithIconElement | ButtonWithPurposeIcon);

export interface ButtonClassOptions {
  className?: string;
  emphasis?: ButtonEmphasis;
  fullWidth?: boolean;
  pressed?: boolean;
  purpose?: ActionPurpose;
  size?: ButtonSize;
  square?: boolean;
}

/**
 * Default size for the buttons and links rendered inside it. An explicit `size` prop still wins.
 *
 * @example
 * ```tsx
 * <ButtonSizeProvider size="sm">
 *   <Button>Small button</Button>
 *   <Link asButton to="/new">
 *     Small link
 *   </Link>
 * </ButtonSizeProvider>
 * ```
 *
 * @intent button size, compact buttons
 */
export function ButtonSizeProvider({ size, children }: { size: ButtonSize; children: ReactNode }) {
  return <ButtonSizeContext.Provider value={size}>{children}</ButtonSizeContext.Provider>;
}

/** Class string for any button-styled element. Shared by `Button` and `Link` with `asButton`. */
export function buttonClassName({
  className,
  emphasis,
  fullWidth = false,
  pressed,
  purpose,
  size = 'md',
  square = false,
}: ButtonClassOptions): string {
  const { tone, look } = resolveButtonStyle({ emphasis, pressed, purpose });
  return styledButtonClassName({ className, fullWidth, look, size, square, tone });
}

/**
 * Reusable button component for shared UI actions across applications.
 * The `purpose` sets the colour and `emphasis` how loud it is. Without a purpose it is solid primary.
 *
 * @example
 * ```tsx
 * <Button purpose="save" type="submit">
 *   Save
 * </Button>
 * <Button isLoading purpose="save">
 *   Saving
 * </Button>
 * <Button icon purpose="retry" onClick={reload}>
 *   Try again
 * </Button>
 * <Button emphasis="low" purpose="create">
 *   Add another
 * </Button>
 * <Button aria-label="Show hidden" pressed={showHidden} purpose="toggle" onClick={toggleHidden}>
 *   Hidden
 * </Button>
 * ```
 *
 * @intent button, action, submit, save, cancel, confirm, delete, create
 */
export const Button = ({ children, emphasis, icon, pressed, purpose, ...props }: ButtonProps) => {
  const { tone, look } = resolveButtonStyle({ emphasis, pressed, purpose });
  return (
    <StyledButton {...props} look={look} pressed={pressed} tone={tone}>
      <ButtonIcon icon={icon} isLoading={props.isLoading ?? false} purpose={purpose} />
      {children}
    </StyledButton>
  );
};

/** The icon is decoration: the label names the button. A loading button shows the spinner instead. */
function ButtonIcon({
  icon,
  isLoading,
  purpose,
}: {
  icon: ReactElement | true | undefined;
  isLoading: boolean;
  purpose: ActionPurpose | undefined;
}) {
  if (icon === undefined || isLoading) {
    return null;
  }
  const element = icon === true ? purposeIcon(purpose) : icon;
  return (
    <span aria-hidden="true" className="contents">
      {element}
    </span>
  );
}
