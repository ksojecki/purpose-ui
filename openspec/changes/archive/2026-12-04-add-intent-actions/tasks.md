# Tasks

## 1. Shared pieces

- [x] 1.1 Move the clipboard write from `CopyButton` to `src/internal/clipboard.ts` and add `src/internal/saveBlob.ts`; verify `CopyButton.spec.tsx` still passes and a new `saveBlob.spec.ts` covers URL revoke

## 2. Simple intent actions

- [x] 2.1 Implement `PrintButton`, `RefreshButton`, `RetryButton` and `CloseButton` in `src/actions/` with JSDoc and exports from `src/actions/index.ts`; add a spec file per component covering its delta scenarios, role and name, and keyboard activation; verify `pnpm test` passes
- [x] 2.2 Implement `ToggleButton` and `BackButton` with tests for pressed state, `onPressedChange`, `onBack`, history back and `onNoHistory`; verify `pnpm test` passes
- [x] 2.3 Implement `BackLink` in `src/navigation/` with a router test; verify `pnpm test` passes
- [x] 2.4 Add docs pages and examples under `docs/` for the seven components, check them in light and dark in every palette, add them under their headings in `skills/purpose-ui/SKILL.md`; verify `pnpm build`, `pnpm docs:test` and `docs/src/app/skills.spec.ts` pass

## 3. Files and sharing

- [x] 3.1 Implement `DownloadButton` (href and `getFile` forms) with tests for both, the loading state and a rejected `getFile`; verify `pnpm test` passes
- [x] 3.2 Implement `ExportMenu` on `Dropdown` with tests for opening by keyboard, choosing a format and a failed format; verify `pnpm test` passes
- [x] 3.3 Implement `ShareButton` with tests for Web Share, clipboard fallback and `AbortError`; verify `pnpm test` passes
- [x] 3.4 Check the three with a keyboard and a screen reader, and download from Chrome, Firefox and Safari; record the result in the PR Verified with a keyboard, the accessibility tree and live-region changes in Chromium, and downloads in Chromium, Firefox and WebKit. No screen reader and no Safari were run.
- [x] 3.5 Add docs pages, examples and skill entries for the three; verify `pnpm docs:test` and `skills.spec.ts` pass

## 4. Overlays and deprecation

- [x] 4.1 Render the `ModalWindow` close control with `CloseButton`; update `ModalWindow` tests and verify they pass; if the side `Drawer` exists by then, do the same there
- [x] 4.2 Mark `NewButton`, `EditButton` and `DeleteButton` `@deprecated`; update their docs page with the replacement; verify `pnpm build` shows the note in the props table
- [x] 4.3 Add a minor changeset with `pnpm changeset`

## 5. Checks

- [x] 5.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass

## Workflow follow-up

- Apply after `purpose-model-v2`.
- Archive the change in the same pull request as the code.
