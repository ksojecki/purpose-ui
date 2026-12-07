## Why

`actions` has nine intent buttons: Back, Close, Copy, Download, Print, Refresh, Retry, Share and ExportMenu. Three of them (Close, Refresh, Retry) are a `Button` with a fixed icon and label and no behaviour. The other six tie useful behaviour (history, printing, the share sheet, the clipboard, saving a file) to one button look, so the behaviour cannot drive a menu item, a dock entry or a keyboard shortcut. `DownloadButton` and `ExportMenu` already duplicate the file-saving flow, and `CopyButton` takes different props from the rest. No app in `web-projects` imports any of them, so the cost of changing them is low now and grows with each release.

## What Changes

- `Button` gains an optional `icon`. `icon` takes an element, or `true` to use the purpose's default icon (the same map `IconButton` uses). `utility`, `toggle` and `neutral` have no default icon, so `icon` with `true` is a type error for them.
- New hooks in `@ksojecki/purpose-ui/actions`: `useGoBack`, `usePrint`, `useShare`, `useCopy`, `useDownload`. Each returns a `run` function, `isPending`, the last result and a live region element to render once. They carry the behaviour of today's buttons unchanged.
- `CopyButton`, `DownloadButton` and `ExportMenu` stay and are rebuilt on the hooks. `CopyButton` takes the shared intent props (`iconOnly`, `size`, `emphasis`) like the other actions.
- `BackButton`, `CloseButton`, `PrintButton`, `RefreshButton`, `RetryButton` and `ShareButton` are marked `@deprecated`, with the replacement named in the JSDoc. They keep working and render the same.
- `ModalWindow`, `Drawer` and `ErrorState` stop importing the deprecated buttons.
- Docs: one page per hook, and the six deprecated pages become a single "Intent actions" page that shows each one as `Button` or `IconButton` plus a hook.
- Removing the deprecated components is a later change, at the next breaking release.

Public API: additive (new `icon` prop, five hooks) plus deprecations. No removal and no change in rendering. The package is at 0.19.0, so this is a minor bump (0.20.0). The later removal is breaking and needs its own bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-actions`: `Button` icon, the five hooks, `CopyButton` props, and deprecation of six components.
- `ui-feedback`: `ErrorState` renders its retry action without `RetryButton`.
- `ui-overlays`: `ModalWindow` and `Drawer` render their close action without `CloseButton`.

## Impact

- `src/actions/` (Button, CopyButton, DownloadButton, ExportMenu, six deprecated files, new hook files), `src/internal/IntentButton.tsx`, `src/internal/saveBlob.ts`, `src/internal/clipboard.ts`.
- `src/feedback/ErrorState.tsx`, `src/overlays/ModalWindow/`, `src/overlays/Drawer/`, `src/layout/PageActions/PageActions.tsx` (JSDoc example).
- `docs/src/content/components/`, `docs/src/examples/`, `skills/purpose-ui/SKILL.md`, a changeset.
- `add-docs-component-tiers` should apply after this change, so it assigns tiers to the reduced set.
