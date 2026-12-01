## Why

Budget's `CategoryLegend` and transport-heat-map's `MapLegend` each draw a legend by hand: a colour swatch, a label and, in Budget, a value, a percentage and a share bar. Budget sets the swatch and bar colours with inline styles, and transport writes its own `LegendItem`. The library has no legend for charts or maps.

## What Changes

- Add `Legend` to the `data` export group (`@ksojecki/purpose-ui/data`).
- Each item has a `label` and optionally `color` (any CSS colour, used for the dot and bar), `swatch` (a custom marker in place of the dot), `value` and `share` (a percentage from 0 to 100).
- An item with `share` shows the percentage and a bar of that width under the row. `formatShare` sets the percentage text.
- The list takes an optional accessible name (`label`).
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-data`: adds the legend requirements.

## Impact

- `src/data/Legend.tsx`, `src/data/Legend.spec.tsx`, `src/data/index.ts`.
- `docs/src/content/components/legend.mdx`, `docs/src/examples/legend/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: `CategoryLegend` and `MapLegend`'s item list can switch to it once a `next` build ships this change.
