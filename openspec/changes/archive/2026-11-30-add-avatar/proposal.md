## Why

Platform account pages and the navbar account menu need to show who is signed in, with a photo when the user has one and initials when they do not. `@ksojecki/purpose-ui` has no avatar, and web-projects rules forbid building one locally, so the library needs one first.

## What Changes

- Add an `Avatar` component to the `data` export group (`@ksojecki/purpose-ui/data`). It shows an image when `src` loads, and otherwise the initials of `name`. When `name` is empty it shows a person icon.
- `Avatar` is round and comes in five sizes (`xs`, `sm`, `md`, `lg`, `xl`). Its fallback uses theme tokens, so it works in every palette, light and dark.
- `Avatar` has an accessible name by default (`name`). A `decorative` prop hides it from assistive technology when visible text next to it already names the person.
- Add a docs page for `Avatar` with examples.
- Public API: additive only (a new export, no changed props). Release: minor bump (`0.3.0`; the package is pre-1.0).

## Capabilities

### New Capabilities

- `ui-data`: display components in the `data` export group. This change adds the avatar requirements, and later data-display components add theirs.

### Modified Capabilities

None.

## Impact

- `src/data/Avatar.tsx`, `src/data/Avatar.spec.tsx`, `src/data/index.ts`.
- `docs/src/content/components/avatar.mdx`, `docs/src/examples/avatar/*.tsx`.
- A `.changeset/` entry (minor).
- Consumers: `web-projects` change `redesign-platform-auth-and-account` uses `Avatar` in `libs/web-platform` (account header, profile section, navbar account control) once a `next` build carries it.
