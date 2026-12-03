# Tasks

## 1. Remove the props

- [ ] 1.1 Search `src/` for `tone=` and `variant=` on action components and move each to `purpose`/`emphasis`; verify `pnpm test` passes
- [ ] 1.2 Remove `tone` and `variant` from `Button`, `IconButton`, `ExpandToggle` and `Link`, and the accent tone; move `ButtonTone` into `src/internal/purpose.ts`; update their spec files with the `tone is rejected` type tests using `expectTypeOf`; verify `pnpm typecheck` and `pnpm test` pass
- [ ] 1.3 Delete `NewButton`, `EditButton` and `DeleteButton` and their spec file; verify `pnpm typecheck` passes

## 2. Docs

- [ ] 2.1 Remove the deprecated props and wrappers from the docs pages, add a migration table to the Button page, and check examples in light and dark; verify `pnpm build` and `pnpm docs:test` pass
- [ ] 2.2 Remove the wrappers from `skills/purpose-ui/SKILL.md`; verify `skills.spec.ts` passes
- [ ] 2.3 Check with keyboard and a screen reader that buttons and links keep names, focus and pressed state
- [ ] 2.4 Add a minor changeset with `pnpm changeset` listing each removal and its replacement

## 3. Checks

- [ ] 3.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass, and install the archive in web-projects with `pnpm ui:link` to confirm it type-checks

## Workflow follow-up

- Before archiving, add the `REMOVED` entries described in design.md.
- Apply after web-projects has migrated.
- Archive the change in the same pull request as the code.
