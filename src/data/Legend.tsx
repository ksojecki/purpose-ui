import type { Key, ReactNode } from 'react';
import { chartColour } from '../internal/chartColour';
import { joinClassNames } from '../internal/classNames';

export interface LegendItem {
  /** React key. Defaults to the item's index. */
  key?: Key;
  /** Series name. */
  label: ReactNode;
  /** Any CSS colour, such as a category colour. Fills the dot and the share bar. Defaults to the theme's chart colours in order (`--chart-1` to `--chart-6`). */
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
 *
 * @intent chart legend, colour key
 */
export function Legend({ items, label, formatShare = defaultFormatShare, className }: LegendProps) {
  return (
    <ul
      aria-label={label}
      className={joinClassNames('grid min-w-0 list-none! gap-3 pl-0!', className)}
      role="list"
    >
      {items.map((item, index) => (
        <li className="min-w-0" key={item.key ?? index}>
          <div className="flex items-center gap-2">
            {item.swatch === undefined ? (
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color ?? chartColour(index) }}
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
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(0, item.share))}%`,
                  backgroundColor: item.color ?? chartColour(index),
                }}
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
