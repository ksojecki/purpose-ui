## ADDED Requirements

### Requirement: Alert loudness is set by emphasis

`Alert` SHALL accept `emphasis`: `high` renders the solid variant (the role's fill with its content colour) and `normal` renders the soft variant (the role's soft tint, base content text and a decorative border in the role colour). `variant` SHALL keep working and is deprecated; when both are given, `emphasis` wins.

#### Scenario: High emphasis

- **WHEN** an app renders `<Alert emphasis="high" purpose="warning">`
- **THEN** its background is `--color-warning` and its text is `--color-warning-content`, with no soft tint or role border

#### Scenario: Deprecated variant

- **WHEN** an app renders `<Alert purpose="error" variant="solid">`
- **THEN** it renders the same as `emphasis="high"`

### Requirement: Inline Alert defaults to normal emphasis

`Alert` SHALL render the soft variant when neither `emphasis` nor `variant` is given, and its text SHALL reach 4.5:1 on the soft tint in every built-in palette, light and dark.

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

Role colouring in an alert SHALL apply only to the alert's own icon. Buttons and icons inside the content SHALL keep their purpose's colours.

#### Scenario: Retry inside ErrorState

- **WHEN** `ErrorState` renders with `onRetry`
- **THEN** the retry button's icon colour equals that of a `RetryButton` outside the alert

#### Scenario: Toast dismiss

- **WHEN** a dismissible error toast renders
- **THEN** the dismiss button's icon uses the toast's content colour, not the error ink
