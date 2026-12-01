# Tasks

## 1. Component

- [x] 1.1 Add `sortable`, `sort` and `onSortChange` to `src/data/DataTable.tsx`. Verify with `pnpm typecheck`.
- [x] 1.2 Cover the scenarios in `specs/ui-data/spec.md` in `src/data/DataTable.spec.tsx`. Verify with `pnpm test src/data/DataTable.spec.tsx`.

## 2. Docs

- [x] 2.1 Add a sorting example with `Pagination` to `docs/src/content/components/data-table.mdx` and update the `DataTable` entry in `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page in every palette (generic, budget, traffic, roadsign), light and dark, at 1280px and 375px.

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, then install the archive in a clean consumer and render a sortable `DataTable` from `@ksojecki/purpose-ui/data`.
