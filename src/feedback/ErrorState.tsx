import type { ReactNode } from 'react';
import { Button } from '../actions/Button';
import { Alert } from './Alert';

export interface ErrorStateProps {
  className?: string;
  /**
   * What went wrong, in words the user can act on.
   *
   * @default 'Something went wrong.'
   */
  message?: ReactNode;
  /** Called when the user chooses Retry. Without it no button renders. */
  onRetry?: () => void;
  /**
   * Shows loading on the retry button while the retry runs.
   *
   * @default false
   */
  retrying?: boolean;
  /**
   * Accessible name and text of the retry button.
   *
   * @default 'Retry'
   */
  retryLabel?: string;
}

/**
 * Tells the user a region failed to load and offers to try again. An error alert, announced when it appears,
 * with a retry button when `onRetry` is given.
 *
 * @example
 * ```tsx
 * <ErrorState message="Could not load accounts." onRetry={reload} retrying={isFetching} />
 * ```
 *
 * @intent failed load, load error, error state
 */
export function ErrorState({
  className,
  message = 'Something went wrong.',
  onRetry,
  retrying = false,
  retryLabel = 'Retry',
}: ErrorStateProps) {
  return (
    <Alert className={className} emphasis="normal" purpose="error">
      <span>{message}</span>
      {onRetry ? (
        <Button icon isLoading={retrying} onClick={onRetry} purpose="retry" size="sm">
          {retryLabel}
        </Button>
      ) : null}
    </Alert>
  );
}
