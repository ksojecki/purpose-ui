# Tasks

## 1. Component

- [x] 1.1 Add `src/forms/SwatchPicker.tsx` and export it from `src/forms/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/forms/SwatchPicker.spec.tsx` covering the scenarios in `specs/ui-forms/spec.md`. Verify with `pnpm test src/forms/SwatchPicker.spec.tsx`.

## 2. Docs

- [x] 2.1 Add `docs/src/content/components/swatch-picker.mdx` with examples, and add the export to `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page in every palette (generic, budget, traffic, roadsign), light and dark, at 1280px and 375px, including arrow-key selection.

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, then install the archive in a clean consumer and render `SwatchPicker`.
