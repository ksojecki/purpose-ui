## 1. Button and hooks

- [ ] 1.1 Add `icon` to `Button` (element or `true` for `DefaultIconPurpose`), hidden from assistive tech and replaced by the spinner while loading; tests for both forms, RTL mirroring and loading.
- [ ] 1.2 Add `useCopy`, `useShare`, `useDownload`, `usePrint`, `useGoBack` in `src/actions/`, moving the logic out of the components unchanged; each returns `run`, `isPending`, the last result and a live region element. Port the existing button specs to hook specs.
- [ ] 1.3 Export the hooks from `src/actions/index.ts`.

## 2. Rebuild and deprecate

- [ ] 2.1 Rebuild `CopyButton` on `useCopy` and `IntentButton` with the shared intent props; keep `purpose` typed `@deprecated`.
- [ ] 2.2 Rebuild `DownloadButton` and `ExportMenu` on `useDownload`.
- [ ] 2.3 Rebuild `BackButton`, `PrintButton`, `ShareButton` on their hooks and mark them, `CloseButton`, `RefreshButton` and `RetryButton` `@deprecated` with the replacement.
- [ ] 2.4 Replace `CloseButton` in `ModalWindow` and `Drawer` with `IconButton purpose="dismiss"`, and `RetryButton` in `ErrorState` with `Button purpose="retry" icon`; update the `PageActions` JSDoc example.
- [ ] 2.5 Check keyboard focus order and screen reader names of the changed overlays, `ErrorState` and every hook announcement.

## 3. Docs and skill

- [ ] 3.1 Add a docs page per hook with an example on `Button` and one on `MenuItem`.
- [ ] 3.2 Merge the six deprecated pages into an "Intent actions" page with a replacement table, redirect the old paths to its anchors, and keep `coverage.spec.ts` green.
- [ ] 3.3 Update `CopyButton`, `DownloadButton`, `ExportMenu`, `Button` pages and `skills/purpose-ui/SKILL.md` (intent table points to the hooks).
- [ ] 3.4 Add a changeset (minor) listing the deprecations and their replacements.

## 4. Verify

- [ ] 4.1 Screenshots of `CopyButton` with a visible label and of `ErrorState` and `ModalWindow` before and after, Default and Tactile, light and dark, under `docs/screenshots/intent-actions/`.
- [ ] 4.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins` and `pnpm docs:test`.
- [ ] 4.3 Archive the change in the same pull request.
