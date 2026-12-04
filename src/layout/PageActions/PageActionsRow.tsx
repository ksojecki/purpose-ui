import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { TbDots } from '../../icons';
import { Dropdown } from '../../navigation/Dropdown';
import { joinClassNames } from '../../internal/classNames';

export interface PageActionEntry {
  action: ReactNode;
  key: string | number;
  primary: boolean;
}

interface PageActionsRowProps {
  entries: PageActionEntry[];
  moreLabel: string;
  className?: string;
}

interface Measurement {
  available: number;
  moreWidth: number;
  widths: number[];
}

const GAP_PIXELS = 8;
// Room kept for the More button before it has been rendered and measured.
const MORE_BUTTON_FALLBACK_PIXELS = 48;

/** How many actions fit, primary ones first and then the rest in order. Returns the indexes that stay visible. */
function chooseVisible(
  entries: PageActionEntry[],
  widths: number[],
  available: number,
  moreWidth: number,
): Set<number> {
  const totalWidth =
    widths.reduce((sum, width) => sum + width, 0) + GAP_PIXELS * (entries.length - 1);
  if (totalWidth <= available) {
    return new Set(entries.map((_entry, index) => index));
  }

  const visible = new Set<number>();
  let used = moreWidth;
  const indexes = entries.map((_entry, index) => index);
  const order = [
    ...indexes.filter((index) => entries[index]?.primary),
    ...indexes.filter((index) => !entries[index]?.primary),
  ];
  let roomLeft = true;
  for (const index of order) {
    const width = (widths[index] ?? 0) + GAP_PIXELS;
    const isPrimary = entries[index]?.primary === true;
    // Once one action does not fit, the later ones go to the menu too, so the order never changes.
    if (isPrimary || (roomLeft && used + width <= available)) {
      visible.add(index);
      used += width;
    } else {
      roomLeft = false;
    }
  }
  return visible;
}

interface MoreMenuProps {
  entries: PageActionEntry[];
  label: string;
  nodeRef: RefObject<HTMLDivElement | null>;
}

/** The actions that did not fit, in a menu opened by a "More" button. */
function MoreMenu({ entries, label, nodeRef }: MoreMenuProps) {
  return (
    <div className="shrink-0" ref={nodeRef}>
      <Dropdown
        align="end"
        contentClassName="flex flex-col gap-2"
        trigger={<TbDots aria-hidden="true" />}
        triggerLabel={label}
        triggerSquare
      >
        {entries.map((entry) => (
          <div key={entry.key}>{entry.action}</div>
        ))}
      </Dropdown>
    </div>
  );
}

/**
 * Renders every action first, measures their widths once, and from then on only recomputes which ones fit
 * when the row resizes. The parent remounts it when the number of actions changes.
 */
export function PageActionsRow({ className, entries, moreLabel }: PageActionsRowProps) {
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const itemNodes = useRef<Array<HTMLDivElement | null>>([]);
  const moreNode = useRef<HTMLDivElement | null>(null);
  const measuredWidths = useRef<number[]>([]);
  const [measure, setMeasure] = useState<Measurement>();

  useEffect(() => {
    if (!row || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(() => {
      itemNodes.current.forEach((node, index) => {
        if (node && !measuredWidths.current[index]) {
          measuredWidths.current[index] = node.offsetWidth;
        }
      });
      setMeasure({
        available: row.clientWidth,
        moreWidth: moreNode.current?.offsetWidth ?? MORE_BUTTON_FALLBACK_PIXELS,
        widths: [...measuredWidths.current],
      });
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, [row]);

  const visible = measure
    ? chooseVisible(entries, measure.widths, measure.available, measure.moreWidth + GAP_PIXELS)
    : new Set(entries.map((_entry, index) => index));
  const overflow = entries.filter((_entry, index) => !visible.has(index));

  const fullWidth = measure
    ? measure.widths.reduce((sum, width) => sum + width, 0) + GAP_PIXELS * (entries.length - 1)
    : undefined;

  // The spacer keeps the wrapper as wide as every action together, so hiding an action never narrows the
  // room the next measurement sees.
  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)]" data-print="hide">
      {fullWidth === undefined ? null : (
        <div
          aria-hidden="true"
          className="col-start-1 row-start-1 h-0"
          style={{ width: fullWidth }}
        />
      )}
      <div
        className={joinClassNames(
          'col-start-1 row-start-1 flex min-w-0 flex-nowrap items-center justify-end gap-2',
          className,
        )}
        ref={setRow}
      >
        {entries.map((entry, index) =>
          visible.has(index) ? (
            <div
              className="shrink-0"
              data-primary={entry.primary ? 'true' : undefined}
              key={entry.key}
              ref={(node) => {
                itemNodes.current[index] = node;
              }}
            >
              {entry.action}
            </div>
          ) : null,
        )}
        {overflow.length > 0 ? (
          <MoreMenu entries={overflow} label={moreLabel} nodeRef={moreNode} />
        ) : null}
      </div>
    </div>
  );
}
