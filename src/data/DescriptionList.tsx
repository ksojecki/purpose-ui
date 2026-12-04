import type { ComponentPropsWithoutRef, Key, ReactNode } from 'react';
import { joinClassNames } from '../internal/classNames';

export interface DescriptionListItem {
  /** Stable key. Defaults to the index. */
  key?: Key;
  term: ReactNode;
  description: ReactNode;
}

export type DescriptionListLayout = 'columns' | 'stacked';

export interface DescriptionListProps extends Omit<
  ComponentPropsWithoutRef<'dl'>,
  'children' | 'dangerouslySetInnerHTML'
> {
  /** Term and description pairs, in order. */
  items: DescriptionListItem[];
  /**
   * `columns` puts terms beside their descriptions from the `sm` breakpoint and stacks them below it.
   * `stacked` always puts each description under its term.
   *
   * @default 'columns'
   */
  layout?: DescriptionListLayout;
}

const LAYOUT_CLASS_NAMES: Record<DescriptionListLayout, { list: string; pair: string }> = {
  columns: {
    list: 'sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-x-6',
    pair: 'sm:col-span-2 sm:grid-cols-subgrid',
  },
  stacked: { list: '', pair: '' },
};

/**
 * Terms paired with descriptions, such as details of a record or data credits.
 *
 * @example
 * ```tsx
 * <DescriptionList
 *   items={[
 *     { term: 'Account', description: 'Main account' },
 *     { term: 'Imported', description: '12 March 2026' },
 *   ]}
 * />
 * ```
 *
 * @intent description list, key value, details
 */
export function DescriptionList({
  items,
  layout = 'columns',
  className,
  ...rest
}: DescriptionListProps) {
  const classes = LAYOUT_CLASS_NAMES[layout];
  return (
    <dl {...rest} className={joinClassNames('m-0! grid gap-y-4', classes.list, className)}>
      {items.map((item, index) => (
        <div key={item.key ?? index} className={joinClassNames('grid gap-1', classes.pair)}>
          <dt className="m-0! font-semibold">{item.term}</dt>
          <dd className="m-0! min-w-0 ps-0!">{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}
