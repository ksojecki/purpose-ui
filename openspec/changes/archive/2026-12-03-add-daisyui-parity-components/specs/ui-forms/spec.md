# Spec Delta

## ADDED Requirements

### Requirement: Field groups controls in a fieldset

`Field` SHALL render a `<fieldset>` with its `label` as a `<legend>` when it has no `controlId`, so a group of controls shares one accessible name.

#### Scenario: Group of radios

- **WHEN** `Field label="Plan"` has no `controlId` and wraps three radios
- **THEN** a group named "Plan" contains the three radios

### Requirement: Rating selects a score

`Rating` SHALL render a radio group named by `label` with `max` options (default 5). Arrow keys SHALL move the selection and call `onValueChange` with the new value. With `readOnly`, it SHALL render an image named "`value` out of `max`" and no radios.

#### Scenario: Arrow key

- **WHEN** value is 3 and the user presses Right Arrow on the group
- **THEN** `onValueChange` is called with `4`

#### Scenario: Read only

- **WHEN** `readOnly` is set with value 4 and max 5
- **THEN** an image named "4 out of 5" renders

### Requirement: FilterGroup allows no selection

`FilterGroup` SHALL render a group named by `label` of options and a reset control named by `resetLabel`. Selecting an option SHALL call `onChange` with its value, and the reset control SHALL call `onChange` with an empty string and SHALL be shown only while a value is selected.

#### Scenario: Reset

- **WHEN** an option is selected and the user activates the reset control
- **THEN** `onChange` is called with `""` and the control hides

### Requirement: Calendar picks a day from a month grid

`Calendar` SHALL render a `role="grid"` month for `month` with weekday headers in `locale`, and SHALL call `onValueChange` with an ISO `YYYY-MM-DD` string when a day is activated. The selected day SHALL have `aria-selected="true"`. Days outside `min` and `max` SHALL be disabled.

#### Scenario: Select a day

- **WHEN** the user activates the 15th
- **THEN** `onValueChange` is called with that date as `YYYY-MM-DD`

#### Scenario: Out of range

- **WHEN** `min` is the 10th
- **THEN** the 9th is disabled

### Requirement: Calendar supports keyboard navigation

Only one day SHALL be in the tab order. Arrow keys SHALL move by a day or a week, Home and End SHALL move to the start and end of the week, and PageUp and PageDown SHALL change the month and call `onMonthChange`.

#### Scenario: Next week

- **WHEN** focus is on a day and the user presses Down Arrow
- **THEN** focus moves to the same weekday one week later
