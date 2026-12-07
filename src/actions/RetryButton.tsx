import { TbRefresh } from '../icons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';

export interface RetryButtonProps extends IntentActionProps {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Retry'
   */
  label?: string;
}

/**
 * Tries again after a failure. A `retry` action with a refresh icon, neutral rather than error, because recovering is not destructive.
 * While `isLoading` it is disabled and shows a spinner.
 *
 * @deprecated Use `<Button icon purpose="retry">Retry</Button>`. This component is removed in the next breaking release.
 *
 * @example
 * ```tsx
 * <RetryButton isLoading={isRetrying} onClick={reload} />
 * ```
 *
 * @intent retry, try again
 */
export function RetryButton({ label = 'Retry', ...props }: RetryButtonProps) {
  return <IntentButton {...props} icon={<TbRefresh />} label={label} purpose="retry" />;
}
