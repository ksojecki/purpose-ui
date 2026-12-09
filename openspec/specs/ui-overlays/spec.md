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

### Requirement: Drawer opens a side panel

`Drawer` SHALL render a dialog named by `title` that slides in from `side` (`start` or `end`, default `start`) when `open` is true. It SHALL trap focus, make the page behind it inert, and return focus to the previously focused element on close. Escape and a close button SHALL call `onOpenChange(false)`. Sliding SHALL not animate when the user prefers reduced motion.

#### Scenario: Open and close with Escape

- **WHEN** `open` is true and the user presses Escape
- **THEN** `onOpenChange` is called with `false`

#### Scenario: Focus returns

- **WHEN** the drawer closes
- **THEN** focus returns to the element that opened it

### Requirement: Drawer closes on a backdrop click

A click on the backdrop SHALL call `onOpenChange(false)`, and a click inside the panel SHALL not.

#### Scenario: Backdrop click

- **WHEN** the user clicks outside the panel
- **THEN** `onOpenChange` is called with `false`

### Requirement: Dialog close controls use one look

`ModalWindow` SHALL render its close control as an `IconButton` with `purpose="dismiss"`, named by `closeLabel` (default "Close").

#### Scenario: Modal close

- **WHEN** a `ModalWindow` opens
- **THEN** its close control is a ghost icon button with a cross icon named "Close"

### Requirement: ConfirmDialog asks before a step

`ConfirmDialog` SHALL render a modal dialog with `title`, `children` as the question, a cancel button and a confirm button. The confirm button SHALL take `purpose` (`confirm`, `proceed` or `delete`, default `confirm`) with high emphasis. Cancel, Escape and the backdrop SHALL call `onCancel`; the confirm button SHALL call `onConfirm`.

#### Scenario: Delete confirmation

- **WHEN** `<ConfirmDialog open purpose="delete" title="Delete account?" confirmLabel="Delete">` renders
- **THEN** the confirm button is solid error and focus starts on the cancel button

#### Scenario: Escape

- **WHEN** the dialog is open and the user presses Escape
- **THEN** `onCancel` is called and `onConfirm` is not

### Requirement: ConfirmDialog waits for an async confirm

When `onConfirm` returns a promise, `ConfirmDialog` SHALL show loading on the confirm button and keep the dialog open and its buttons disabled until the promise settles.

#### Scenario: Slow confirm

- **WHEN** `onConfirm` returns a pending promise
- **THEN** Escape and the backdrop do not close the dialog until it settles

### Requirement: UnsavedChangesGuard warns before leaving

While `when` is true, `UnsavedChangesGuard` SHALL ask the browser to confirm page unload. When the app passes a `blocker` with `state` `blocked`, it SHALL show a `ConfirmDialog` with the `proceed` purpose; confirm SHALL call `blocker.proceed()` and cancel `blocker.reset()`.

#### Scenario: Closing the tab

- **WHEN** `when` is true and the page fires `beforeunload`
- **THEN** the event is cancelled so the browser asks for confirmation

#### Scenario: In-app navigation

- **WHEN** a blocked router navigation is passed in and the user chooses to leave
- **THEN** `blocker.proceed` is called

#### Scenario: Nothing unsaved

- **WHEN** `when` is false
- **THEN** no `beforeunload` listener is registered

### Requirement: Drawer slides out and follows the reading direction

`Drawer` SHALL slide its panel back to its edge when it closes and fade its backdrop in and out. `start` SHALL be the right edge in a right-to-left page. Neither SHALL animate when the user prefers reduced motion.

#### Scenario: Slide out

- **WHEN** `open` changes to false in a browser that transitions `overlay`
- **THEN** the panel slides back to its edge before the dialog leaves the top layer

#### Scenario: Right-to-left page

- **WHEN** a drawer with `side="start"` opens in a page with `dir="rtl"`
- **THEN** it slides in from the right edge

### Requirement: Popover trigger has no tone

`Popover` SHALL NOT accept `triggerTone`. The trigger's colour SHALL come from `triggerPurpose`, which defaults to `neutral`.

#### Scenario: Ghost trigger

- **WHEN** an app renders `<Popover trigger="Help" triggerPurpose="dismiss">`
- **THEN** the trigger has the ghost style

#### Scenario: Trigger tone is rejected

- **WHEN** a consumer writes `<Popover trigger="Help" triggerTone="ghost">`
- **THEN** TypeScript reports that `triggerTone` does not exist on the props

### Requirement: Overlay close action uses IconButton

`ModalWindow` and `Drawer` SHALL render their close action as an `IconButton` with `purpose="dismiss"`, with the same label, position, focus order and accessible name as before.

#### Scenario: Close a modal

- **WHEN** the reader activates the close button of an open `ModalWindow`
- **THEN** the dialog closes and focus returns where it did before this change
