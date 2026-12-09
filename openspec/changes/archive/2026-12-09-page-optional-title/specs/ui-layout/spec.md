## ADDED Requirements

### Requirement: Page works without a title

`Page` SHALL accept a `Page.Content` child alone. When `Page.Title` is given it SHALL render before the content. The `main` frame SHALL use the same classes, padding and gap with or without a title.

#### Scenario: Title-less page keeps the frame

- **WHEN** a `Page` renders only `Page.Content`
- **THEN** the `main` element has the same classes as a titled `Page` and no level-1 heading is rendered
