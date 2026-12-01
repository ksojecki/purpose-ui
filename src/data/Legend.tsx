import type { Key, ReactNode } from 'react';
import { joinClassNames } from '../internal/classNames';

export interface LegendItem {
  /** React key. Defaults to the item's index. */
  key?: Key;
  /** Series name. */
  label: ReactNode;
  /** Any CSS colour, such as `var(--color-primary)` or a category colour. Fills the dot and the share bar. */
  color?: string;
  /** Marker shown in place of the dot, such as a line sample. Hidden from screen readers. */
  swatch?: ReactNode;
  /** Figure after the label, such as a formatted amount. */
  value?: ReactNode;
  /** Percentage from 0 to 100. Shows the percentage and a bar under the row. */
  share?: number;
}

export interface LegendProps {
  /** One row per series, in display order. */
  items: LegendItem[];
  /** Accessible name of the list. */
  label?: string;
  /**
   * Percentage text.
   *
   * @default (share) => `${Math.round(share)}%`
   */
  formatShare?: (share: number) => string;
  /** Classes for the list. */
  className?: string;
}

const defaultFormatShare = (share: number) => `${Math.round(share)}%`;

/**
 * Key for a chart or map: a swatch, label and optional value and share bar per series.
 *
 * @example
 * ```tsx
 * <Legend
 *   items={[
 *     { label: 'Groceries', color: 'var(--color-primary)', value: '1 240 zł', share: 62 },
 *     { label: 'Transport', color: 'var(--color-secondary)', value: '760 zł', share: 38 },
 *   ]}
 *   label="Spending by category"
 * />
 * ```
 */
export function Legend({ items, label, formatShare = defaultFormatShare, className }: LegendProps) {
  return (
    <ul
      aria-label={label}
      className={joinClassNames('grid min-w-0 list-none! gap-3 pl-0!', className)}
      role="list"
    >
      {items.map((item, index) => (
        <li key={item.key ?? index}>
          <div className="flex items-center gap-2">
            {item.swatch === undefined ? (
              <span
                aria-hidden="true"
                className={joinClassNames(
                  'size-2 shrink-0 rounded-full',
                  item.color === undefined ? 'bg-base-content/40' : undefined,
                )}
                style={{ backgroundColor: item.color }}
              />
            ) : (
              <span aria-hidden="true" className="flex shrink-0 items-center">
                {item.swatch}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
            {item.value === undefined ? null : (
              <span className="shrink-0 font-medium tabular-nums">{item.value}</span>
            )}
            {item.share === undefined ? null : (
              <span className="w-10 shrink-0 text-right text-xs text-base-content/60 tabular-nums">
                {formatShare(item.share)}
              </span>
            )}
          </div>
          {item.share === undefined ? null : (
            <div aria-hidden="true" className="mt-1.5 h-1 overflow-hidden rounded-full bg-base-200">
              <div
                className={joinClassNames(
                  'h-full rounded-full',
                  item.color === undefined ? 'bg-base-content/40' : undefined,
                )}
                style={{
                  width: `${Math.min(100, Math.max(0, item.share))}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
