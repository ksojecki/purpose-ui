## Why

The library has no autocomplete control. Transport-heat-map's `AddressCombobox` hand-writes ARIA combobox wiring and daisyUI classes under a `ui-allowlist` exception, and recepturomat picks recipe references with a raw `<datalist>`. Both need a text input that suggests options while the user types.

## What Changes

- Add `Combobox` to `@ksojecki/purpose-ui/forms`: a text input with a popup list of suggestions, following the WAI-ARIA combobox pattern with list autocomplete.
- The caller owns the typed text (`inputValue`, `onInputChange`) and the option list (`options`), so it can filter locally or fetch suggestions. Picking an option calls `onSelect`; Enter with no highlighted option calls `onSubmit`.
- Options can carry a `group` heading and a short `description`. `loading` and `emptyText` show a status line in the popup when there are no options.
- `label`, `hint`, `error`, `controlSize` and `fullWidth` work as on `Input`.
- Add a docs page with examples.
- Public API: additive only (a new export). Release: minor bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: adds the combobox requirements.

## Impact

- `src/forms/Combobox.tsx`, `src/internal/ComboboxList.tsx`, `src/internal/useComboboxState.ts`, `src/forms/Combobox.spec.tsx`, `src/forms/index.ts`.
- `docs/src/content/components/combobox.mdx`, `docs/src/examples/combobox/*.tsx`, `skills/purpose-ui/SKILL.md`.
- A `.changeset/` entry (minor).
- Consumers: transport-heat-map `AddressCombobox` and recepturomat recipe references can drop their local wiring and the allowlist entry once a `next` build carries it.
