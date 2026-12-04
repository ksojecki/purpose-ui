# Spec Delta

## ADDED Requirements

### Requirement: ErrorState explains a failed load

`ErrorState` SHALL render an error `Alert` with `message` (default "Something went wrong.") and, when `onRetry` is given, a `RetryButton` that calls it. While `retrying` is true the retry button SHALL show loading.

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
