# Spec Delta

## ADDED Requirements

### Requirement: Status shows a state as a dot

`Status` SHALL render a small dot colored by `purpose` and sized by `size`. When `label` is set, it SHALL have `role="img"` and that accessible name; otherwise it SHALL be hidden from assistive technology.

#### Scenario: Named status

- **WHEN** `Status` has `purpose="success"` and `label="Online"`
- **THEN** an image named "Online" is in the document

#### Scenario: Decorative status

- **WHEN** `Status` has no `label`
- **THEN** it is not exposed to assistive technology
