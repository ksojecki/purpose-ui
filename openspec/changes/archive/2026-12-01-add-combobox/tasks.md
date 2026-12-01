# Tasks

## 1. Combobox component

- [x] 1.1 Add `src/internal/useComboboxState.ts` and `src/internal/ComboboxList.tsx`, then `src/forms/Combobox.tsx`, and export it from `src/forms/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/forms/Combobox.spec.tsx` covering every scenario in `specs/ui-forms/spec.md`. Verify with `pnpm test src/forms/Combobox.spec.tsx`.
- [x] 1.3 Check keyboard use (arrows, Enter, Escape, Tab) and the accessibility tree (combobox name, expanded state, active descendant, groups, status).

## 2. Docs

- [x] 2.1 Add `docs/src/content/components/combobox.mdx` with examples in `docs/src/examples/combobox/` (filtered list, groups and status) and list `Combobox` in `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page in light and dark and at 375px.

## 3. Release

- [x] 3.1 Add a minor changeset describing the new `Combobox` export.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`.
