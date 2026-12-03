# Tasks

## 1. Wrappers use the purpose mapping

- [ ] 1.1 Move the ghost-tone variant rule into `resolveButtonStyle` in `src/actions/Button.tsx` and verify the existing `Button` and `IconButton` specs pass
- [ ] 1.2 Make `NewButton`, `EditButton` and `DeleteButton` pass `purpose` (`create`, `edit`, `delete`) and forward only caller-set `tone`/`variant`; update `src/actions/IconActionButtons.spec.tsx` for the spec scenarios and verify `pnpm test` passes
- [ ] 1.3 Add `src/actions/purposeMapping.spec.tsx` that renders every `ActionPurpose` through `Button`, `IconButton` and `Link asButton` and compares classes; verify it passes
- [ ] 1.4 Check with keyboard and a screen reader that the wrappers keep their accessible names and focus ring; update the `NewButton` docs example in `docs/` and verify `pnpm build` then `pnpm docs:test` pass

## 2. Publish the role rules

- [ ] 2.1 Add the colour role table and the one-solid-primary rule to the Theming guide in `docs/`, check the examples in light and dark, and verify `pnpm docs:test` passes
- [ ] 2.2 Replace the `Purpose values` section of `skills/purpose-ui/SKILL.md` with the short role table and a link to the guide; verify `docs/src/app/skills.spec.ts` passes
- [ ] 2.3 Add a minor changeset with `pnpm changeset` naming the `NewButton` colour change

## 3. Checks

- [ ] 3.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass

## Workflow follow-up

- In web-projects, change the recipe Edit link to `purpose="edit"` and retry buttons to `purpose="neutral"` after the release.
- Archive the change in the same pull request as the code.
