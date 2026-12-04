import type { ComponentPropsWithoutRef } from 'react';

/**
 * Content that appears only on the printed page, such as a source line or a QR code. It is hidden on screen.
 *
 * @example
 * ```tsx
 * <PrintOnly>Printed from recipes.example.com</PrintOnly>
 * ```
 *
 * @intent print only, show only when printing
 */
export function PrintOnly(props: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} data-print="only" />;
}
