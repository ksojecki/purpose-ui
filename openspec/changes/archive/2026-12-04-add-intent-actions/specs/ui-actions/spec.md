# Spec Delta

## ADDED Requirements

### Requirement: PrintButton prints the page

`PrintButton` SHALL render a `type="button"` action with the `utility` purpose, a printer icon and a `label` that defaults to "Print". Activating it SHALL call `window.print()` after `onBeforePrint`, when given, has resolved.

#### Scenario: Print

- **WHEN** the user activates `<PrintButton />`
- **THEN** `window.print` is called once

#### Scenario: Prepare before printing

- **WHEN** `onBeforePrint` returns a promise that resolves after the data loads
- **THEN** `window.print` is called after it resolves, and the button shows loading until then

### Requirement: DownloadButton saves a file

`DownloadButton` SHALL accept either `href` with an optional `filename`, rendered as a link with the `download` attribute, or `getFile` returning a promise of a `Blob` with a required `filename`. With `getFile`, it SHALL show loading while the promise is pending, save the blob under `filename`, and call `onDownloadResult` with `saved` or `failed`.

#### Scenario: Static file

- **WHEN** `<DownloadButton href="/report.csv" filename="report.csv" label="Download CSV" />` renders
- **THEN** a link named "Download CSV" has `download="report.csv"`

#### Scenario: Generated file fails

- **WHEN** `getFile` rejects
- **THEN** no file is saved, the loading state ends and `onDownloadResult` is called with "failed"

### Requirement: ExportMenu offers file formats

`ExportMenu` SHALL render a `utility` menu button named by `label` (default "Export") that opens a menu with one item per entry in `formats`, each with its own `label` and `getFile` and `filename`. Choosing an item SHALL behave as `DownloadButton` with those props. The menu SHALL follow the menu button keyboard pattern.

#### Scenario: Choose CSV

- **WHEN** the user opens the menu and chooses "CSV"
- **THEN** the CSV entry's `getFile` is called and the file is saved under its `filename`

### Requirement: ShareButton shares or copies a link

`ShareButton` SHALL call `navigator.share` with `url`, `title` and `text` when the browser supports it. Otherwise it SHALL copy `url` to the clipboard and announce `copiedLabel` in a polite status region. A share the user cancels SHALL NOT count as a failure.

#### Scenario: No Web Share API

- **WHEN** `navigator.share` is missing and the user activates the button
- **THEN** the clipboard receives `url` and the status region reads the copied label

#### Scenario: User cancels the share sheet

- **WHEN** `navigator.share` rejects with an `AbortError`
- **THEN** `onShareResult` is not called with "failed"

### Requirement: RefreshButton and RetryButton reload data

`RefreshButton` SHALL be a `utility` action with a refresh icon and `RetryButton` a `retry` action with the same icon. Both SHALL show the loading state while `isLoading` is true and be disabled then, and SHALL keep their accessible name.

#### Scenario: Retry while loading

- **WHEN** `<RetryButton isLoading onClick={retry} />` renders
- **THEN** the button is disabled, shows a spinner and is still named "Retry"

### Requirement: BackButton returns to the previous page

`BackButton` SHALL be a `back` action with a back arrow. Activating it SHALL call `onBack` when given; otherwise it SHALL go back in browser history when there is an entry to return to, and call `onNoHistory` when there is none.

#### Scenario: Opened in a new tab

- **WHEN** the page has no previous history entry and the user activates `BackButton`
- **THEN** `onNoHistory` is called and history does not change

### Requirement: CloseButton dismisses a panel

`CloseButton` SHALL be an icon-only `dismiss` action with a cross icon, named by `label` (default "Close").

#### Scenario: Default name

- **WHEN** `<CloseButton onClick={close} />` renders
- **THEN** a button named "Close" is in the document

### Requirement: ToggleButton switches between two states

`ToggleButton` SHALL be a `toggle` action with `aria-pressed` equal to `pressed`. Activating it SHALL call `onPressedChange(!pressed)`. It SHALL accept `icon` and an optional `pressedIcon` shown while pressed, and SHALL keep one accessible name in both states.

#### Scenario: Hide a transaction

- **WHEN** a `ToggleButton` with `label="Ignore transaction"` and `pressed={false}` is activated
- **THEN** `onPressedChange` is called with `true` and the name stays "Ignore transaction"

### Requirement: Icon action wrappers are deprecated

`NewButton`, `EditButton` and `DeleteButton` SHALL keep working and SHALL be marked deprecated in the type declarations, naming `IconButton` with `purpose` `create`, `edit` or `delete` as the replacement.

#### Scenario: Editor hint

- **WHEN** a consumer imports `NewButton`
- **THEN** the editor shows it as deprecated and the build succeeds
