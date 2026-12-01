## Why

Three places hand-build the same chevron button with `aria-expanded`: Budget's transaction filter bar (`TransactionFilterBar`), Budget's home accounts card (`HomeAccountsCard`) and transport-heat-map's `ResultSummary`. Each one rotates a `TbChevronDown`, adds `motion-reduce:transition-none`, and wires `aria-expanded` and `aria-controls` by hand. `Disclosure` does not fit these cases, because the content it shows is not inside a `<details>`.

## What Changes

- Add `ExpandToggle` to the `actions` export group (`@ksojecki/purpose-ui/actions`).
- Props: `expanded`, `onExpandedChange(next)`, `label`, `controls` (the id of the region it shows), `showLabel`, and the usual `purpose`, `tone`, `variant`, `size`, `fullWidth`.
- It renders a `type="button"` button with `aria-expanded` and `aria-controls`, plus a chevron that turns 180° when expanded. The chevron does not animate when the user prefers reduced motion.
- Icon-only by default, with `label` as the accessible name and tooltip. `showLabel` shows `label` as text before the chevron.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

- `ui-actions`: button components in the `actions` export group. This change adds the expand toggle requirements.

### Modified Capabilities

None.

## Impact

- `src/actions/ExpandToggle.tsx`, `src/actions/ExpandToggle.spec.tsx`, `src/actions/index.ts`.
- `docs/src/content/components/expand-toggle.mdx`, `docs/src/examples/expand-toggle/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: the three hand-built toggles can switch to it once a `next` build ships this change.
