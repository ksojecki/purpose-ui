import { Children, type ReactNode } from 'react';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';

export type LoadingStateAppearance = 'spinner' | 'skeleton';

export interface LoadingStateProps {
  /** Content of the region that is loading, such as the previous data. It is wrapped in an `aria-busy` region; the status is not. */
  children?: ReactNode;
  className?: string;
  /**
   * What a screen reader announces.
   *
   * @default 'Loading'
   */
  label?: string;
  /**
   * `spinner` is a spinning ring, `skeleton` placeholder lines in the shape of text.
   *
   * @default 'spinner'
   */
  appearance?: LoadingStateAppearance;
}

/** A count of `0` is content; `null`, `undefined`, booleans and arrays of them render nothing. */
function hasContent(children: ReactNode) {
  return Children.toArray(children).length > 0;
}

function LoadingIndicator({ appearance }: { appearance: LoadingStateAppearance }) {
  if (appearance === 'skeleton') {
    return (
      <div aria-hidden="true" className="flex w-full flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }
  return <Spinner />;
}

/**
 * Marks a whole region as loading. A spinner or skeleton lines, plus a hidden label in a polite status region.
 * With `children`, the content is wrapped in an `aria-busy` region while the status stays outside it, so the announcement is not deferred.
 *
 * @example
 * ```tsx
 * <LoadingState appearance="skeleton" label="Loading transactions" />
 * ```
 *
 * @intent loading, loading state, loading page
 */
export function LoadingState({
  appearance = 'spinner',
  children,
  className,
  label = 'Loading',
}: LoadingStateProps) {
  return (
    <div className={className}>
      <output className="flex items-center justify-center py-4">
        <LoadingIndicator appearance={appearance} />
        <span className="sr-only">{label}</span>
      </output>
      {hasContent(children) ? <div aria-busy="true">{children}</div> : null}
    </div>
  );
}
