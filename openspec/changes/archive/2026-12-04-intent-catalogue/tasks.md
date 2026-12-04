# Tasks

## 1. Intent tags and catalogue

- [x] 1.1 Add `@intent` tags to the JSDoc of every exported component; verify `pnpm build` still passes
- [x] 1.2 Add `scripts/buildCatalog.mjs` that reads the declarations and writes `dist/catalog.json`, failing on a missing `@intent`; run it from `pnpm build`; add a test for the script and verify it passes
- [x] 1.3 Export `./catalog.json` in `package.json`; verify with `pnpm pack` that the tarball contains it and a clean consumer can import it

## 2. CLI

- [x] 2.1 Add the `catalog` subcommand and `--intent` to `src/internal/agent-skills/cli.ts` and its usage text; add `cli.spec.ts` cases for all, a match and no match; verify `pnpm test` passes
- [x] 2.2 Run the subcommand from the packed tarball in `scripts/packedBinsSmoke.mjs`; verify `pnpm test:bins` passes

## 3. Skill and docs

- [x] 3.1 Write the `## I want to` table in `skills/purpose-ui/SKILL.md`; extend `docs/src/app/skills.spec.ts` to check it against `catalog.json`; verify `pnpm docs:test` passes
- [x] 3.2 Document the catalogue and the subcommand on the agent skills docs page; verify `pnpm docs:test` passes
- [x] 3.3 Add a minor changeset with `pnpm changeset`

## 4. Checks

- [x] 4.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass

## Workflow follow-up

- In web-projects: after this release, propose a change that adds `tone=`, `variant=` and raw role classes to `pnpm run check:ui`, runs `pnpm ui:use`, migrates the 43 action `tone=` uses and the raw role classes, deletes web-platform's `ErrorState`, moves `AddressCombobox` to `Combobox`, and runs Budget E2E.
- Archive the change in the same pull request as the code.
