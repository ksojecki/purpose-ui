import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { joinClassNames } from '../internal/classNames';

export interface TabItem {
  /** Passed to `onValueChange`; unique within the list. */
  id: string;
  /** Text or content of the tab button. */
  label: ReactNode;
  /** Panel shown while the tab is selected. Kept mounted and `hidden` otherwise. */
  content: ReactNode;
  /** Cannot be selected; the arrow keys skip it. */
  disabled?: boolean;
}

export interface TabsProps {
  /** Accessible name of the tab list. */
  label: string;
  /** One tab and panel per item, in order. */
  items: TabItem[];
  /** `id` of the selected tab. */
  value: string;
  /** Called with the `id` of the tab the user selects. */
  onValueChange: (id: string) => void;
  /** Classes for the wrapper around the tab list and panels. */
  className?: string;
}

const tabOffset = (key: string, index: number, count: number) => {
  switch (key) {
    case 'ArrowRight':
      return { start: index, step: 1 };
    case 'ArrowLeft':
      return { start: index, step: -1 };
    case 'Home':
      return { start: -1, step: 1 };
    case 'End':
      return { start: count, step: -1 };
    default:
      return undefined;
  }
};

/** The enabled tab the key moves to, wrapping at the ends; `undefined` for other keys. */
function targetTab(items: TabItem[], index: number, key: string) {
  const move = tabOffset(key, index, items.length);
  if (!move) {
    return undefined;
  }
  for (let offset = 1; offset <= items.length; offset += 1) {
    const candidate =
      items[(((move.start + move.step * offset) % items.length) + items.length) % items.length];
    if (candidate && !candidate.disabled) {
      return candidate;
    }
  }
  return undefined;
}

/**
 * Tabs that switch between panels of content, following the WAI-ARIA tabs pattern.
 * For a choice that changes a value in place, such as a view or a filter, use `SegmentedControl`.
 *
 * @example
 * ```tsx
 * <Tabs
 *   items={[
 *     { id: 'summary', label: 'Summary', content: <Summary /> },
 *     { id: 'categories', label: 'Categories', content: <CategoryTable /> },
 *   ]}
 *   label="Report"
 *   onValueChange={setTab}
 *   value={tab}
 * />
 * ```
 *
 * @intent tabs, switch panels
 */
export function Tabs({ label, items, value, onValueChange, className }: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = (index: number) => `${baseId}-panel-${index}`;

  const tabStop =
    items.find((item) => item.id === value && !item.disabled)?.id ??
    items.find((item) => !item.disabled)?.id;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = targetTab(items, index, event.key);
    if (!target) {
      return;
    }
    event.preventDefault();
    tabRefs.current.get(target.id)?.focus();
    onValueChange(target.id);
  };

  return (
    <div className={className}>
      <div aria-label={label} className="tabs tabs-border" role="tablist">
        {items.map((item, index) => {
          const selected = item.id === value;
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) {
                  tabRefs.current.set(item.id, node);
                } else {
                  tabRefs.current.delete(item.id);
                }
              }}
              aria-controls={panelId(index)}
              aria-selected={selected}
              className={joinClassNames('tab', selected ? 'tab-active' : undefined)}
              disabled={item.disabled}
              id={tabId(index)}
              onClick={() => onValueChange(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              role="tab"
              tabIndex={item.id === tabStop ? 0 : -1}
              type="button"
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, index) => (
        <div
          key={item.id}
          aria-labelledby={tabId(index)}
          className="animate-fade-in pt-4"
          hidden={item.id !== value}
          id={panelId(index)}
          role="tabpanel"
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
