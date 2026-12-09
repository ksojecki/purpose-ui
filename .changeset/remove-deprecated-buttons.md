---
'@ksojecki/purpose-ui': minor
---

Removes the six buttons deprecated in 0.20: `BackButton`, `CloseButton`, `PrintButton`, `RefreshButton`, `RetryButton` and `ShareButton`. Each one has a replacement:

- `BackButton`: `useGoBack` with a `Button` that has `icon` and `purpose="back"`. Use `BackLink` when the parent route is known.
- `CloseButton`: `IconButton` with `label="Close"` and `purpose="dismiss"`.
- `PrintButton`: `usePrint` with a `utility` `Button`.
- `RefreshButton`: a `Button` with `purpose="utility"` and a refresh icon.
- `RetryButton`: a `Button` with `icon` and `purpose="retry"`.
- `ShareButton`: `useShare` with a `utility` `Button`.
