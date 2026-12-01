## Why

Budget's `CategoryForm` hand-builds a row of colour swatch buttons with `aria-pressed`, inline background colours, a selection ring and a "used by" dot. It is on the `ui-allowlist` because no shared component paints a colour from data. `ColorInput` picks any hex colour, but it does not offer a fixed palette.

## What Changes

- Add `SwatchPicker` to the `forms` export group (`@ksojecki/purpose-ui/forms`).
- It is a single-choice radio group of round swatches. Each option has a `value`, a `label` (the accessible name), a `color` (any CSS background, including gradients), an optional `description` (tooltip and accessible description), `marked` (a small dot, such as "already used") and `disabled`.
- Group props: `label`, `value`, `onChange`, `name`, `hint`, `error`, `disabled`, `size`.
- Uses native radio inputs, so arrow keys move the choice and Tab enters and leaves the group.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: adds the swatch picker requirements.

## Impact

- `src/forms/SwatchPicker.tsx`, `src/forms/SwatchPicker.spec.tsx`, `src/forms/index.ts`.
- `docs/src/content/components/swatch-picker.mdx`, `docs/src/examples/swatch-picker/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: once a `next` build ships this, Budget's colour field can use it and its `ui-allowlist` entry can go.
