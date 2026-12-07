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

**Hooks that announce return a live region element.** `useShare`, `useCopy` and `useDownload` announce a result; `useGoBack` and `usePrint` have nothing to announce, so `useGoBack` returns the go-back function and `usePrint` returns `run` and `isPending`. Each hook owns its announcement, so callers cannot forget it. The element is a visually hidden `role="status"` span; the caller renders it once next to the trigger. Alternative: return only the message string. Rejected: every caller would rebuild the same region. Alternative: announce through `ToastProvider`. Rejected: it would make the hooks depend on a provider, and the result callbacks already let apps add a toast.

**Hooks live in `actions/`, next to the components that use them** (`useShare.ts`, `useCopy.ts` …). `internal/saveBlob`, `internal/clipboard` and `internal/useLiveStatus` stay internal and move under the hooks without change.

**`CopyButton` moves to `IntentButton` and keeps its look.** It stays icon-only and ghost by default (`purpose` falls back to `dismiss`, as `IconButton` does), so existing callers see no change. `purpose` stays a supported prop; `iconOnly={false}` shows the label.

**`IntentButton` stays internal** and becomes `Button` with `icon`; the three remaining composites and the deprecated wrappers render through it until removal.

**Deprecated pages stay.** The docs have no redirects, so the six pages keep their paths and open with a deprecation line that links to a new "Action hooks" page. That page documents the hooks, `Button` `icon` and a before/after table for each deprecated component. A component page may now list no components, so the hooks page has no props table.

**The live region alternates from the second message.** `useLiveStatus` now leaves the first message as written and adds the no-break space from the second repeat, as `CopyButton` did; `CopyButton` also empties the region when its result clears.

**`ButtonProps` is a type alias**, an intersection with a union of `{ icon?: ReactElement; purpose?: ActionPurpose }` and `{ icon: true; purpose: DefaultIconPurpose }`. It lists `ButtonHTMLAttributes` directly so the docs props table still names `<button>`.

## Risks / Trade-offs

- A live region per hook call can duplicate announcements if an app renders two triggers with two hooks for one action. Mitigation: docs show one hook per action, shared by its triggers.
- `icon={true}` reads oddly in JSX. It is written `icon` alone, like other boolean props.
- Apps built on 0.19 keep compiling but see deprecation marks; the removal release needs a migration note in the changeset.
