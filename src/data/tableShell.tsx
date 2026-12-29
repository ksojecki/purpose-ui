import type { ComponentPropsWithRef, CSSProperties, Ref, UIEventHandler } from 'react';
import { joinClassNames } from '../internal/classNames';
import type { TableSize } from './Table';

// Literal class names so Tailwind's scanner picks them up.
const TABLE_SIZE_CLASS_NAMES: Record<TableSize, string> = {
  xs: 'table-xs',
  sm: 'table-sm',
  md: '',
  lg: 'table-lg',
};

export interface TableShellProps extends ComponentPropsWithRef<'table'> {
  /** @default 'sm' */
  tableSize?: TableSize;
  /** @default false */
  zebra?: boolean;
  wrapperClassName?: string;
  label?: string;
  wrapperRef?: Ref<HTMLDivElement>;
  wrapperStyle?: CSSProperties;
  onWrapperScroll?: UIEventHandler<HTMLDivElement>;
  /** @default false */
  stickyHeader?: boolean;
}

function resolveWrapperClasses(
  tableSize: TableSize,
  stickyHeader: boolean,
  wrapperClassName?: string,
): string {
  const verticalScrollClass = stickyHeader ? 'overflow-y-auto' : undefined;
  const xsPaddingClass = tableSize === 'xs' && !stickyHeader ? 'py-1.5 -my-1.5' : undefined;
  return joinClassNames('overflow-x-auto', verticalScrollClass, xsPaddingClass, wrapperClassName);
}

export function TableShell({
  tableSize = 'sm',
  zebra = false,
  wrapperClassName,
  className,
  children,
  label,
  wrapperRef,
  wrapperStyle,
  onWrapperScroll,
  stickyHeader = false,
  ...props
}: TableShellProps) {
  const regionProps = label ? { 'aria-label': label, role: 'region', tabIndex: 0 } : {};

  return (
    <div
      {...regionProps}
      className={resolveWrapperClasses(tableSize, stickyHeader, wrapperClassName)}
      onScroll={onWrapperScroll}
      ref={wrapperRef}
      style={wrapperStyle}
    >
      <table
        {...props}
        className={joinClassNames(
          'table',
          TABLE_SIZE_CLASS_NAMES[tableSize],
          zebra ? 'table-zebra' : undefined,
          stickyHeader ? 'table-pin-rows' : undefined,
          'w-full',
          className,
        )}
      >
        {children}
      </table>
    </div>
  );
}
