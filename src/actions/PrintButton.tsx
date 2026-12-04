import { useState } from 'react';
import { TbPrinter } from '../icons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';

export interface PrintButtonProps extends Omit<IntentActionProps, 'isLoading' | 'onClick'> {
  /**
   * Show the loading state, in addition to the wait for `onBeforePrint`.
   *
   * @default false
   */
  isLoading?: boolean;
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Print'
   */
  label?: string;
  /** Runs before printing, such as loading the rest of the data. The button shows loading until it resolves. */
  onBeforePrint?: () => void | Promise<void>;
}

/**
 * Prints the page with `window.print()`. A `utility` action with a printer icon.
 *
 * @example
 * ```tsx
 * <PrintButton />
 * <PrintButton iconOnly label="Print recipe" onBeforePrint={loadAllSteps} />
 * ```
 */
export function PrintButton({
  isLoading = false,
  label = 'Print',
  onBeforePrint,
  ...props
}: PrintButtonProps) {
  const [preparing, setPreparing] = useState(false);

  async function print() {
    if (onBeforePrint) {
      setPreparing(true);
      try {
        await onBeforePrint();
      } finally {
        setPreparing(false);
      }
    }
    window.print();
  }

  return (
    <IntentButton
      {...props}
      icon={<TbPrinter />}
      isLoading={isLoading || preparing}
      label={label}
      onClick={() => void print()}
      purpose="utility"
    />
  );
}
