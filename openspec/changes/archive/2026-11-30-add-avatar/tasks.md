# Tasks

## 1. Initials

- [x] 1.1 Add `src/internal/initials.ts` and `initials.spec.ts`, covering two words, one word, three words, lowercase, non-Latin letters, and an empty or punctuation-only name. Verify with `pnpm test src/internal/initials.spec.ts`.

## 2. Avatar component

- [x] 2.1 Add `src/data/Avatar.tsx` (props, sizes, image, initials, icon, `decorative`) and export it from `src/data/index.ts`. Verify with `pnpm typecheck`.
- [x] 2.2 Add `src/data/Avatar.spec.tsx` covering every scenario in `specs/ui-data/spec.md`: image load, error fallback, `src` change after an error, sizes, accessible name, `decorative`, and not focusable. Verify with `pnpm test src/data/Avatar.spec.tsx`.
- [ ] 2.3 Check with a keyboard and a screen reader (VoiceOver or NVDA) that one named image is announced, that `decorative` is skipped, and that tab order skips the avatar. Record the result in the PR.
  - Tab navigation and the Chromium accessibility tree verified the expected focus order, named images, and hidden decorative avatars; a VoiceOver or NVDA pass is still pending.

## 3. Docs

- [x] 3.1 Add `docs/src/content/components/avatar.mdx` and examples in `docs/src/examples/avatar/` (image, initials, sizes, decorative next to a name). Verify that `tests/docs-coverage.spec.ts` passes.
- [x] 3.2 Check the page in the budget, generic, roadsign and traffic palettes, light and dark, and on a narrow screen. Confirm the initials contrast is at least 4.5:1 and attach screenshots to the PR.

## 4. Release

- [x] 4.1 Add a minor changeset with `pnpm changeset` describing the new `Avatar` export.
- [x] 4.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`. Install the packed archive in a clean consumer and import `Avatar` from `@ksojecki/purpose-ui/data`.

## Workflow follow-up

- Archive this change in the same PR as the code.
- After the `next` dev build publishes, web-projects change `redesign-platform-auth-and-account` adopts it.
