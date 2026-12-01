# Tasks

## 1. Component

- [x] 1.1 Add `src/navigation/Pagination.tsx` and export it from `src/navigation/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/navigation/Pagination.spec.tsx` covering every scenario in `specs/ui-navigation/spec.md`, custom labels and `pageText`. Verify with `pnpm test src/navigation/Pagination.spec.tsx`.
- [x] 1.3 Check keyboard use (Tab to each button, Enter and Space, disabled buttons skipped) and the accessibility tree.

## 2. Docs

- [x] 2.1 Add `docs/src/content/components/pagination.mdx` and examples in `docs/src/examples/pagination/`. Add `Pagination` to `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page light and dark and at 375px.

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`.
