import { createContext, useContext, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ACTION_PURPOSES, type ActionPurpose } from '../internal/purpose';
import { Spinner } from '../feedback/Spinner';
import { joinClassNames } from '../internal/classNames';

export type ButtonTone =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'ghost'
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';
export type ButtonVariant = 'solid' | 'soft' | 'outline';
/**
 * How loud an action is, within the colour its purpose chose: `high` is solid, `normal` soft and
 * `low` has no fill and shows the role's ink as text. A ghost purpose has no fill to change.
 */
export type ButtonEmphasis = 'high' | 'normal' | 'low';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** @default false */
  fullWidth?: boolean;
  /** @default false */
  isLoading?: boolean;
  /** Semantic action meaning. The colour comes from it. */
  purpose?: ActionPurpose;
  /** How loud the action is, in the colour of its purpose. Without it the purpose's own weight applies. */
  emphasis?: ButtonEmphasis;
  /**
   * Pressed state of a `toggle` action. Sets `aria-pressed`, and a pressed toggle renders solid.
   */
  pressed?: boolean;
  size?: ButtonSize;
  /** Square icon-only button. */
  square?: boolean;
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

export interface ButtonClassOptions {
  className?: string;
  emphasis?: ButtonEmphasis;
  fullWidth?: boolean;
  pressed?: boolean;
  purpose?: ActionPurpose;
  size?: ButtonSize;
  square?: boolean;
  tone?: ButtonTone;
  variant?: ButtonVariant;
}

const BUTTON_BASE_CLASS_NAME = 'btn';

type ButtonLook = ButtonVariant | 'plain';

// `plain` is the low emphasis look: daisyUI's ghost style with the role's ink as text (see theme.css).
const BUTTON_LOOK_CLASS_NAMES: Record<ButtonLook, string | undefined> = {
  solid: undefined,
  soft: 'btn-soft',
  outline: 'btn-outline',
  plain: 'btn-ghost',
};

const EMPHASIS_LOOKS: Record<ButtonEmphasis, ButtonLook> = {
  high: 'solid',
  normal: 'soft',
  low: 'plain',
};

const BUTTON_TONE_CLASS_NAMES: Record<ButtonTone, string> = {
  default: 'btn-default',
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  accent: 'btn-accent',
  ghost: 'btn-ghost',
  neutral: 'btn-neutral',
  info: 'btn-info',
  success: 'btn-success',
  warning: 'btn-warning',
  error: 'btn-error',
};

// Literal class names so Tailwind's scanner picks them up.
const BUTTON_SIZE_CLASS_NAMES: Record<ButtonSize, string> = {
  xs: 'btn-xs',
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

const ButtonSizeContext = createContext<ButtonSize | undefined>(undefined);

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

/** Explicit size, else the nearest `ButtonSizeProvider`, else `md`. */
export function useButtonSize(size?: ButtonSize): ButtonSize {
  const contextSize = useContext(ButtonSizeContext);
  return size ?? contextSize ?? 'md';
}

type ButtonLookOptions = Pick<
  ButtonClassOptions,
  'emphasis' | 'pressed' | 'purpose' | 'variant'
> & {
  tone: ButtonTone;
};

/**
 * The look of an action. An explicit `variant` wins. A ghost tone has no fill to change and stays solid,
 * a pressed `toggle` is solid, then `emphasis` applies, then the purpose's own look.
 */
function resolveButtonLook({
  emphasis,
  pressed,
  purpose,
  tone,
  variant,
}: ButtonLookOptions): ButtonLook {
  if (variant) {
    return variant;
  }
  if (tone === 'ghost') {
    return 'solid';
  }
  if (purpose === 'toggle' && pressed) {
    return 'solid';
  }
  if (emphasis) {
    return EMPHASIS_LOOKS[emphasis];
  }
  return purpose ? ACTION_PURPOSES[purpose].variant : 'solid';
}

/**
 * Resolves the tone and look of an action. Order for the tone: explicit `tone` (deprecated),
 * then the purpose, then primary. See `resolveButtonLook` for the look.
 */
export function resolveButtonStyle({
  emphasis,
  pressed,
  purpose,
  tone,
  variant,
}: Pick<ButtonClassOptions, 'emphasis' | 'pressed' | 'purpose' | 'tone' | 'variant'>): {
  tone: ButtonTone;
  variant: ButtonLook;
} {
  const purposeTone = purpose ? ACTION_PURPOSES[purpose].tone : undefined;
  const resolvedTone = tone ?? purposeTone ?? 'primary';

  return {
    tone: resolvedTone,
    variant: resolveButtonLook({ emphasis, pressed, purpose, tone: resolvedTone, variant }),
  };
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
  tone,
  variant,
}: ButtonClassOptions): string {
  const style = resolveButtonStyle({ emphasis, pressed, purpose, tone, variant });

  return joinClassNames(
    BUTTON_BASE_CLASS_NAME,
    BUTTON_TONE_CLASS_NAMES[style.tone],
    BUTTON_LOOK_CLASS_NAMES[style.variant],
    BUTTON_SIZE_CLASS_NAMES[size],
    square ? 'btn-square' : undefined,
    fullWidth ? 'w-full' : undefined,
    className,
  );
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
export const Button = ({
  children,
  className,
  disabled,
  emphasis,
  fullWidth = false,
  isLoading = false,
  pressed,
  purpose,
  size: sizeProp,
  square,
  tone,
  variant,
  ...props
}: ButtonProps) => {
  const size = useButtonSize(sizeProp);

  return (
    <button
      className={buttonClassName({
        className,
        emphasis,
        fullWidth,
        pressed,
        purpose,
        size,
        square,
        tone,
        variant,
      })}
      aria-busy={isLoading || undefined}
      aria-pressed={pressed}
      disabled={disabled || isLoading}
      type="button"
      {...props}
    >
      {isLoading ? <Spinner size="sm" /> : null}
      {children}
    </button>
  );
};
