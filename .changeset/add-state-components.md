---
'@ksojecki/purpose-ui': minor
---

Add `ErrorState` and `LoadingState` to `feedback`, `ConfirmDialog` and `UnsavedChangesGuard` to `overlays`, and `Amount` and `Delta` to `data`. `Metric` takes a `delta`.

`Metric` colours its `tone` value with the role ink (`--color-<role>-ink`) instead of the role fill, so the text meets the contrast target on pale palettes. The colour changes: ink is darker than the fill on light palettes and lighter on dark ones.
