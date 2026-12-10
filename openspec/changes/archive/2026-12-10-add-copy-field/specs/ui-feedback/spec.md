## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Text in a solid alert uses the content colour

Text inside a solid alert, including a `Paragraph` with the default or muted tone, SHALL take the alert's content colour, so it reaches the same contrast as the alert's own text.

#### Scenario: Paragraph in a solid error alert

- **WHEN** an app renders `<Alert emphasis="high" purpose="error"><Paragraph>Upload failed.</Paragraph></Alert>`
- **THEN** the paragraph's text colour equals `--color-error-content`
