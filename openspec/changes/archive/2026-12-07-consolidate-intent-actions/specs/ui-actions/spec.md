## ADDED Requirements

### Requirement: Button shows an optional icon

`Button` SHALL accept an `icon`. An element SHALL render before the label. `true` SHALL render the default icon of the button's `purpose`, the same icon `IconButton` uses, mirrored in right-to-left text where that icon is. The icon SHALL be hidden from assistive technology, and a loading button SHALL show the spinner in its place.

#### Scenario: Default icon from purpose

- **WHEN** an app renders `<Button purpose="retry" icon>Try again</Button>`
- **THEN** the button shows the refresh icon before "Try again" and its accessible name is "Try again"

#### Scenario: Loading

- **WHEN** the same button has `isLoading`
- **THEN** the spinner replaces the icon and the button is disabled

### Requirement: Intent behaviour is available as hooks

The package SHALL export `useGoBack`, `usePrint`, `useShare`, `useCopy` and `useDownload` from `@ksojecki/purpose-ui/actions`. `useGoBack` SHALL return the function that goes back. `usePrint` SHALL return `run` and `isPending`. `useShare`, `useCopy` and `useDownload` SHALL return `run`, `isPending`, the last result, and a live region element that announces the result politely when rendered.

#### Scenario: Share from a menu item

- **WHEN** an app calls `run` from `useShare` in a `MenuItem` click and the browser has no share sheet
- **THEN** the link is copied, the live region announces the copied label and the result is `copied`

#### Scenario: Cancelled share

- **WHEN** the reader closes the share sheet without sharing
- **THEN** nothing is announced and the result callback is not called

### Requirement: Hooks keep the buttons' behaviour

Each hook SHALL behave as the matching button does in 0.19: `useGoBack` falls back to `onNoHistory`, `usePrint` waits for `onBeforePrint`, `useShare` copies when there is no share sheet, `useDownload` handles a link or a generated blob.

#### Scenario: Print waits for data

- **WHEN** `run` from `usePrint` is called with an `onBeforePrint` that returns a promise
- **THEN** `isPending` is true until it resolves and the page prints after the state it set is rendered

### Requirement: Six intent buttons are deprecated

`BackButton`, `CloseButton`, `PrintButton`, `RefreshButton`, `RetryButton` and `ShareButton` SHALL be marked deprecated in their declarations, naming the replacement, and SHALL render and behave as before.

#### Scenario: Deprecation is visible to consumers

- **WHEN** a consumer imports `RetryButton`
- **THEN** their editor marks it deprecated and names `Button` with `purpose="retry"` and `icon`

## MODIFIED Requirements

### Requirement: CopyButton copies a value

`CopyButton` SHALL write `value` to the clipboard with `navigator.clipboard.writeText` through `useCopy` and call `onCopyResult` with `copied` or `failed`. It SHALL take the props the other intent actions take (`iconOnly`, `size`, `emphasis`, `label`) and keep `purpose`. It SHALL stay icon-only and ghost by default, and show the label beside the icon when `iconOnly` is `false`.

#### Scenario: Successful copy

- **WHEN** the user activates a `CopyButton` with `value` "https://example.com/share/42"
- **THEN** the clipboard receives "https://example.com/share/42" and `onCopyResult` is called with "copied"

#### Scenario: Clipboard unavailable or rejected

- **WHEN** `navigator.clipboard` is missing or `writeText` rejects
- **THEN** `onCopyResult` is called with "failed" and nothing throws

#### Scenario: Copy a link

- **WHEN** the reader activates `<CopyButton iconOnly label="Copy link" value={url} />`
- **THEN** `url` is on the clipboard and the icon changes to a check for two seconds

#### Scenario: Visible label

- **WHEN** an app renders `<CopyButton iconOnly={false} label="Copy code" value={code} />`
- **THEN** the button shows the copy icon and "Copy code"
