## Why

Shortcut hints ("Press Ctrl K to search", "Esc closes the dialog") need keyboard keys styled as keys. daisyUI has a `kbd` class, but `check:ui` rejects hand-written daisyUI classes in apps, and the library has no component for it.

## What Changes

- Add `Kbd` to the `typography` export group (`@ksojecki/purpose-ui/typography`).
- `Kbd` renders a native `<kbd>` with the daisyUI `kbd` class and an optional `size` (`xs`, `sm`, `md`, `lg`).
- Add a docs page with examples, including a key combination.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

- `ui-typography`: keyboard key text.

### Modified Capabilities

## Impact

- `src/typography/Kbd.tsx`, `src/typography/Kbd.spec.tsx`, `src/typography/index.ts`.
- `docs/src/content/components/kbd.mdx`, `docs/src/examples/kbd/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
