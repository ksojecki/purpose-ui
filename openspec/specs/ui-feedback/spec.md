# ui-feedback Specification

## Purpose

Defines the feedback components in the `@ksojecki/purpose-ui/feedback` export group and how they report status to sighted and assistive-technology users.

## Requirements

### Requirement: ToastProvider queues toasts

`ToastProvider` SHALL render its children and one `ToastRegion`. `useToast().show(message, options)` SHALL add a `Toast` with `options.purpose` (default `info`) to the region and return its id. When more than `max` toasts (default 3) are queued, the oldest SHALL be removed. `useToast()` outside a provider SHALL return functions that do nothing.

#### Scenario: Show a toast

- **WHEN** a component calls `show('Saved.', { purpose: 'success' })`
- **THEN** the region shows a success toast reading "Saved."

#### Scenario: Too many toasts

- **WHEN** four toasts are shown with the default `max`
- **THEN** the first one is removed and the newest three stay

### Requirement: Toasts hide and can be dismissed

A queued toast SHALL hide after its `duration`, or the provider's `duration` (default 5000 ms), and SHALL stay until dismissed when the duration is `null`. Each toast SHALL have a dismiss button named by `dismissLabel` (default "Dismiss"), and `dismiss(id)` SHALL remove the toast with that id.

#### Scenario: Auto-hide

- **WHEN** a toast is shown with the default duration and 5000 ms pass
- **THEN** the toast is removed

#### Scenario: Dismiss button

- **WHEN** the user activates the "Dismiss" button of a toast
- **THEN** that toast is removed and the others stay

### Requirement: StepList lists steps with a status

`StepList` SHALL render an ordered list with one item per entry in `items`, named by `label` when it is set. Each item SHALL show its `label`, a decorative status icon (a spinner when `active`) and `detail` when set. Each item SHALL include a visually hidden status word from `labels` (default "Waiting", "In progress", "Done" and "Failed").

#### Scenario: Named list

- **WHEN** `label` is "Import steps" and there are three items
- **THEN** a list named "Import steps" has three list items

#### Scenario: Status word

- **WHEN** an item has `status` "done" and `labels` sets `done` to "Gotowe"
- **THEN** the item's text includes "Gotowe" and its icon is hidden from screen readers

### Requirement: StepList marks the active and failed steps

An item with `status` "active" SHALL have `aria-current="step"`. An item with `status` "failed" SHALL render its `detail` in the error colour.

#### Scenario: Active step

- **WHEN** the second of three items is active
- **THEN** only the second item has `aria-current="step"`

#### Scenario: Failed step

- **WHEN** an item has `status` "failed" and `detail` "Server error"
- **THEN** "Server error" uses the error text colour

### Requirement: Status shows a state as a dot

`Status` SHALL render a small dot colored by `purpose` and sized by `size`. When `label` is set, it SHALL have `role="img"` and that accessible name; otherwise it SHALL be hidden from assistive technology.

#### Scenario: Named status

- **WHEN** `Status` has `purpose="success"` and `label="Online"`
- **THEN** an image named "Online" is in the document

#### Scenario: Decorative status

- **WHEN** `Status` has no `label`
- **THEN** it is not exposed to assistive technology

### Requirement: ErrorState explains a failed load

`ErrorState` SHALL render an error `Alert` with `message` (default "Something went wrong.") and, when `onRetry` is given, a `Button` with `purpose="retry"` and `icon` that calls it. While `retrying` is true the retry button SHALL show loading.

#### Scenario: Retry

- **WHEN** `<ErrorState message="Could not load accounts." onRetry={reload} />` renders and the user activates Retry
- **THEN** `reload` is called once

#### Scenario: No retry

- **WHEN** `onRetry` is not given
- **THEN** no button renders

### Requirement: LoadingState marks a region as loading

`LoadingState` SHALL render a spinner, or a skeleton when `appearance="skeleton"`, with a visually hidden `label` (default "Loading") in a polite `role="status"` region, and SHALL set `aria-busy="true"` on the region it wraps when given `children`.

#### Scenario: Screen reader

- **WHEN** `<LoadingState label="Loading transactions" />` renders
- **THEN** a status region announces "Loading transactions"

### Requirement: Alert loudness is set by emphasis

`Alert` SHALL accept `emphasis`: `high` renders the solid variant (the role's fill with its content colour) and `normal` renders the soft variant (the role's soft tint, base content text and a decorative border in the role colour). `Alert` SHALL NOT accept `variant`.

#### Scenario: High emphasis

- **WHEN** an app renders `<Alert emphasis="high" purpose="warning">`
- **THEN** its background is `--color-warning` and its text is `--color-warning-content`, with no soft tint or role border

