# ui-forms Specification

## Purpose

Defines the form controls in the `@ksojecki/purpose-ui/forms` export group and how they take input from keyboard, pointer and assistive-technology users.

## Requirements

### Requirement: ColorInput edits a hex colour

`ColorInput` SHALL show a colour swatch that opens the platform colour picker and a text field holding the same value as a 6-digit lowercase hex colour (`#rrggbb`). Choosing a colour in either control SHALL update the other control and call `onChange` with the hex value.

#### Scenario: Pick from swatch

- **WHEN** the user picks a colour in the swatch's picker
- **THEN** the text field shows its hex value and `onChange` receives it

#### Scenario: Type a value

- **WHEN** the user types `#A65F33` in the text field
- **THEN** the swatch shows that colour and `onChange` receives `#a65f33`

### Requirement: ColorInput reports invalid text

`ColorInput` SHALL accept `#rgb` and `#rrggbb`, with or without the leading `#`. While the text is not a valid colour, it SHALL mark the field invalid (`aria-invalid`), keep the swatch at the last valid colour, and not call `onChange`.

#### Scenario: Partial entry

- **WHEN** the user has typed `#a6`
- **THEN** the field is marked invalid and `onChange` is not called

### Requirement: ColorInput is labelled and keyboard operable

`ColorInput` SHALL work inside `Field` and `FormField`. Both of its controls SHALL be reachable with Tab, and both SHALL get accessible names from the field label: the text field takes the label itself, and the swatch takes the label plus "colour picker".

#### Scenario: Screen reader names

- **WHEN** `ColorInput` is rendered in a `Field` labelled "Primary"
- **THEN** the text field is announced as "Primary" and the swatch as "Primary colour picker"
