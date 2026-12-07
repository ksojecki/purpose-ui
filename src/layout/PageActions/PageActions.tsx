import { Children, isValidElement, useEffect, type ReactNode } from 'react';
import { Button } from '../../actions/Button';
import { resolveButtonStyle, type ButtonStyleOptions } from '../../internal/buttonStyle';
import { PageActionsRow, type PageActionEntry } from './PageActionsRow';

export interface PageActionsItemProps {
  /** One action: a button or a link. */
  children: ReactNode;
  /**
   * Keeps this action visible when the row runs out of room. Without a marked item, the first action is primary.
   *
   * @default false
   */
  primary?: boolean;
}

/** Wraps one action of `PageActions` to mark it `primary`. Not rendered on its own. */
export function PageActionsItem({ children }: PageActionsItemProps) {
  return children;
}

export interface PageActionsProps {
  /** The actions, each a child or a `PageActions.Item`. */
  children: ReactNode;
  /**
   * Accessible name of the menu button that holds the actions that do not fit.
   *
   * @default 'More'
   */
  moreLabel?: string;
  className?: string;
}

const DOUBLE_PRIMARY_WARNING =
  'PageActions: more than one action is a solid primary button. Keep one per page and give the others `emphasis="normal"` or `emphasis="low"`.';

function toEntries(children: ReactNode): PageActionEntry[] {
  const entries = Children.toArray(children).map((child, index) => {
    if (isValidElement<PageActionsItemProps>(child) && child.type === PageActionsItem) {
      return {
        action: child.props.children,
        key: child.key ?? index,
        marked: !!child.props.primary,
      };
    }
    return { action: child, key: index, marked: false };
  });

  const hasMarked = entries.some((entry) => entry.marked);
  return entries.map((entry, index) => ({
    action: entry.action,
    key: entry.key,
    primary: hasMarked ? entry.marked : index === 0,
  }));
}

function isSolidPrimaryAction(action: ReactNode): boolean {
  if (!isValidElement<ButtonStyleOptions>(action)) {
    return false;
  }
  // Only elements that take button props: a plain `<span>` has no purpose to resolve.
  if (action.type !== Button && action.props.purpose === undefined) {
    return false;
  }
  const style = resolveButtonStyle(action.props);
  return style.tone === 'primary' && style.look === 'solid';
}

function countSolidPrimaryActions(entries: PageActionEntry[]): number {
  return entries.filter((entry) => isSolidPrimaryAction(entry.action)).length;
}

/**
 * One row of page actions for a `PageHeader`. When the row runs out of room, the actions marked `primary`
 * stay visible and the rest move into a "More" menu, keeping their names and handlers. It hides when printing.
 * In development it warns when two actions are solid primary buttons.
 *
 * @example
 * ```tsx
 * <PageHeader
 *   actions={
 *     <PageActions>
 *       <Button purpose="save">Save</Button>
 *       <Button purpose="utility">Print</Button>
 *       <Button purpose="delete">Delete</Button>
 *     </PageActions>
 *   }
 *   title="Recipe"
 * />
 * ```
 *
 * @intent page actions, header actions, overflow menu on small screens
 */
export function PageActions({ children, className, moreLabel = 'More' }: PageActionsProps) {
  const entries = toEntries(children);
  const solidPrimaryCount = countSolidPrimaryActions(entries);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && solidPrimaryCount > 1) {
      console.warn(DOUBLE_PRIMARY_WARNING);
    }
  }, [solidPrimaryCount]);

  // A new number of actions remounts the row, which measures them again.
  return (
    <PageActionsRow
      className={className}
      entries={entries}
      key={entries.length}
      moreLabel={moreLabel}
    />
  );
}

PageActions.Item = PageActionsItem;
