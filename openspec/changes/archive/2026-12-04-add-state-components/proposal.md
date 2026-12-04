# Proposal

## Why

Screens share a few states that the library does not cover: a region that failed to load and can retry, a region that is loading, a question before a risky step, a warning before leaving unsaved work, and money shown with its sign. web-projects builds each by hand: `ErrorState` lives in `libs/web-platform`, Budget's import wires `beforeunload` itself, and Budget paints amounts with raw `text-success` and `text-error` classes (most of the 33 raw role classes in the workspace). `ConfirmDeletePanel` covers only deletion.

## What Changes

- Add `ErrorState` and `LoadingState` to `feedback`.
- Add `ConfirmDialog` and `UnsavedChangesGuard` to `overlays`.
- Add `Amount` and `Delta` to `data`, and let `Metric` take a `Delta`.
- Status text colours in these components and in `Metric` use the role ink tokens, so they meet the contrast target on pale palettes.
- Public API grows. `Metric` `tone` text switches from the fill colour to the ink token, a visible colour change. Release: **minor**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-feedback`: `ErrorState` and `LoadingState`.
- `ui-overlays`: `ConfirmDialog` and `UnsavedChangesGuard`.
- `ui-data`: `Amount`, `Delta`, and `Metric` with a delta and ink text.

## Impact

- New files in `src/feedback/`, `src/overlays/` and `src/data/`, exported from their group `index.ts`; `src/data/Metric.tsx` changes.
- `ConfirmDeletePanel` stays; its docs point to `ConfirmDialog` for anything other than an inline delete.
- web-platform's `ErrorState` can be deleted after the release (in `intent-catalogue`'s migration).
- Depends on `add-intent-actions` (`RetryButton`) and `purpose-model-v2` (`proceed`).
