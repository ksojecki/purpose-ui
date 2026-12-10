## ADDED Requirements

### Requirement: CopyField shows a labelled value to copy

`CopyField` SHALL render a visible `label`, the full `value` in a monospace face and a copy button. The value SHALL wrap onto more lines when it does not fit, so no part of it is hidden, and SHALL be selectable as one unit with a single click. The value and the button SHALL sit inside a group named by the label, and an optional `hint` SHALL describe that group.

#### Scenario: Long token in a narrow dialog

- **WHEN** an app renders `<CopyField label="Access token" value={token} />` with a 60-character token in a 400px wide dialog
- **THEN** every character of the token is visible on two or more lines, and no horizontal scrollbar appears

#### Scenario: Screen reader reaches the button

- **WHEN** a screen reader user tabs to the copy button
- **THEN** the button is announced inside a group named "Access token", and the hint, when given, is its description

### Requirement: CopyField copies the value and announces the result

The copy button SHALL write `value` to the clipboard and announce the result in a polite live region, as `CopyButton` does. `copyLabel` SHALL set the button's text (default "Copy"), and `copiedLabel`, `failedLabel` and `onCopyResult` SHALL behave as on `CopyButton`. The value itself SHALL NOT be placed in a live region.

#### Scenario: Copy with the keyboard

- **WHEN** a keyboard user focuses the copy button and presses Enter
- **THEN** the clipboard holds the value and the copied message is announced

#### Scenario: Value is not read on mount

- **WHEN** a `CopyField` mounts
- **THEN** no live region contains the value
