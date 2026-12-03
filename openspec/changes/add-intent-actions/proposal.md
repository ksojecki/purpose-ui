# Proposal

## Why

Some intents bring behaviour, not only a colour: printing calls `window.print()`, a download needs a file name and a loading state, sharing needs the Web Share API with a fallback, going back needs history or a known route. Apps write this each time (web-projects has hand-rolled `navigate(-1)` back buttons, eye/eye-off toggles and retry buttons in three colours). With a component per intent, an agent asked to "add print" or "add a back button" picks a name instead of assembling one.

## What Changes

- Add to `actions`: `PrintButton`, `DownloadButton`, `ExportMenu`, `ShareButton`, `RefreshButton`, `RetryButton`, `BackButton`, `CloseButton` and `ToggleButton`.
- Add `BackLink` to `navigation` for a back step with a known route.
- `ModalWindow` and the side `Drawer` (from `add-daisyui-parity-components`) render their close control with `CloseButton`, so every close looks and reads the same.
- Mark `NewButton`, `EditButton` and `DeleteButton` deprecated in favour of `IconButton` with a purpose, which has default icons after `purpose-model-v2`.
- Rule used for the split: an intent that only changes meaning is a purpose value; an intent that brings behaviour is a component.
- Public API grows; three wrappers are deprecated, none removed. Release: **minor**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-actions`: the nine new action components and the deprecated wrappers.
- `ui-navigation`: `BackLink`.
- `ui-overlays`: dialog close controls use `CloseButton`.

## Impact

- New files in `src/actions/` and `src/navigation/`, exported from their group `index.ts`; small change to `src/overlays/ModalWindow/ModalWindow.tsx`.
- New docs pages and skill entries for each component.
- No new runtime dependencies. `ShareButton` reuses `CopyButton`'s clipboard path; `ExportMenu` reuses `Dropdown`.
- Depends on `purpose-model-v2` (`back`, `dismiss`, `retry`, `utility`, `toggle` purposes). `BackLink` needs `react-router`, like `Link`.
