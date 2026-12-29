import type { ComponentPropsWithRef } from 'react';
import { TableShell } from './tableShell';

export type TableSize = 'xs' | 'sm' | 'md' | 'lg';

export interface TableProps extends ComponentPropsWithRef<'table'> {
  /**
   * Density of rows and cells.
   *
   * @default 'sm'
   */
  tableSize?: TableSize;
  /** @default false */
  zebra?: boolean;
  /** Classes for the scrolling wrapper `div`. */
  wrapperClassName?: string;
  /** Accessible name for the scrolling wrapper. Without it the wrapper is not a focusable region. */
  label?: string;
}

/**
 * Shared data table. The wrapper scrolls horizontally on narrow screens.
 *
 * @example
 * ```tsx
 * <Table label="Invoices" zebra>
 *   <thead>
 *     <tr>
 *       <th>Number</th>
 *       <th>Total</th>
 *     </tr>
 *   </thead>
 *   <tbody>
 *     <tr>
 *       <td>FV/1/2026</td>
 *       <td>120.00</td>
 *     </tr>
 *   </tbody>
 * </Table>
 * ```
 *
 * @intent table, tabular data
 */
export function Table({ tableSize = 'sm', zebra = false, ...props }: TableProps) {
  return <TableShell {...props} tableSize={tableSize} zebra={zebra} />;
}
