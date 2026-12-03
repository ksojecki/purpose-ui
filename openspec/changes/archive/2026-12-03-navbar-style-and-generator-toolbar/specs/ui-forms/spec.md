# Spec Delta

## ADDED Requirements

### Requirement: SegmentedControl matches button height

A `SegmentedControl` SHALL be as tall as a `Button` of the same `size`, track border and padding included, so it lines up with inputs and buttons in a toolbar.

#### Scenario: Small toolbar

- **WHEN** a `SegmentedControl size="sm"` sits next to a `Button size="sm"`
- **THEN** both are 32 px tall
