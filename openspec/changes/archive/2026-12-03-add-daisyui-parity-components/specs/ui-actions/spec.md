# Spec Delta

## ADDED Requirements

### Requirement: FloatingActionButton is a fixed icon action

`FloatingActionButton` SHALL render a `type="button"` button with an `icon` and a required `label` used as its accessible name. It SHALL be fixed to the corner named by `placement` (default bottom end), colored by `purpose`, and SHALL call `onClick` when activated.

#### Scenario: Accessible name

- **WHEN** it has `label="New message"`
- **THEN** a button named "New message" is in the document

#### Scenario: Activation by keyboard

- **WHEN** the button has focus and the user presses Enter or Space
- **THEN** `onClick` is called once
