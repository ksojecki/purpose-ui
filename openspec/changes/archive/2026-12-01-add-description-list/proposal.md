## Why

The library has no component for term and description pairs. Transport's landing page writes a raw `<dl>` with its own grid for the data credits, and detail views (an account, an import, a recipe) would do the same with hand-picked spacing.

## What Changes

- Add `DescriptionList` to the `data` export group (`@ksojecki/purpose-ui/data`).
- `items` is a list of `{ term, description, key? }`, rendered as `<dt>` and `<dd>` pairs in a `<dl>`.
- `layout="columns"` (default) puts terms in a column beside their descriptions from the `sm` breakpoint and stacks them below it; `layout="stacked"` always stacks.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ui-data`: adds the description list requirements.

## Impact

- `src/data/DescriptionList.tsx`, `src/data/DescriptionList.spec.tsx`, `src/data/index.ts`.
- `docs/src/content/components/description-list.mdx`, `docs/src/examples/description-list/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
