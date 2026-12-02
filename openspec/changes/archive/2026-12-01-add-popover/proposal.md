## Why

Apps show help text and small forms in a panel that opens from a button. Transport's `HelpButton` puts help text in a `Dropdown`, and `Dropdown` marks its trigger with `aria-haspopup="true"`, which screen readers announce as a menu. The panel holds text, not menu items, so the announcement is wrong.

## What Changes

- Add `Popover` to the `overlays` export group (`@ksojecki/purpose-ui/overlays`).
- `Popover` renders a trigger `Button` and a panel in a native `popover="auto"` element, anchored to the trigger with CSS anchor positioning. The trigger reports `aria-expanded` and has no `aria-haspopup`.
- The panel flips to the other side when there is no room below or beside the trigger.
- Move `useControlledPopover` and the popover fade classes to `src/internal/` so `Dropdown` and `Popover` share them. `Dropdown` keeps its behaviour.
- Add a docs page with a help-text example and a short-form example.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

- `ui-overlays`: popover panel opened from a button.

### Modified Capabilities

## Impact

- `src/overlays/Popover/*`, `src/overlays/index.ts`, `src/internal/useControlledPopover.ts`, `src/internal/popoverFade.ts` (moved from `src/navigation/`), `src/navigation/Dropdown.tsx`, `src/navigation/NavMenu.tsx`.
- `docs/src/content/components/popover.mdx`, `docs/src/examples/popover/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
