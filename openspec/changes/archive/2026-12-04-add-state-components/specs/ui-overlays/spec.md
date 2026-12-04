# Spec Delta

## ADDED Requirements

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
