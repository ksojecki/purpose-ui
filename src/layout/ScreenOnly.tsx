import type { ComponentPropsWithoutRef } from 'react';

/**
 * Content that appears only on screen and is left off the printed page, such as a filter bar.
 *
 * @example
 * ```tsx
 * <ScreenOnly>
 *   <FilterBar />
 * </ScreenOnly>
 * ```
 *
 * @intent screen only, hide when printing
 */
export function ScreenOnly(props: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} data-print="hide" />;
}
