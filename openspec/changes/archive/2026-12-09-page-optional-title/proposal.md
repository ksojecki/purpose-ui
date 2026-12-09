# Proposal

## Why

`Page` requires a `Page.Title` child. A page without a title, such as a CMS page, has to fall back to a plain wrapper that loses the frame's 16px side padding and top spacing, so its content sits 16px left of titled pages.

## What Changes

- `Page` accepts a `Page.Content` child alone. `Page.Title` stays optional and comes first when given.
- Without a title the frame (`main` classes, padding, width, gap) is identical to a titled page.
- Titled usage does not change.

Adding an optional child widens the API, so the release is a minor bump while the package is below 1.0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-layout`: adds a requirement for `Page` with and without a title.

## Impact

- `src/layout/Page/Page.tsx`, `src/layout/Page/index.ts`, `src/layout/Page/Page.spec.tsx`
- `docs/src/content/components/page.mdx`, `docs/src/examples/page/without-title.tsx`
- `skills/purpose-ui/SKILL.md`
