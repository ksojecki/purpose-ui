# Tasks

## 1. Component

- [x] 1.1 Add `src/navigation/Breadcrumbs.tsx` and export it from `src/navigation/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/navigation/Breadcrumbs.spec.tsx` covering the scenarios in `specs/ui-navigation/spec.md` and a last item with `to`. Verify with `pnpm test src/navigation/Breadcrumbs.spec.tsx`.

## 2. Docs

- [x] 2.1 Add `docs/src/content/components/breadcrumbs.mdx` with examples, and add the export to `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page light and dark and at 375px.

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`.
