# ui-actions Specification

## Purpose

Defines the button components in the `@ksojecki/purpose-ui/actions` export group.

## Requirements

### Requirement: ExpandToggle reports and changes an expanded state

`ExpandToggle` SHALL render a `type="button"` button with `aria-expanded` equal to `expanded` and `aria-controls` equal to `controls` when it is set. Activating it SHALL call `onExpandedChange(!expanded)`. It SHALL show a chevron that turns 180° when expanded and does not animate when the user prefers reduced motion.

#### Scenario: Expand

- **WHEN** a collapsed toggle is activated
- **THEN** `onExpandedChange` is called with `true`

#### Scenario: Controlled region

- **WHEN** `controls` is `filters`
- **THEN** the button has `aria-controls="filters"`

### Requirement: ExpandToggle is named by its label

Without `showLabel`, the toggle SHALL be an icon-only button named by `label`, with `label` as its tooltip. With `showLabel`, it SHALL show `label` as text before the chevron.

#### Scenario: Icon-only

- **WHEN** `label` is "Optional filters" and `showLabel` is not set
- **THEN** the button's accessible name is "Optional filters" and it shows no text

#### Scenario: Visible label

- **WHEN** `showLabel` is set
- **THEN** the button shows "Optional filters" as text
