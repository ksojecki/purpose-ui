# ui-forms Specification

## Purpose

Defines the form controls in the `@ksojecki/purpose-ui/forms` export group and how they take input from keyboard, pointer and assistive-technology users.

## Requirements

### Requirement: FileInput is a drop zone with a file picker

`FileInput` SHALL render an area that shows an upload icon, a drop prompt and a "Choose file" action ("Choose files" with `multiple`). Clicking anywhere in the area SHALL open the platform file picker, and dropping files on it SHALL select them. Both ways SHALL call `onChange` with the native change event, whose `currentTarget.files` holds the selection.

#### Scenario: Pick with the pointer

- **WHEN** the user clicks the area and picks `statement.csv`
- **THEN** `onChange` is called and `event.currentTarget.files[0].name` is `statement.csv`

#### Scenario: Drop a file

- **WHEN** the user drops `statement.csv` on the area
- **THEN** `onChange` is called with `statement.csv` in `currentTarget.files`

### Requirement: FileInput shows the drop target while dragging

While files are dragged over an enabled `FileInput`, the area SHALL change its border and background to show that it accepts the drop, and SHALL return to its resting look when the drag leaves or ends. A disabled `FileInput` SHALL not react to drags or accept drops.

#### Scenario: Drag over and away

- **WHEN** the user drags a file over the area and then out of it without dropping
- **THEN** the area is highlighted while the file is over it and back to normal afterwards

### Requirement: FileInput shows and clears the selection

After a selection the area SHALL list each selected file's name and size, and SHALL offer a remove button named by `removeLabel` (default "Remove file", "Remove files" with `multiple`). Remove SHALL clear the selection and call `onChange` with an empty `files` list. With no selection the area SHALL show the prompt again.

#### Scenario: Remove the selection

- **WHEN** `report.pdf` (2 MB) is selected and the user activates "Remove file"
- **THEN** `onChange` is called with no files and the area shows the drop prompt

#### Scenario: Selected file listed

- **WHEN** the user selects `report.pdf` of 2,097,152 bytes
- **THEN** the area shows `report.pdf` and `2 MB`

### Requirement: FileInput applies accept to dropped files

When `accept` is set, a drop that contains a file matching none of its extensions or MIME types SHALL select nothing new and SHALL not call `onChange`. It SHALL call `onReject` with the rejected files and show `rejectText` (default "This file type isn't accepted.") as an error under the control until the next selection, unless the caller passes its own `error`.

#### Scenario: Wrong type dropped

- **WHEN** `accept` is `.csv,text/csv` and the user drops `photo.png`
- **THEN** `onChange` is not called, `onReject` receives `photo.png` and the error message is shown

#### Scenario: Matching type dropped

- **WHEN** `accept` is `.csv,text/csv` and the user drops `ledger.CSV`
- **THEN** the file is selected and no error is shown

### Requirement: FileInput is labelled and keyboard operable

The file input SHALL stay a native file input that takes its accessible name from `label` or `aria-label` and its description from `hint` and `error`, as other form controls do. It SHALL be reachable with Tab, SHALL show a visible focus ring around the whole area while focused, and Enter or Space SHALL open the file picker. The decorative icon and prompt SHALL be hidden from assistive technology, and a change in the selection SHALL be announced.

#### Scenario: Screen reader name

- **WHEN** `FileInput` is rendered with `label="Statement"` and `hint="CSV up to 5 MB."`
- **THEN** the file input is announced as "Statement" with the description "CSV up to 5 MB."

#### Scenario: Keyboard

- **WHEN** the user tabs to the control and presses Enter
- **THEN** the focus ring surrounds the area and the file picker opens

### Requirement: FileInput text can be replaced

`FileInput` SHALL take `dropText`, `browseText`, `removeLabel` and `rejectText` to replace its built-in English text, so apps can show it in their own language. Defaults SHALL be singular, or plural when `multiple` is set.

#### Scenario: Translated prompt

- **WHEN** `FileInput` gets `dropText="Przeciągnij plik tutaj"` and `browseText="Wybierz plik"`
- **THEN** the area shows those texts instead of the English defaults

### Requirement: FileInput size sets the zone layout

`controlSize` `xs` and `sm` SHALL render the zone as one compact row (icon, prompt and action side by side), and `md` (default) and `lg` SHALL render a taller zone with the icon, prompt and action stacked and centred. The zone SHALL fill its container when `fullWidth` is true (default).

#### Scenario: Compact zone

- **WHEN** `FileInput` is rendered with `controlSize="sm"`
- **THEN** the icon, prompt and action sit on one row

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
