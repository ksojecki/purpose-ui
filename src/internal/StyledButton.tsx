import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from '../feedback/Spinner';
import {
  styledButtonClassName,
  useButtonSize,
  type ButtonLook,
  type ButtonSize,
  type ButtonTone,
} from './buttonStyle';

export interface StyledButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  tone: ButtonTone;
  /** @default 'solid' */
  look?: ButtonLook;
  /** @default false */
  fullWidth?: boolean;
  /** @default false */
  isLoading?: boolean;
  /** Sets `aria-pressed`. */
  pressed?: boolean;
  size?: ButtonSize;
  /** @default false */
  square?: boolean;
}

/**
 * Button with an explicit tone and look, for library controls whose look no purpose gives, such as an
 * outline button or the selected option of a segmented control. `Button` renders through it.
 */
export function StyledButton({
  children,
  className,
  disabled,
  fullWidth = false,
  isLoading = false,
  look = 'solid',
  pressed,
  size: sizeProp,
  square = false,
  tone,
  ...props
}: StyledButtonProps) {
  const size = useButtonSize(sizeProp);

  return (
    <button
      className={styledButtonClassName({ className, fullWidth, look, size, square, tone })}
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
}
