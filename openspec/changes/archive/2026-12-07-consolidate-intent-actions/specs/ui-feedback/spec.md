## ADDED Requirements

### Requirement: ErrorState retry action uses Button

`ErrorState` with `onRetry` SHALL render its retry action as a `Button` with `purpose="retry"` and the default icon, with the same label, size, loading state and accessible name as before.

#### Scenario: Retry renders the same

- **WHEN** an app renders `ErrorState` with `onRetry`
- **THEN** the retry button looks and is named as before and calls `onRetry` when activated
