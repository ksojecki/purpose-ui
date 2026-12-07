## ADDED Requirements

### Requirement: Overlay close action uses IconButton

`ModalWindow` and `Drawer` SHALL render their close action as an `IconButton` with `purpose="dismiss"`, with the same label, position, focus order and accessible name as before.

#### Scenario: Close a modal

- **WHEN** the reader activates the close button of an open `ModalWindow`
- **THEN** the dialog closes and focus returns where it did before this change
