## ADDED Requirements

### Requirement: NumberInput reports numbers

`NumberInput` SHALL render an `<input type="number">` showing `value`, or an empty field when `value` is `null`. On change it SHALL call `onValueChange` with the field's number, or `null` when the field is empty or not a number. It SHALL support `label`, `hint`, `error`, `controlSize` and `fullWidth` as `Input` does, and pass other native input props to the input.

#### Scenario: Typing a number

- **WHEN** the user types "2.5" into an empty field
- **THEN** `onValueChange` receives 2.5

#### Scenario: Clearing the field

- **WHEN** the user clears a field that showed 3
- **THEN** `onValueChange` receives `null`

### Requirement: NumberInput shows a unit

When `unit` is set, `NumberInput` SHALL show it after the number inside the field and SHALL add it to the input's accessible description.

#### Scenario: Grams

- **WHEN** `unit` is "g" and `label` is "Amount"
- **THEN** the input named "Amount" is described by "g" and "g" appears inside the field
