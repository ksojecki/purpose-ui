## ADDED Requirements

### Requirement: CopyButton copies a value

`CopyButton` SHALL render an icon-only button named by `label` that, when activated, writes `value` to the clipboard with `navigator.clipboard.writeText` and calls `onCopyResult` with `copied` or `failed`.

#### Scenario: Successful copy

- **WHEN** the user activates a `CopyButton` with `value` "https://example.com/share/42"
- **THEN** the clipboard receives "https://example.com/share/42" and `onCopyResult` is called with "copied"

#### Scenario: Clipboard unavailable or rejected

- **WHEN** `navigator.clipboard` is missing or `writeText` rejects
- **THEN** `onCopyResult` is called with "failed" and nothing throws

### Requirement: CopyButton confirms the result

After a copy, `CopyButton` SHALL announce `copiedLabel` or `failedLabel` in a polite `role="status"` region, SHALL show a check icon on success and a cross icon on failure, and SHALL return to its idle state after two seconds. Its accessible name SHALL stay `label`.

#### Scenario: Confirmation resets

- **WHEN** a copy succeeds
- **THEN** the status region reads "Copied", and two seconds later it is empty
