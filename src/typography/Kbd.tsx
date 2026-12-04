import type { ComponentPropsWithoutRef } from 'react';
import { joinClassNames } from '../internal/classNames';

export type KbdSize = 'xs' | 'sm' | 'md' | 'lg';

export interface KbdProps extends ComponentPropsWithoutRef<'kbd'> {
  /**
   * Size of the key cap. `sm` fits inside body text.
   *
   * @default 'sm'
   */
  size?: KbdSize;
}

// Literal class names so Tailwind's scanner picks them up.
const KBD_SIZE_CLASS_NAMES: Record<KbdSize, string> = {
  xs: 'kbd-xs',
  sm: 'kbd-sm',
  md: 'kbd-md',
  lg: 'kbd-lg',
};

/**
 * One keyboard key, for shortcut hints. Write combinations as several keys with text between them.
 *
 * @example
 * ```tsx
 * <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
 * ```
 *
 * @intent keyboard key, shortcut
 */
export function Kbd({ size = 'sm', className, ...rest }: KbdProps) {
  return <kbd {...rest} className={joinClassNames('kbd', KBD_SIZE_CLASS_NAMES[size], className)} />;
}
