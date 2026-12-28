import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { IconButton } from '../actions/IconButton';
import { TbX } from 'react-icons/tb';
import { joinClassNames } from '../internal/classNames';

export interface FilterRowProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
  onRemove?: () => void;
  /** @default 'Remove' */
  removeLabel?: string;
}

/**
 * One filter condition on a single row that scrolls sideways, with a remove button when `onRemove` is set.
 *
 * @example
 * ```tsx
 * <FilterRow onRemove={() => removeFilter(index)} removeLabel="Remove filter">
 *   <Select aria-label="Field">
 *     <option>Amount</option>
 *   </Select>
 *   <Input aria-label="Value" type="number" />
 * </FilterRow>
 * ```
 *
 * @intent filter row, filter field
 */
export function FilterRow({
  children,
  className,
  onRemove,
  removeLabel = 'Remove',
  ...rest
}: FilterRowProps) {
  return (
    <div
      {...rest}
      className={joinClassNames(
        'flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto p-1.5 -my-1.5 scroll-p-1.5',
        className,
      )}
    >
      {children}
      {onRemove ? (
        <IconButton
          className="shrink-0"
          icon={<TbX aria-hidden="true" />}
          label={removeLabel}
          onClick={onRemove}
          size="sm"
        />
      ) : null}
    </div>
  );
}
