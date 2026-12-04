import { useEffect, type ReactNode } from 'react';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';

/**
 * What the guard needs from a router's navigation blocker. React Router's `useBlocker(when)` result fits as is;
 * other routers can build the object. The library imports no router.
 */
export interface NavigationBlocker {
  state: 'unblocked' | 'blocked' | 'proceeding';
  /** Lets the blocked navigation go ahead. */
  proceed?: (() => void) | undefined;
  /** Cancels the blocked navigation and stays on the page. */
  reset?: (() => void) | undefined;
}

export interface UnsavedChangesGuardProps {
  /** Router blocker for in-app navigation, such as `useBlocker(when)`. Without it only closing or reloading the page is guarded. */
  blocker?: NavigationBlocker;
  /**
   * Text of the stay button in the dialog.
   *
   * @default 'Stay'
   */
  cancelLabel?: string;
  /**
   * The warning in the dialog.
   *
   * @default 'You have unsaved changes. If you leave now, they are lost.'
   */
  children?: ReactNode;
  /**
   * Text of the leave button in the dialog.
   *
   * @default 'Leave'
   */
  confirmLabel?: string;
  /** True while the page holds unsaved changes. */
  when: boolean;
  /**
   * Title of the dialog.
   *
   * @default 'Leave this page?'
   */
  title?: string;
}

function askBeforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
}

/**
 * Warns before the user loses unsaved changes. While `when` is true the browser asks before the tab closes or reloads
 * (it shows its own text), and a blocked in-app navigation opens a confirmation dialog.
 *
 * @example
 * ```tsx
 * const blocker = useBlocker(isDirty);
 *
 * <UnsavedChangesGuard blocker={blocker} when={isDirty}>
 *   Your changes are not saved. If you leave now, they are lost.
 * </UnsavedChangesGuard>
 * ```
 *
 * @intent unsaved changes, leave page guard, discard changes
 */
export function UnsavedChangesGuard({
  blocker,
  cancelLabel = 'Stay',
  children = 'You have unsaved changes. If you leave now, they are lost.',
  confirmLabel = 'Leave',
  title = 'Leave this page?',
  when,
}: UnsavedChangesGuardProps) {
  useEffect(() => {
    if (!when) {
      return undefined;
    }
    window.addEventListener('beforeunload', askBeforeUnload);
    return () => window.removeEventListener('beforeunload', askBeforeUnload);
  }, [when]);

  return (
    <ConfirmDialog
      cancelLabel={cancelLabel}
      confirmLabel={confirmLabel}
      onCancel={() => blocker?.reset?.()}
      onConfirm={() => blocker?.proceed?.()}
      open={blocker?.state === 'blocked'}
      purpose="proceed"
      title={title}
    >
      {children}
    </ConfirmDialog>
  );
}
