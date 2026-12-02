## ADDED Requirements

### Requirement: SwatchPicker chooses one colour

`SwatchPicker` SHALL render a group named by `label` with one radio input per option, named by the option's `label` and showing its `color` as a round swatch. The option whose `value` equals `value` SHALL be checked. Choosing an option SHALL call `onChange` with its value. Disabled options, or every option when `disabled` is set, SHALL not be selectable.

#### Scenario: Choose a swatch

- **WHEN** the user chooses the "Teal" swatch
- **THEN** `onChange` is called with its value

#### Scenario: Keyboard

- **WHEN** focus is on the checked swatch
- **THEN** the arrow keys move the choice between swatches, as in any native radio group

### Requirement: SwatchPicker describes and marks swatches

An option's `description` SHALL be its tooltip and its accessible description. A `marked` option SHALL show a small decorative dot. With `error`, the group SHALL be marked invalid and show the error.

#### Scenario: Used colour

- **WHEN** an option has `description` "Used by Groceries" and `marked`
- **THEN** its radio is described by "Used by Groceries" and the swatch shows a dot
