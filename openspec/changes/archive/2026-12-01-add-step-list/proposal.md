## Why

Budget's import page builds its own `StepList`: a row per source account with its name, a spinner while it imports and red text when it fails. The library has `Progress` and `Spinner` but nothing for a list of steps that each carry a status.

## What Changes

- Add `StepList` to the `feedback` export group (`@ksojecki/purpose-ui/feedback`).
- Each item has a `label`, a `status` (`pending`, `active`, `done` or `failed`) and optionally `detail` (text such as a row count or an error).
- Each row shows a status icon, or a spinner when active. Screen readers hear a status word, set by `labels` for translation.
- The active row has `aria-current="step"`.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-feedback`: adds the step list requirements.

## Impact

- `src/feedback/StepList.tsx`, `src/feedback/StepList.spec.tsx`, `src/feedback/index.ts`.
- `docs/src/content/components/step-list.mdx`, `docs/src/examples/step-list/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: Budget's `ImportProgress` can switch to it once a `next` build ships this change.
