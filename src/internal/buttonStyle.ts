import { createContext, useContext } from 'react';
import { joinClassNames } from './classNames';
import { ACTION_PURPOSES, type ActionPurpose } from './purpose';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * How loud an action is, within the colour its purpose chose: `high` is solid, `normal` soft and
 * `low` has no fill and shows the role's ink as text. A ghost purpose has no fill to change.
 */
export type ButtonEmphasis = 'high' | 'normal' | 'low';

/** Colour role of a button. Apps pick a purpose; only library controls set a tone directly. */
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

/** `plain` is the low emphasis look: daisyUI's ghost style with the role's ink as text (see theme.css). */
export type ButtonLook = 'solid' | 'soft' | 'outline' | 'plain';

export interface ButtonStyle {
  tone: ButtonTone;
  look: ButtonLook;
}

export interface ButtonStyleOptions {
  emphasis?: ButtonEmphasis;
  pressed?: boolean;
  purpose?: ActionPurpose;
}

export interface StyledButtonClassOptions {
  tone: ButtonTone;
  look?: ButtonLook;
  className?: string;
  fullWidth?: boolean;
  size?: ButtonSize;
  square?: boolean;
}

const BUTTON_BASE_CLASS_NAME = 'btn';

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

// Literal class names so Tailwind's scanner picks them up.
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

const BUTTON_SIZE_CLASS_NAMES: Record<ButtonSize, string> = {
  xs: 'btn-xs',
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

export const ButtonSizeContext = createContext<ButtonSize | undefined>(undefined);

/** Explicit size, else the nearest `ButtonSizeProvider`, else `md`. */
export function useButtonSize(size?: ButtonSize): ButtonSize {
  const contextSize = useContext(ButtonSizeContext);
  return size ?? contextSize ?? 'md';
}

/**
 * The look of an action. A ghost tone has no fill to change and stays solid, a pressed `toggle` is solid,
 * then `emphasis` applies, then the purpose's own look.
 */
function resolveButtonLook(
  tone: ButtonTone,
  { emphasis, pressed, purpose }: ButtonStyleOptions,
): ButtonLook {
  if (tone === 'ghost') {
    return 'solid';
  }
  if (purpose === 'toggle' && pressed) {
    return 'solid';
  }
  if (emphasis) {
    return EMPHASIS_LOOKS[emphasis];
  }
  if (purpose) {
    return ACTION_PURPOSES[purpose].variant;
  }
  return 'solid';
}

/** Tone and look of an action: the purpose's tone, else primary. See `resolveButtonLook` for the look. */
export function resolveButtonStyle(options: ButtonStyleOptions): ButtonStyle {
  const tone = options.purpose ? ACTION_PURPOSES[options.purpose].tone : 'primary';
  return { tone, look: resolveButtonLook(tone, options) };
}

/** Class string for a button drawn with an explicit tone and look. */
export function styledButtonClassName({
  className,
  fullWidth = false,
  look = 'solid',
  size = 'md',
  square = false,
  tone,
}: StyledButtonClassOptions): string {
  return joinClassNames(
    BUTTON_BASE_CLASS_NAME,
    BUTTON_TONE_CLASS_NAMES[tone],
    BUTTON_LOOK_CLASS_NAMES[look],
    BUTTON_SIZE_CLASS_NAMES[size],
    square ? 'btn-square' : undefined,
    fullWidth ? 'w-full' : undefined,
    className,
  );
}
