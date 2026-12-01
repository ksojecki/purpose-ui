## Why

Recepturomat has three `Input type="number"` fields (ingredient amount, target weight, default weight) and Budget has one (rule priority). Each parses `event.target.value` itself and decides what an empty field means; Budget turns it into `0`. None can show a unit such as "g" or "zł" inside the field. The library has no number field.

## What Changes

- Add `NumberInput` to the `forms` export group (`@ksojecki/purpose-ui/forms`).
- It is controlled with `value: number | null` and `onValueChange(value: number | null)`. An empty or unparsable field reports `null`.
- `unit` shows a suffix inside the field and adds it to the input's description.
- It keeps `Input`'s `label`, `hint`, `error`, `controlSize` and `fullWidth`, and passes `min`, `max`, `step` and other native props to the `<input type="number">`.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: adds the number input requirements.

## Impact

- `src/forms/NumberInput.tsx`, `src/forms/NumberInput.spec.tsx`, `src/forms/index.ts`.
- `docs/src/content/components/number-input.mdx`, `docs/src/examples/number-input/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: Recepturomat's amount and weight fields and Budget's rule priority can switch to it once a `next` build ships this change.
