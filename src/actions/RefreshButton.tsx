import { TbRefresh } from '../icons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';

export interface RefreshButtonProps extends IntentActionProps {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Refresh'
   */
  label?: string;
}

/**
 * Reloads data the user can already see. A `utility` action with a refresh icon. While `isLoading` it is disabled and shows a spinner.
 * Use `RetryButton` to recover from a failure.
 *
 * @deprecated Use `<Button icon={<TbRefresh />} purpose="utility">Refresh</Button>`. This component is removed in the next breaking release.
 *
 * @example
 * ```tsx
 * <RefreshButton isLoading={isFetching} onClick={refetch} />
 * ```
 *
 * @intent refresh, reload
 */
export function RefreshButton({ label = 'Refresh', ...props }: RefreshButtonProps) {
  return <IntentButton {...props} icon={<TbRefresh />} label={label} purpose="utility" />;
}