#### Scenario: Deprecated variant

- **WHEN** a consumer writes `<Alert purpose="error" variant="solid">`
- **THEN** TypeScript reports that `variant` does not exist on the props

### Requirement: Inline Alert defaults to normal emphasis

`Alert` SHALL render the soft variant when `emphasis` is not given, and its text SHALL reach 4.5:1 on the soft tint in every built-in palette, light and dark.

#### Scenario: No emphasis

- **WHEN** an app renders `<Alert purpose="error">Could not load the list.</Alert>`
- **THEN** the alert has the error soft tint as background and its text reaches 4.5:1 on it

### Requirement: Floating and blocking messages stay solid

`Toast` SHALL render its alert with high emphasis for every purpose. The `error` alert of `FormActions` and of `ConfirmDeletePanel` SHALL render with high emphasis. `ErrorState` and the `ConfirmDeletePanel` warning SHALL render with normal emphasis.

#### Scenario: Error toast

- **WHEN** `useToast().show('Could not save.', { purpose: 'error' })` runs
- **THEN** the toast's background is `--color-error` and its text is `--color-error-content`

#### Scenario: Blocked submit

- **WHEN** `FormActions` renders an `error`
- **THEN** the error alert's background is `--color-error`

#### Scenario: Error state

- **WHEN** `ErrorState` renders
- **THEN** its alert uses the error soft tint

### Requirement: Alert shows a purpose icon

`Alert` SHALL show an icon for its purpose (info, success, warning, error) before the content, hidden from assistive technology and drawn in the role ink on soft and the role content colour on solid, so purposes differ by shape as well as hue. `icon` SHALL replace it, and `icon={false}` SHALL remove it.

#### Scenario: Warning and error side by side

- **WHEN** a soft warning and a soft error render together
- **THEN** each shows a different icon, and each icon is `aria-hidden`

#### Scenario: No icon

- **WHEN** an app passes `icon={false}`
- **THEN** the alert renders no icon

### Requirement: Alert styling does not reach nested controls

Role colouring in an alert SHALL apply only to the alert's own icon. Buttons and icons inside the content SHALL keep their purpose's colours. A bare ghost button (no role class, such as the `dismiss` purpose) inside a solid alert SHALL take the alert's content colour, at rest and on hover, so it stays readable on the fill.

#### Scenario: Retry inside ErrorState

- **WHEN** `ErrorState` renders with `onRetry`
- **THEN** the retry button's icon colour equals that of a `Button` with `purpose="retry"` and `icon` outside the alert

#### Scenario: Toast dismiss

- **WHEN** a dismissible error toast renders
- **THEN** the dismiss button's icon uses the toast's content colour, not the error ink

#### Scenario: Dismiss button in a solid warning alert

- **WHEN** an app renders `<Alert emphasis="high" purpose="warning">` containing `<Button purpose="dismiss">Done</Button>`
- **THEN** the button text colour equals `--color-warning-content`, in light and dark

### Requirement: Leaving toasts play an exit

A toast that hides or is dismissed SHALL play its exit animation before the provider removes it. While it leaves it SHALL be inert, hidden from assistive technology and not counted toward `max`. With no running animation, such as under reduced motion, it SHALL be removed at once.

#### Scenario: Exit animation

- **WHEN** the user dismisses a toast while its exit animation runs
- **THEN** the toast stays, hidden from assistive technology and not focusable, until the animation ends, and then it is removed

#### Scenario: Reduced motion

- **WHEN** the user prefers reduced motion and dismisses a toast
- **THEN** the toast is removed in the same frame

### Requirement: Toast region stacks above page content

`ToastRegion` SHALL sit at `z-index` 1100, above positioned page content and below the ConsentBanner at 1200.

#### Scenario: Toast over a code block

- **WHEN** a toast shows over a positioned element in the page
- **THEN** the toast is drawn on top and receives the pointer

### Requirement: ErrorState retry action uses Button

`ErrorState` with `onRetry` SHALL render its retry action as a `Button` with `purpose="retry"` and the default icon, with the same label, size, loading state and accessible name as before.

#### Scenario: Retry renders the same

- **WHEN** an app renders `ErrorState` with `onRetry`
- **THEN** the retry button looks and is named as before and calls `onRetry` when activated

### Requirement: Text in a solid alert uses the content colour

Text inside a solid alert, including a `Paragraph` with the default or muted tone, SHALL take the alert's content colour, so it reaches the same contrast as the alert's own text.

#### Scenario: Paragraph in a solid error alert

- **WHEN** an app renders `<Alert emphasis="high" purpose="error"><Paragraph>Upload failed.</Paragraph></Alert>`
- **THEN** the paragraph's text colour equals `--color-error-content`
