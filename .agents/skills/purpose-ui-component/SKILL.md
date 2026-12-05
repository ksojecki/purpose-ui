---
name: purpose-ui-component
description: Add or change a component in the purpose-ui library, with its export, tests, docs page, usage skill entry, changeset and OpenSpec change. Use when working on src/ in the ksojecki/purpose-ui repository.
---

# Add or change a purpose-ui component

Work on a branch from `main` and open the PR against `main`. Follow `AGENTS.md`; this skill is the order of work.

1. **Plan.** A new component or a prop change is an API change: propose it with `/openspec-propose` in `openspec/`, or in the `ksojecki` store when web-projects or another repository needs code too.
2. **Implement.**
   - Put the component in its group (`src/<group>/<Name>.tsx` or `src/<group>/<Name>/`), put cross-group shared logic in `src/internal/`, keep single-component private files inside `src/<group>/<Name>/`, and export only the public API from `src/<group>/index.ts`.
   - No `Ui` prefix. Simple props, composition over configuration, existing patterns first.
   - Colours come from a semantic `purpose` (types in `src/internal/purpose.ts`) and theme tokens, never hex values or palette classes. `tone`/`variant` stay escape hatches.
   - Layout blocks are unboxed by default; frame only when the box carries meaning and offer `appearance="plain"`.
   - Write JSDoc on the component and each prop; the docs props tables come from it.
   - Draw shadows only from theme tokens; for depth or Tactile-only styling follow `.agents/skills/tactile-style/SKILL.md`.
3. **Test.** Add `<Name>.spec.tsx` next to the component. Cover keyboard use, the accessible name and role, and each `purpose`. Check light and dark in every palette.
4. **Document.**
   - Add or update `docs/src/content/components/<id>.mdx` and `docs/src/examples/<id>/` (see `docs/AGENTS.md`).
   - Add the component under its `### <group>` heading in `skills/purpose-ui/SKILL.md`, with the names first on the line: ``- `Name`: when to use it.`` Update `skills/purpose-ui-theming/SKILL.md` for new tokens or palettes.
   - `docs/src/app/coverage.spec.ts` fails without a docs page; `docs/src/app/skills.spec.ts` fails when the usage skill misses an export or lists a removed one.
5. **Changeset.** `pnpm changeset`: `minor` for a new component or prop, `patch` for a fix, `major` for a breaking change.
6. **Readability check.** Re-read your diff before handoff: replace nested ternaries, lookup-object hacks, and one-letter identifiers with clear branches and descriptive names; remove wrapper components that only forward props; verify no `setState` runs during render and no DOM queries (`document.getElementById`) replace refs.
7. **Check.** `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm docs:test`. For export or CSS changes, install the packed archive in a clean consumer.
