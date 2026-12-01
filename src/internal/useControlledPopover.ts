import { useEffect, type RefObject } from 'react';

/** Shows or hides a native popover when the parent sets `open`. Omitted `open` leaves it to the platform. */
export function useControlledPopover(
  panelRef: RefObject<HTMLElement | null>,
  open: boolean | undefined,
) {
  useEffect(() => {
    const panel = panelRef.current;
    if (open === undefined || !panel) {
      return;
    }
    if (open) {
      panel.showPopover?.();
    } else {
      panel.hidePopover?.();
    }
  }, [open, panelRef]);
}
