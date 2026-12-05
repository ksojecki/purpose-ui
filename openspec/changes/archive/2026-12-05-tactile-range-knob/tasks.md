# Tasks

## 1. Token

- [x] 1.1 Add `range-knob` to the depth tokens, both schema copies, the `[data-theme]` reset and `tactileTokens` (`1`). Test that Tactile sets it, Default leaves it unset and an override is accepted. Generated Default CSS stays the same.

## 2. Range

- [x] 2.1 Add `purpose-range` and the inline `--range-ratio` to `Range`. Test the ratio at min, mid and max, clamping, and `max <= min`.
- [x] 2.2 Add the `.purpose-range` rules to `theme.css` (track, thumb, RTL, Firefox). Test that each rule reads `var(--range-knob, 0)`.

## 3. Docs and delivery

- [x] 3.1 Update the Range page and the theming guide; regenerate `docs/src/tactile-palettes.css`. `pnpm docs:test` passes.
- [x] 3.2 Screenshot Range in Default and Tactile, light and dark, before and after, under `docs/screenshots/tactile-range-knob/`. Check keyboard and pointer use in Chromium: Home, End and arrows move the value and the fill, and the fill grows from the right edge under `dir="rtl"`. Firefox has not been checked by hand.
- [x] 3.3 Add a minor changeset. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`.

## Workflow follow-up

- Open the PR against `main` (#155 is merged), embed the screenshots and archive this change in the same PR.
