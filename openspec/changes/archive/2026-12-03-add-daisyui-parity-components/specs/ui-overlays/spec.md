# Spec Delta

## ADDED Requirements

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
