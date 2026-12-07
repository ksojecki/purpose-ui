import { TbPrinter } from '../icons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';
import { usePrint, type UsePrintOptions } from './usePrint';

export interface PrintButtonProps
  extends Omit<IntentActionProps, 'isLoading' | 'onClick'>, UsePrintOptions {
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
}

/**
 * Prints the page with `window.print()`. A `utility` action with a printer icon.
 *
 * @deprecated Use `usePrint` with a `Button`: `<Button icon={<TbPrinter />} isLoading={print.isPending} onClick={() => void print.run()} purpose="utility">`.
 * This component is removed in the next breaking release.
 *
 * @example
 * ```tsx
 * <PrintButton />
 * <PrintButton iconOnly label="Print recipe" onBeforePrint={loadAllSteps} />
 * ```
 *
 * @intent print
 */
export function PrintButton({
  isLoading = false,
  label = 'Print',
  onBeforePrint,
  ...props
}: PrintButtonProps) {
  const print = usePrint({ onBeforePrint });

  return (
    <IntentButton
      {...props}
      icon={<TbPrinter />}
      isLoading={isLoading || print.isPending}
      label={label}
      onClick={() => void print.run()}
      purpose="utility"
    />
  );
}
