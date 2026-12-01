# ui-typography Specification

## Purpose

TBD - created by archiving change add-kbd. Update Purpose after archive.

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
