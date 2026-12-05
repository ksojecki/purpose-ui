# Tasks

## 1. Token and caps

- [x] 1.1 Add `choice-cap` to the depth tokens, both schema copies, the `[data-theme]` reset and `tactileTokens` (`1`). Test Tactile, Default and an override.
- [x] 1.2 Add the cap face, the Switch track and knob rules, the selected SegmentedControl cap and the dark Range knob face to `theme.css`. Test that each derived value has no fallback and each property reads it with `revert-layer`.

## 2. Corners, sheen and focus

- [x] 2.1 Give SegmentedControl options the concentric radius. Test the class.
- [x] 2.2 Change the overlay sheen in `paper-overlay` and `.modal-box`. Update the surfaces test.
- [x] 2.3 Skip the focus ring on `tabindex="-1"`. Test the selector.

## 3. Docs and delivery

- [x] 3.1 Update the Switch, SegmentedControl and Range pages and the theming guide; regenerate `docs/src/tactile-palettes.css`. `pnpm docs:test` passes.
- [x] 3.2 Screenshot the theme menu, Switch, SegmentedControl and Range in Tactile and Default, light and dark, under `docs/screenshots/tactile-polish/`. Switch and SegmentedControl keep their native inputs and buttons; in Chromium the next Tab stop after the page container keeps its 3px ring and the container shows none. Firefox has not been checked by hand.
- [x] 3.3 Add a minor changeset. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`.

## Workflow follow-up

- Embed the screenshots in the PR and archive this change in the same PR.
