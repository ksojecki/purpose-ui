# Tasks

## 1. Purposes and emphasis

- [x] 1.1 Add `proceed`, `back`, `dismiss`, `retry`, `utility` and `toggle` to `ActionPurpose` and `ACTION_PURPOSES` in `src/internal/purpose.ts`; the mapping test from `align-colour-roles` covers them; verify `pnpm test` passes
- [x] 1.2 Add `ButtonEmphasis` and `emphasis` to `resolveButtonStyle` and `buttonClassName` in `src/actions/Button.tsx`, with the plain `low` style using the role ink; add `Button.spec.tsx` cases for each emphasis and verify they pass
- [x] 1.3 Check `low` emphasis for every tone in light and dark with the `theme-palette-review` skill and record the contrast result in the PR

## 2. Toggle and default icons

- [x] 2.1 Add `pressed` for `purpose="toggle"` on `Button` and `IconButton` with `aria-pressed`; test the pressed and unpressed scenarios and verify they pass
- [x] 2.2 Add `PURPOSE_ICONS` and the `IconButtonProps` union; add tests for a default icon and an explicit icon, and an `expectTypeOf` type test that `utility` without `icon` fails to type-check
- [x] 2.3 Check with keyboard and a screen reader that toggles announce pressed state and icon buttons keep their names

## 3. Components and deprecation

- [x] 3.1 Pass `emphasis` and `pressed` through `IconButton`, `ExpandToggle` and `Link asButton`; make inline `Link` use the primary ink; update their spec files for the delta scenarios and verify `pnpm test` passes
- [x] 3.2 Mark `tone` and `variant` `@deprecated` on the four components, naming the replacement; verify the generated docs props tables show it after `pnpm build`
- [x] 3.3 Update the Button, IconButton, ExpandToggle and Link docs pages with the new purposes, `emphasis` and a deprecation note; check examples in light and dark; verify `pnpm docs:test` passes
- [x] 3.4 Update `Purpose values` in `skills/purpose-ui/SKILL.md` with the new purposes grouped by role and `emphasis`; remove the line that calls `tone` an escape hatch; verify `docs/src/app/skills.spec.ts` passes
- [x] 3.5 Add a minor changeset with `pnpm changeset`

## 4. Checks

- [x] 4.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass

## Workflow follow-up

- Apply after `align-colour-roles` and before `add-daisyui-parity-components`.
- Archive the change in the same pull request as the code.
