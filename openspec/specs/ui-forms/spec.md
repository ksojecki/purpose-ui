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

### Requirement: Combobox suggests options while the user types

`Combobox` SHALL render a text input with `role="combobox"` and `aria-autocomplete="list"`. While the input has focus and `options` is not empty, it SHALL show a listbox of the options and set `aria-expanded="true"`; otherwise `aria-expanded` SHALL be `"false"`. Typing SHALL call `onInputChange` with the new text and open the list.

#### Scenario: Typing opens the suggestions

- **WHEN** the user types `Gd` and `options` holds `Gdańsk` and `Gdynia`
- **THEN** `onInputChange` receives `Gd` and a listbox shows both options

#### Scenario: No options keeps the list closed

- **WHEN** the input has focus and `options` is empty
- **THEN** no listbox is shown and `aria-expanded` is `false`

### Requirement: Combobox is keyboard operable

ArrowDown and ArrowUp SHALL open the list and move the highlight through the options, wrapping at both ends; the input SHALL point at the highlighted option with `aria-activedescendant` and the option SHALL have `aria-selected="true"`. Enter SHALL pick the highlighted option. Escape SHALL close an open list, and clear the text through `onInputChange('')` when no list or status message is shown. Focus SHALL stay in the input throughout.

#### Scenario: Pick with the keyboard

- **WHEN** the list shows `Gdańsk` and `Gdynia` and the user presses ArrowDown twice and Enter
- **THEN** `onSelect` receives the `Gdynia` option and the list closes

#### Scenario: Escape closes, then clears

- **WHEN** the list is open and the user presses Escape twice
- **THEN** the first press closes the list and the second calls `onInputChange` with an empty string

### Requirement: Combobox leaves composing and prevented keys alone

Keys pressed while an input method composes text SHALL be left to the input method. The caller's `onKeyDown` SHALL run first, and keys it prevents SHALL be ignored by the combobox.

#### Scenario: Enter confirms a composed character

- **WHEN** the list has a highlighted option and the user presses Enter to confirm an input method composition
- **THEN** no option is picked, `onSubmit` is not called and the list stays open

### Requirement: Combobox submits free text

Enter with no highlighted option SHALL close the list and call `onSubmit` with the current text, so the caller can search for text that matches no suggestion. Without `onSubmit`, that Enter SHALL keep its native behavior and submit the enclosing form.

#### Scenario: Enter without a highlight

- **WHEN** the user types `Długa 5` and presses Enter without highlighting an option
- **THEN** `onSubmit` receives `Długa 5`

### Requirement: Combobox picks options with the pointer

Clicking an option SHALL call `onSelect` with it and close the list without moving focus out of the input; pressing an option and releasing outside it SHALL pick nothing. Moving the pointer over an option SHALL highlight it. Leaving the input SHALL close the list.

#### Scenario: Click an option

- **WHEN** the user clicks `Gdynia` in the list
- **THEN** `onSelect` receives the `Gdynia` option and the list closes

### Requirement: Combobox groups options and shows a status

Consecutive options with the same `group` SHALL render under a heading with that name, in a `role="group"` labelled by the heading. When `options` is empty, the input is focused and `loading` is set or `emptyText` is given with non-empty text, the popup SHALL show `loadingText` (default "Loading…") or `emptyText` in a `role="status"` region instead of a listbox.

#### Scenario: Grouped options

- **WHEN** two options have `group` `Saved` and one has `group` `Suggestions`
- **THEN** the listbox has two groups named `Saved` and `Suggestions`

#### Scenario: No matches

- **WHEN** the user types `xyz`, `options` is empty and `emptyText` is `No matching address`
- **THEN** a status region shows `No matching address`

### Requirement: Combobox is labelled like other inputs

With `label`, `Combobox` SHALL render inside `Field` so the label names the input; without it the caller SHALL be able to pass `aria-label`. `hint` and `error` SHALL render under the control and be referenced by `aria-describedby`, and `error` SHALL set `aria-invalid`. The listbox SHALL be named by `listLabel`, defaulting to the field label.

#### Scenario: Labelled combobox

- **WHEN** `Combobox` has `label="Address"` and `hint="Street and number"`
- **THEN** the combobox is named `Address` and described by `Street and number`

### Requirement: SwatchPicker chooses one colour

