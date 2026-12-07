## Context

Current state, from the source:

- `CloseButton`, `RefreshButton`, `RetryButton` are 26-line wrappers over `internal/IntentButton` with a fixed icon, label and purpose.
- `BackButton` (Navigation API, react-router index, `onNoHistory`), `PrintButton` (`onBeforePrint`, print from an effect), `ShareButton` (share sheet, clipboard fallback, abort handling) and `DownloadButton` (link or blob) hold real logic in the component body.
- `ShareButton`, `DownloadButton` and `ExportMenu` use `internal/useLiveStatus`; `DownloadButton` and `ExportMenu` both call `internal/saveBlob`.
- `CopyButton` is built on `IconButton`, takes `purpose` and `IconButtonSize`, and has no `iconOnly`.
- `IconButton` already picks a default icon from `internal/purposeIcons` for ten purposes.
- Internal users: `ModalWindow` and `Drawer` use `CloseButton`; `ErrorState` uses `RetryButton`. `web-projects` uses none of the nine.

## Goals / Non-Goals

**Goals:**

- Separate behaviour from look, so one behaviour can drive any element.
- Fewer components with the same reach, and one prop set for every intent action.
- No visible change for existing users of the deprecated components.

**Non-Goals:**

- Removing the deprecated components (next breaking release).
- New behaviour in any hook.
- `ExpandToggle`, `ToggleButton`, `FloatingActionButton`, `ButtonGroup`.

## Decisions

**`icon` on `Button`, with `true` for the purpose default.** It reuses `PURPOSE_ICONS`, so `Button` and `IconButton` show the same icon per purpose. The type allows `true` only for `DefaultIconPurpose`, as `IconButton` does today. Alternative: a separate `IntentButton` export. Rejected: it would be a tenth button with the same props as `Button`. Alternative: icons only as children. Rejected: callers would have to know the right icon and the RTL mirror rule.

**Hooks return a live region element.** Each hook owns its announcement, so callers cannot forget it. The element is a visually hidden `role="status"` span; the caller renders it once next to the trigger. Alternative: return only the message string. Rejected: every caller would rebuild the same region. Alternative: announce through `ToastProvider`. Rejected: it would make the hooks depend on a provider, and the result callbacks already let apps add a toast.

**Hooks live in `actions/`, next to the components that use them** (`useShare.ts`, `useCopy.ts` …). `internal/saveBlob`, `internal/clipboard` and `internal/useLiveStatus` stay internal and move under the hooks without change.

**`CopyButton` moves to `IntentButton`.** Its `purpose` prop goes away (it becomes `utility`, as Share and Download are). This is the one prop removal in the change; it is kept accepted at runtime and typed `@deprecated` for this release so it does not break callers.

**`IntentButton` stays internal** and becomes `Button` with `icon`; the three remaining composites and the deprecated wrappers render through it until removal.

**Deprecated pages** collapse into one docs page, "Intent actions", with a table: intent, replacement code, hook. Each old page id redirects to an anchor on it, so links from older releases still resolve. `coverage.spec.ts` keeps listing the deprecated components on that page.

## Risks / Trade-offs

- A live region per hook call can duplicate announcements if an app renders two triggers with two hooks for one action. Mitigation: docs show one hook per action, shared by its triggers.
- `icon={true}` reads oddly in JSX. It is written `icon` alone, like other boolean props.
- Apps built on 0.19 keep compiling but see deprecation marks; the removal release needs a migration note in the changeset.
