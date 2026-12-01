## ADDED Requirements

### Requirement: StepList lists steps with a status

`StepList` SHALL render an ordered list with one item per entry in `items`, named by `label` when it is set. Each item SHALL show its `label`, a decorative status icon (a spinner when `active`) and `detail` when set. Each item SHALL include a visually hidden status word from `labels` (default "Waiting", "In progress", "Done" and "Failed").

#### Scenario: Named list

- **WHEN** `label` is "Import steps" and there are three items
- **THEN** a list named "Import steps" has three list items

#### Scenario: Status word

- **WHEN** an item has `status` "done" and `labels` sets `done` to "Gotowe"
- **THEN** the item's text includes "Gotowe" and its icon is hidden from screen readers

### Requirement: StepList marks the active and failed steps

An item with `status` "active" SHALL have `aria-current="step"`. An item with `status` "failed" SHALL render its `detail` in the error colour.

#### Scenario: Active step

- **WHEN** the second of three items is active
- **THEN** only the second item has `aria-current="step"`

#### Scenario: Failed step

- **WHEN** an item has `status` "failed" and `detail` "Server error"
- **THEN** "Server error" uses the error text colour
