# Spec Delta

## ADDED Requirements

### Requirement: Timeline lists events in order

`Timeline` SHALL render an ordered list (`role="list"`) of `items`, each with a `title`, an optional `time`, `description` and `icon`, and a connector to the next item. `orientation` SHALL be `vertical` (default) or `horizontal`. A `time` SHALL render in a `<time>` element when `dateTime` is given.

#### Scenario: Ordered events

- **WHEN** `items` has three entries
- **THEN** three list items render in the given order with connectors between them

#### Scenario: Last item

- **WHEN** an item is the last
- **THEN** it has no connector after it

### Requirement: Timeline items can carry a purpose

An item's `purpose` SHALL color its marker with the matching theme token. The state SHALL also be available as text, so color is not the only signal.

#### Scenario: Success item

- **WHEN** an item has `purpose="success"` and `status="Done"`
- **THEN** the marker uses the success token and "Done" is in the item's text
