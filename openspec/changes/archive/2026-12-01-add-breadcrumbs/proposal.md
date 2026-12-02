## Why

web-platform's `PageFrame` has a `breadcrumbs` slot above the page heading, but the library has no component to put in it; its test passes a raw `<nav>`. Apps that add breadcrumbs would hand-write daisyUI `breadcrumbs` markup, which `check:ui` rejects.

## What Changes

- Add `Breadcrumbs` to the `navigation` export group (`@ksojecki/purpose-ui/navigation`).
- `items` is a list of `{ label, to? }`. Items with `to` render router links; the last item is the current page and renders as text with `aria-current="page"`.
- The list sits in a `<nav>` named by `label` (default "Breadcrumb").
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

- `ui-navigation`: navigation components in the `navigation` export group. This change adds the breadcrumb requirements. (Pagination in PR #64 adds requirements to the same capability; whichever merges second adds to the existing spec.)

### Modified Capabilities

None.

## Impact

- `src/navigation/Breadcrumbs.tsx`, `src/navigation/Breadcrumbs.spec.tsx`, `src/navigation/index.ts`.
- `docs/src/content/components/breadcrumbs.mdx`, `docs/src/examples/breadcrumbs/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: pass `<Breadcrumbs items={…} />` to `PageFrame`'s `breadcrumbs` slot.
