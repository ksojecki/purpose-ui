# Tasks

## 1. Building blocks

- [x] 1.1 Add `src/internal/fileAccept.ts` (match a `File` against an `accept` string: extensions case-insensitive, `type/*`, exact MIME) and verify `fileAccept.spec.ts` covers `.csv,text/csv` with `ledger.CSV`, `image/*`, an empty `accept` and a non-match
- [x] 1.2 Add `src/internal/fileSize.ts` (locale-aware byte, KB and MB formatting) and verify `fileSize.spec.ts` covers 0 bytes, 12 KB and 2,097,152 bytes → `2 MB`

## 2. FileInput

- [x] 2.1 Rewrite `src/forms/FileInput.tsx` as the drop zone (input over the zone, prompt, action, `md`/`lg` stacked and `xs`/`sm` compact layouts, focus ring, error and disabled looks) with the new optional props `dropText`, `browseText`, `removeLabel`, `rejectText` and `onReject`, JSDoc with `@default` on each, and verify the existing file-input cases in `FormControls.spec.tsx` and `tests/prop-defaults.spec.ts` pass unchanged
- [x] 2.2 Add drag highlight, drop handling (`accept` check, drop on a child copies files into the input) and the selected-file list with remove, and verify `src/forms/FileInput.spec.tsx` covers pick → `onChange`, a drop on a child copying the files into the input through a `DataTransfer` shim → `onChange` (jsdom has no native drop on the input; that path is checked in 2.3), form `reset` clears the list and a cancelled `reset` keeps it, drag over/leave toggles the highlight, disabled ignores drags, remove → empty `files`, wrong type → `onReject` + message and no `onChange`, caller `error` wins over `rejectText`, translated texts and plural defaults with `multiple`
- [x] 2.3 Check in a browser (a scratch Vite page importing the built package) with keyboard only (Tab shows the ring around the zone, Enter and Space open the picker, Tab reaches remove) and with a screen reader name check ("Statement", hint as description, selection announced), dropping a real file from the desktop on the empty zone and on the selected-file row, clicking near every edge of the zone opens the picker, in every palette, light and dark, at 375px (drops were synthetic `DragEvent`s with a real `DataTransfer` in Chrome; a drag from the desktop and a screen reader run still need a human)
- [x] 2.4 Add a changeset (`minor`) describing the new look and props

## 3. Docs in web-projects

- [ ] 3.1 After the release with this change is installed in `apps/ui-docs/web`, update `src/content/components/file-input.mdx` with examples for the default zone, `multiple`, compact `sm` and an error, and verify `src/app/coverage.spec.ts` passes and the page renders in every palette, light and dark, at 375px

## 4. Checks

- [x] 4.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, and verify all pass

## Workflow follow-up

- Archive the change in the implementing PR; group 3 lands in web-projects after the release and is tracked there.
