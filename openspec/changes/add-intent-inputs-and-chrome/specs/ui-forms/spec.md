# Spec Delta

## ADDED Requirements

### Requirement: SearchInput searches as the user types

`SearchInput` SHALL render an `<input type="search">` with a search icon, labelled like other inputs, inside an element with `role="search"`. It SHALL call `onSearch` with the text after `debounceMs` (default 300) of no typing, and at once on Enter.

#### Scenario: Debounced search

- **WHEN** the user types "rent" quickly
- **THEN** `onSearch` is called once, with "rent", 300 ms after the last key

#### Scenario: Enter

- **WHEN** the user presses Enter
- **THEN** `onSearch` is called at once with the current text

### Requirement: SearchInput clears its text

When the input holds text, `SearchInput` SHALL show a clear button named by `clearLabel` (default "Clear search"). Activating it or pressing Escape SHALL empty the input, call `onSearch` with an empty string and keep focus in the input.

#### Scenario: Escape clears

- **WHEN** the input holds "rent" and the user presses Escape
- **THEN** the input is empty and has focus

### Requirement: PasswordInput shows and hides the password

`PasswordInput` SHALL render a password input with a `ToggleButton` named by `showLabel` (default "Show password"). Pressing the toggle SHALL switch the input to `type="text"` and back, and SHALL keep the caret position and focus in the input.

#### Scenario: Show password

- **WHEN** the user activates the toggle
- **THEN** the input type is `text` and the toggle has `aria-pressed="true"`

#### Scenario: Autofill attributes

- **WHEN** `autoComplete="current-password"` is passed
- **THEN** the input keeps it in both states
