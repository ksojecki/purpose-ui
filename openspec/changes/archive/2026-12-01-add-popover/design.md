## Context

`Dropdown` already opens a native popover from a `Button`, anchored with `anchor-name` and `position-area`. It is a menu button: `aria-haspopup="true"` and an option to close after a choice.

## Goals / Non-Goals

**Goals:** a panel for help text or a short form, announced as a collapsed or expanded button, with the platform's Escape, light dismiss and focus return.

**Non-Goals:** hover tooltips (`Tooltip` covers them), modal content (`ModalWindow`), and positioning in browsers without CSS anchor positioning beyond what `Dropdown` already gets.

## Decisions

- **Disclosure, not dialog.** The trigger gets `aria-expanded` and no `aria-haspopup`, and the panel has no role. The panel is the next sibling of the trigger, so it comes next in reading and Tab order. A `role="dialog"` would suggest focus moves into it, which a native `popover="auto"` does not do.
- **Same trigger props as `Dropdown`.** `triggerPurpose`, `triggerTone`, `triggerSize`, `triggerSquare` and `triggerLabel` work the same way, so moving `HelpButton` across is a rename.
- **Flip fallbacks.** `position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline` keeps help near the bottom of a sheet on screen. The panel uses `my-2` so the gap works on either side, and a `max-w` keeps it inside a 320px viewport.
- **Shared internals.** `useControlledPopover` and `popoverFade` move to `src/internal/`, because the `overlays` and `navigation` groups now both use them.

## Risks / Trade-offs

- Without anchor positioning (older Firefox and Safari), the panel opens in the top layer at its default position, as `Dropdown` does today.
