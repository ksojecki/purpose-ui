# Tasks

## 1. Component

- [x] 1.1 Add `src/navigation/SideNav.tsx` and export it from `src/navigation/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/navigation/SideNav.spec.tsx` covering the scenarios in `specs/ui-navigation/spec.md`. Verify with `pnpm test src/navigation/SideNav.spec.tsx`.

## 2. Docs

- [x] 2.1 Use `SideNav` in `docs/src/app/layout/DocsNav.tsx` and drop the duplicated list after the content in `DocsShell.tsx`.
- [x] 2.2 Add `docs/src/content/components/side-nav.mdx` with an example, and add the exports to `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.3 Check the sidebar and drawer in every palette, light and dark, at 1280px and 375px, with the keyboard (Tab to the button, Enter opens, Escape closes and focus returns).

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`.
