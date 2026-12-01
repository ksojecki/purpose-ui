import type { ReactNode } from 'react';
import { ButtonGroup } from '../actions/ButtonGroup';
import { IconButton, type IconButtonSize } from '../actions/IconButton';
import { joinClassNames } from '../internal/classNames';
import { TbChevronLeft, TbChevronRight } from '../icons';

export interface PaginationProps {
  /** Current page, starting at 1. */
  page: number;
  /** Number of pages. With 1 or less, only `summary` is shown. */
  pageCount: number;
  /** Called with the page to go to. */
  onPageChange: (page: number) => void;
  /** Shown before the page status, such as a record count. */
  summary?: ReactNode;
  /**
   * Accessible name of the navigation landmark.
   *
   * @default 'Pagination'
   */
  label?: string;
  /** @default 'Previous page' */
  previousLabel?: string;
  /** @default 'Next page' */
  nextLabel?: string;
  /**
   * Page status text.
   *
   * @default (page, pageCount) => `Page ${page} of ${pageCount}`
   */
  pageText?: (page: number, pageCount: number) => string;
  /** @default 'sm' */
  size?: IconButtonSize;
  className?: string;
}

const defaultPageText = (page: number, pageCount: number) => `Page ${page} of ${pageCount}`;

/**
 * Previous and next buttons with the page status, for a paged list. The page is controlled.
 *
 * @example
 * ```tsx
 * <Pagination
 *   onPageChange={setPage}
 *   page={page}
 *   pageCount={data.totalPages}
 *   summary={`${data.total} records`}
 * />
 * ```
 */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  summary,
  label = 'Pagination',
  previousLabel = 'Previous page',
  nextLabel = 'Next page',
  pageText = defaultPageText,
  size = 'sm',
  className,
}: PaginationProps) {
  const paged = pageCount > 1;
  return (
    <nav
      aria-label={label}
      className={joinClassNames(
        'flex flex-wrap items-center justify-between gap-2 text-sm',
        className,
      )}
    >
      <p className="text-base-content/70">
        {summary}
        {summary !== undefined && paged ? ' · ' : null}
        <span aria-live="polite">{paged ? pageText(page, pageCount) : null}</span>
      </p>
      {paged ? (
        <ButtonGroup>
          <IconButton
            disabled={page <= 1}
            icon={<TbChevronLeft />}
            label={previousLabel}
            onClick={() => onPageChange(page - 1)}
            size={size}
            tone="default"
            type="button"
          />
          <IconButton
            disabled={page >= pageCount}
            icon={<TbChevronRight />}
            label={nextLabel}
            onClick={() => onPageChange(page + 1)}
            size={size}
            tone="default"
            type="button"
          />
        </ButtonGroup>
      ) : null}
    </nav>
  );
}
