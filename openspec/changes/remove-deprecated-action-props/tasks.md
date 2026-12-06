# Tasks

## 1. Remove the props

- [x] 1.1 Add `src/internal/buttonStyle.ts` and `StyledButton` with the tone and look maps, render `Button` through them, and move internal callers: exact matches to `purpose`/`emphasis`, outline and selected-state buttons to `StyledButton`; verify `pnpm test` passes and class names are unchanged
- [x] 1.2 Remove `tone` and `variant` from `Button`, `IconButton`, `ExpandToggle` and `Link`, and the accent tone; stop exporting `ButtonTone`, `ButtonVariant` and `LinkTone`; update their spec files with the `tone is rejected` type tests using `expectTypeOf`; verify `pnpm typecheck` and `pnpm test` pass
- [x] 1.3 Remove `variant` and `AlertVariant` from `Alert` and its exports, move callers in `src/` and `docs/` to `emphasis`, and replace the deprecated-variant test with a `variant is rejected` type test; verify `pnpm typecheck` and `pnpm test` pass
- [x] 1.4 Remove `triggerTone` from `Dropdown` and `Popover` and move internal and docs callers to `triggerPurpose`; add `triggerTone is rejected` type tests; verify `pnpm typecheck` and `pnpm test` pass
- [x] 1.5 Delete `NewButton`, `EditButton` and `DeleteButton` and their spec file; verify `pnpm typecheck` passes

## 2. Docs

- [ ] 2.1 Remove the deprecated props and wrappers from the docs pages, add a migration table to the Button page and the `variant` to `emphasis` mapping to the Alert page, and check examples in light and dark; verify `pnpm build` and `pnpm docs:test` pass
- [ ] 2.2 Remove the wrappers from `skills/purpose-ui/SKILL.md`; verify `skills.spec.ts` passes
- [ ] 2.3 Check with keyboard and a screen reader that buttons and links keep names, focus and pressed state
- [ ] 2.4 Add a minor changeset with `pnpm changeset` listing each removal and its replacement

## 3. Checks

- [ ] 3.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass, and install the archive in web-projects with `pnpm ui:link` to confirm it type-checks

## Workflow follow-up

- Before archiving, add the `REMOVED` entries described in design.md.
- Apply after web-projects has migrated.
- Archive the change in the same pull request as the code.
