# Tasks

## 1. Clean up

- [x] Delete `openspec/changes/add-tactile-style`, which duplicates the archived change.

## 2. Tokens and stylesheet

- [x] Add the dark rim and the deeper dark recess to `tactileTokens`. Test that light values stay the same and dark values differ.
- [x] Register `action-hover-shadow` in the depth tokens, both schema copies, the `[data-theme]` reset and the filled-action hover rule. Test override and Default output.
- [x] Round the DataTable frame.

## 3. Delivery

- [x] Add a minor changeset. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`.
- [x] Capture light and dark screenshots under `docs/screenshots/tactile-refine/` and embed them in the PR. Archive this change in the same PR.
