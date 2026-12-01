## Why

Copying a value (a share link, an API token, a code sample) needs a button that writes to the clipboard and confirms the result. The docs site writes this twice by hand (`Example` and `GeneratorActions`), each with its own timer and message, and apps would repeat it.

## What Changes

- Add `CopyButton` to the `actions` export group (`@ksojecki/purpose-ui/actions`).
- `CopyButton` is an icon button that writes `value` with `navigator.clipboard.writeText`, shows a check icon for two seconds after a successful copy, and announces "Copied" or "Copying failed" in a polite status region.
- `label`, `copiedLabel` and `failedLabel` are translatable; `onCopyResult` reports the result.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ui-actions`: adds the copy button requirements.

## Impact

- `src/actions/CopyButton.tsx`, `src/actions/CopyButton.spec.tsx`, `src/actions/index.ts`.
- `docs/src/content/components/copy-button.mdx`, `docs/src/examples/copy-button/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