`SwatchPicker` SHALL render a group named by `label` with one radio input per option, named by the option's `label` and showing its `color` as a round swatch. The option whose `value` equals `value` SHALL be checked. Choosing an option SHALL call `onChange` with its value. Disabled options, or every option when `disabled` is set, SHALL not be selectable.

#### Scenario: Choose a swatch

- **WHEN** the user chooses the "Teal" swatch
- **THEN** `onChange` is called with its value

#### Scenario: Keyboard

- **WHEN** focus is on the checked swatch
- **THEN** the arrow keys move the choice between swatches, as in any native radio group

### Requirement: SwatchPicker describes and marks swatches

An option's `description` SHALL be its tooltip and its accessible description. A `marked` option SHALL show a small decorative dot. With `error`, the group SHALL be marked invalid and show the error.

#### Scenario: Used colour

- **WHEN** an option has `description` "Used by Groceries" and `marked`
- **THEN** its radio is described by "Used by Groceries" and the swatch shows a dot

### Requirement: NumberInput reports numbers

`NumberInput` SHALL render an `<input type="number">` showing `value`, or an empty field when `value` is `null`. On change it SHALL call `onValueChange` with the field's number, or `null` when the field is empty or not a number. It SHALL support `label`, `hint`, `error`, `controlSize` and `fullWidth` as `Input` does, and pass other native input props to the input.

#### Scenario: Typing a number

- **WHEN** the user types "2.5" into an empty field
- **THEN** `onValueChange` receives 2.5

#### Scenario: Clearing the field

- **WHEN** the user clears a field that showed 3
- **THEN** `onValueChange` receives `null`

### Requirement: NumberInput shows a unit

When `unit` is set, `NumberInput` SHALL show it after the number inside the field and SHALL add it to the input's accessible description.

#### Scenario: Grams

- **WHEN** `unit` is "g" and `label` is "Amount"
- **THEN** the input named "Amount" is described by "g" and "g" appears inside the field

### Requirement: ColorWheel edits hue and chroma with handles

`ColorWheel` SHALL draw a hue circle at a given OKLCH lightness, with hue as the angle and chroma as the distance from the centre. Each handle SHALL show its colour at its position. Moving a handle SHALL keep its lightness and call `onChange` with the handle's id and a lowercase `#rrggbb` value.

#### Scenario: Drag a handle

- **WHEN** the user drags the "Primary" handle a quarter turn clockwise
- **THEN** `onChange` receives `primary` and a hex colour whose OKLCH hue is about 90° higher, with the same lightness

#### Scenario: Controlled value

- **WHEN** the app passes a new `value` for a handle
- **THEN** the handle moves to that colour's hue and chroma without calling `onChange`

### Requirement: ColorWheel shows linked handles

A handle SHALL be one of three kinds: main, linked or free. Linked handles SHALL be joined to the main handle by a line, so a colour harmony reads as one shape. Free handles SHALL look different from linked ones by more than colour.

#### Scenario: Harmony shape

- **WHEN** a main handle and two linked handles are 120° apart
- **THEN** the wheel shows three handles joined to the main one, and a free handle is drawn with a dashed outline

### Requirement: ColorWheel keeps colours in sRGB

The wheel SHALL mark the area outside the sRGB gamut at the current lightness. A handle moved there SHALL report the nearest sRGB colour with the same lightness and hue.

#### Scenario: Out of gamut

- **WHEN** the user drags a handle to the rim at a lightness where that hue cannot reach that chroma
- **THEN** `onChange` receives the in-gamut colour with lower chroma, and the handle sits at that chroma

### Requirement: ColorWheel is labelled and keyboard operable

The wheel SHALL have a visible label. Each handle SHALL be reachable with Tab, SHALL be announced as a slider with the handle's label, and SHALL announce its hue in degrees and its chroma. Left and Right SHALL turn the hue by 1°, Up and Down SHALL change chroma by 0.01, and with Shift held each step SHALL be ten times larger.

#### Scenario: Keyboard edit

- **WHEN** the "Accent" handle has focus and the user presses Shift+Right
- **THEN** `onChange` receives `accent` with the hue 10° higher, and the screen reader announces the new hue

#### Scenario: Disabled

- **WHEN** `disabled` is set
- **THEN** no handle can be moved by pointer or keyboard and `onChange` is not called
