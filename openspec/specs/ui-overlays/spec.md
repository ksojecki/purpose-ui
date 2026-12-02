# ui-overlays Specification

## Purpose

Defines the components in the `@ksojecki/purpose-ui/overlays` export group that show content above the page.

## Requirements

### Requirement: Popover opens a panel from a button

`Popover` SHALL render a trigger button and a panel in a native `popover="auto"` element. The button SHALL target the panel with `popovertarget`. The panel SHALL come right after the trigger in the DOM.

#### Scenario: Linked trigger and panel

- **WHEN** `Popover` renders with `trigger` "?" and `triggerLabel` "About walking time"
- **THEN** a button named "About walking time" has `popovertarget` set to the panel's id, and the panel is the button's next sibling

### Requirement: Popover trigger is a disclosure

The trigger SHALL report the panel state with `aria-expanded` and SHALL NOT set `aria-haspopup`.

#### Scenario: Closed and open

- **WHEN** the panel is closed
- **THEN** the trigger has `aria-expanded="false"` and no `aria-haspopup`
- **WHEN** the panel fires a `toggle` event with `newState` "open"
- **THEN** the trigger has `aria-expanded="true"` and `onOpenChange` is called with `true`

### Requirement: Popover can be controlled

When `open` is set, `Popover` SHALL show or hide the panel to match it. When `open` is omitted, the platform SHALL open and close the panel.

#### Scenario: Parent closes the panel

- **WHEN** `open` changes from `true` to `false`
- **THEN** the panel's `hidePopover` is called
