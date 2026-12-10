## ADDED Requirements

### Requirement: Paragraph text colour follows its container

`Paragraph` with the default tone SHALL NOT set a text colour of its own; it SHALL use the colour of its container. `tone="muted"` SHALL use that inherited colour at reduced strength. On a page surface both look as before: base content, and base content at 70%.

#### Scenario: Paragraph on the page

- **WHEN** a `Paragraph` renders directly on `base-100`
- **THEN** its text colour is `--color-base-content`

#### Scenario: Paragraph on a coloured surface

- **WHEN** a `Paragraph` renders inside an element whose text colour is `--color-primary-content`
- **THEN** its text colour is `--color-primary-content`
