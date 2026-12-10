# ui-typography Specification

## Purpose

Defines the text components in the `@ksojecki/purpose-ui/typography` export group and how they mark up text for sighted and assistive-technology users.

## Requirements

### Requirement: Kbd shows a keyboard key

`Kbd` SHALL render its children in a native `<kbd>` element with the daisyUI `kbd` class. Native `<kbd>` props SHALL pass through.

#### Scenario: A key

- **WHEN** `Kbd` renders "Esc"
- **THEN** the page has a `<kbd>` element with the text "Esc"

### Requirement: Kbd sizes

`Kbd` SHALL accept `size` of `xs`, `sm`, `md` or `lg`, defaulting to `sm`, and SHALL apply the matching daisyUI size class.

#### Scenario: Large key

- **WHEN** `size` is "lg"
- **THEN** the `<kbd>` has the `kbd-lg` class

### Requirement: Paragraph text colour follows its container

`Paragraph` with the default tone SHALL NOT set a text colour of its own; it SHALL use the colour of its container. `tone="muted"` SHALL use that inherited colour at reduced strength. On a page surface both look as before: base content, and base content at 70%.

#### Scenario: Paragraph on the page

- **WHEN** a `Paragraph` renders directly on `base-100`
- **THEN** its text colour is `--color-base-content`

#### Scenario: Paragraph on a coloured surface

- **WHEN** a `Paragraph` renders inside an element whose text colour is `--color-primary-content`
- **THEN** its text colour is `--color-primary-content`
