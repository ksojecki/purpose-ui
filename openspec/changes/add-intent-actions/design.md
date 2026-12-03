# Design

## Context

`purpose-model-v2` gives `back`, `dismiss`, `retry`, `utility` and `toggle` purposes, `emphasis`, `pressed` and default icons. `CopyButton` already handles the clipboard and its status announcement. `Dropdown` and `Menu` exist in `navigation`. `ModalWindow` builds its close button inline with an `IconButton`.

## Goals / Non-Goals

**Goals:**

- One component per behavioural intent, each a thin layer over `Button`, `IconButton`, `Link` or `Dropdown`.

**Non-Goals:**

- Printing one region of the page. Whole-page print with print styles (`add-intent-inputs-and-chrome`) covers the known use, the recipe page.
- Server-side export formats. `ExportMenu` saves blobs the app builds.

## Decisions

- **Each component accepts the shared action props** (`size`, `emphasis`, `disabled`, `className`) and the label; `purpose` is fixed. A free `purpose` would let `PrintButton purpose="delete"` exist.
- **Labels default to English** ("Print", "Close", "Back", "Retry", "Refresh", "Export") and are props, as `CopyButton` does. Apps pass translations.
- **Text or icon-only:** `PrintButton`, `DownloadButton`, `ShareButton`, `RefreshButton`, `RetryButton` and `BackButton` take `iconOnly`; icon-only renders an `IconButton` with the label as name and tooltip. `CloseButton` and `ToggleButton` are icon-only.
- **Saving a blob** goes through an object URL on a temporary anchor, revoked after the click, in a `saveBlob` function in `src/internal/saveBlob.ts`. `DownloadButton` and `ExportMenu` share it. The File System Access API was considered; it has no Firefox or Safari support.
- **Share fallback** calls the same clipboard function as `CopyButton` (moved to `src/internal/clipboard.ts`), so both announce the same way.
- **History check in `BackButton`:** `window.history.length > 1` is unreliable across browsers; use `window.navigation?.canGoBack` where present and `history.state?.idx > 0` (set by react-router) otherwise. No router import in `actions`.
- **Tokens:** all colours come from the purposes (neutral and default roles), so they follow every palette in light and dark without new tokens.

## Risks / Trade-offs

- [`window.print()` blocks in some browsers while the dialog is open] → `PrintButton` does nothing after the call, so blocking is harmless.
- [Popup blockers stop a download after a slow `getFile`] → An object URL anchor click is not a popup; browsers allow it after the await in current versions. Covered by a manual check in Safari.
- [Deprecated wrappers linger] → A later minor release removes them with `tone` and `variant`.
