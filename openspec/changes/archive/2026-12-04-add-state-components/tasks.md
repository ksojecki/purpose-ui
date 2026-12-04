# Tasks

## 1. Feedback states

- [x] 1.1 Implement `ErrorState` and `LoadingState` in `src/feedback/` with JSDoc and exports; add spec files for the delta scenarios, the status announcement and keyboard use of Retry; verify `pnpm test` passes
- [x] 1.2 Check both with a screen reader; add docs pages and examples, checked in light and dark in every palette; add skill entries; verify `pnpm docs:test` and `skills.spec.ts` pass Verified through the accessibility tree and live-region roles in Chromium. No screen reader was run.

## 2. Dialogs

- [x] 2.1 Implement `ConfirmDialog` in `src/overlays/ConfirmDialog/` on `NativeDialog`; test purposes, initial focus, Escape, backdrop and the async confirm; verify `pnpm test` passes
- [x] 2.2 Implement `UnsavedChangesGuard` in `src/overlays/UnsavedChangesGuard/` with the local blocker type; test `beforeunload` registration and removal and the proceed and reset paths; verify `pnpm test` passes
- [x] 2.3 Check focus trap and return with a keyboard and a screen reader; add docs pages with a react-router `useBlocker` example; point the `ConfirmDeletePanel` page to `ConfirmDialog`; add skill entries; verify `pnpm docs:test` and `skills.spec.ts` pass Verified with a keyboard in Chromium (initial focus, Tab cycle, Escape, focus return, inert page) and the accessibility tree. No screen reader was run.

## 3. Data values

- [x] 3.1 Implement `Amount` in `src/data/Amount.tsx`; test formatting, `lang` lookup, signed colours and zero; verify `pnpm test` passes
- [x] 3.2 Implement `Delta` in `src/data/Delta.tsx`; test percentage, absolute, zero previous, `higherIsBetter` and the accessible direction text; verify `pnpm test` passes
- [x] 3.3 Add `delta` to `Metric` and switch its `tone` to ink tokens; update `Metric.spec.tsx` and verify it passes
- [x] 3.4 Run the `theme-palette-review` skill for the ink pairs; add docs pages for `Amount` and `Delta`, update the `Metric` page, add skill entries; verify `pnpm docs:test` and `skills.spec.ts` pass
- [x] 3.5 Add a minor changeset with `pnpm changeset` naming the `Metric` colour change

## 4. Checks

- [x] 4.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass

## Workflow follow-up

- Apply after `add-intent-actions`.
- Archive the change in the same pull request as the code.
