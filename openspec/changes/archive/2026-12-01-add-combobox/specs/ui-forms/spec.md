## ADDED Requirements

### Requirement: Combobox suggests options while the user types

`Combobox` SHALL render a text input with `role="combobox"` and `aria-autocomplete="list"`. While the input has focus and `options` is not empty, it SHALL show a listbox of the options and set `aria-expanded="true"`; otherwise `aria-expanded` SHALL be `"false"`. Typing SHALL call `onInputChange` with the new text and open the list.

#### Scenario: Typing opens the suggestions

- **WHEN** the user types `Gd` and `options` holds `Gdańsk` and `Gdynia`
- **THEN** `onInputChange` receives `Gd` and a listbox shows both options

#### Scenario: No options keeps the list closed

- **WHEN** the input has focus and `options` is empty
- **THEN** no listbox is shown and `aria-expanded` is `false`

### Requirement: Combobox is keyboard operable

ArrowDown and ArrowUp SHALL open the list and move the highlight through the options, wrapping at both ends; the input SHALL point at the highlighted option with `aria-activedescendant` and the option SHALL have `aria-selected="true"`. Enter SHALL pick the highlighted option. Escape SHALL close an open list, and clear the text through `onInputChange('')` when the list is already closed. Focus SHALL stay in the input throughout.

#### Scenario: Pick with the keyboard

- **WHEN** the list shows `Gdańsk` and `Gdynia` and the user presses ArrowDown twice and Enter
- **THEN** `onSelect` receives the `Gdynia` option and the list closes

#### Scenario: Escape closes, then clears

- **WHEN** the list is open and the user presses Escape twice
- **THEN** the first press closes the list and the second calls `onInputChange` with an empty string

### Requirement: Combobox submits free text

Enter with no highlighted option SHALL close the list and call `onSubmit` with the current text, so the caller can search for text that matches no suggestion.

#### Scenario: Enter without a highlight

- **WHEN** the user types `Długa 5` and presses Enter without highlighting an option
- **THEN** `onSubmit` receives `Długa 5`

### Requirement: Combobox picks options with the pointer

Clicking an option SHALL call `onSelect` with it and close the list without moving focus out of the input. Leaving the input SHALL close the list.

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
