## ADDED Requirements

### Requirement: Legend lists labelled series

`Legend` SHALL render a list with one item per entry in `items`, named by `label` when it is set. Each item SHALL show its `label`, then `value` when set. Each item SHALL show `swatch` when set, otherwise a dot in `color`. Swatches SHALL be hidden from screen readers.

#### Scenario: Named list

- **WHEN** `label` is "Spending by category" and there are three items
- **THEN** a list named "Spending by category" has three list items

#### Scenario: Custom swatch

- **WHEN** an item has a `swatch`
- **THEN** the item shows the swatch and no dot

### Requirement: Legend shows shares

An item with `share` SHALL show the share as text, formatted by `formatShare` (default: rounded, with a percent sign), and a decorative bar whose width is the share clamped to 0–100 percent, in the item's `color`.

#### Scenario: Default format

- **WHEN** an item has `share` 42.4
- **THEN** it shows "42%" and a bar 42.4% wide

#### Scenario: Out of range

- **WHEN** an item has `share` 120
- **THEN** its bar is 100% wide
