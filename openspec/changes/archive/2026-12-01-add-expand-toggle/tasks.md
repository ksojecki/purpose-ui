# Tasks

## 1. Component

- [x] 1.1 Add `src/actions/ExpandToggle.tsx` and export it from `src/actions/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/actions/ExpandToggle.spec.tsx` covering the scenarios in `specs/ui-actions/spec.md`. Verify with `pnpm test src/actions/ExpandToggle.spec.tsx`.

## 2. Docs

- [x] 2.1 Add `docs/src/content/components/expand-toggle.mdx` with examples, and add the export to `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page light and dark and at 375px.

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`.
