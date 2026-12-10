# Tasks

## 1. CopyField

- [x] 1.1 Add `src/data/CopyField.tsx` (label, value, hint, copyLabel, copiedLabel, failedLabel, onCopyResult, className) and export it from `src/data/index.ts`; `pnpm typecheck` passes.
- [x] 1.2 Add `src/data/CopyField.spec.tsx`: group named by the label, hint as description, the value is not in a live region, Enter on the button copies and announces; `pnpm test` passes.

## 2. Alert and Paragraph colour

- [x] 2.1 `Paragraph` default tone inherits colour and muted uses `text-current/70`; update `Paragraph` tests.
- [x] 2.2 Add the solid-alert ghost button rule to `theme.css`, with a CSS test that pins the selector and that soft alerts are not affected.
- [x] 2.3 Measure in the browser, ember and ocean, light and dark, Default and Tactile: a `Paragraph` and a `dismiss` button in a solid warning alert use `--color-warning-content`, and the page `Paragraph` colour is unchanged. Capture before and after screenshots.

## 3. Docs and skill

- [x] 3.1 Add `docs/src/content/components/copy-field.mdx` and examples, including the one-time token dialog recipe (`ModalWindow` + `CopyField` + soft warning `Alert`); `pnpm docs:test` passes.
- [x] 3.2 Note on the Alert page that alerts hold a message and at most one action, with values and button rows outside.
- [x] 3.3 Update `skills/purpose-ui/SKILL.md`: `CopyField` under data, intent rows "show a value to copy" and "show a secret once", and the `Alert` content rule.
- [x] 3.4 Add a minor changeset.

## 4. Checks

- [x] 4.1 Keyboard and screen reader check of `CopyField` in the docs page: Tab reaches the button, the group name and hint are read, and the copy result is announced.
- [x] 4.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins` and `pnpm docs:test`.

## Workflow follow-up

- Archive the change in the same PR.
- web-projects: replace `CreatedTokenBanner` (PR 515) and the recepturomat printer token box with `ModalWindow` + `CopyField` after the release.
