## Why

The library has no tabs. `SegmentedControl` changes a value in place, such as a view or a filter, but it has no tab semantics and no panels. An app that switches between panels of content (settings sections, a report's views) would hand-write daisyUI `tabs` markup, which `check:ui` rejects, and would have to build the keyboard pattern itself.

## What Changes

- Add `Tabs` to the `navigation` export group (`@ksojecki/purpose-ui/navigation`).
- `items` is a list of `{ id, label, content, disabled? }`; `value` and `onValueChange` control the selected tab. `label` names the tab list.
- It follows the WAI-ARIA tabs pattern: `tablist`, `tab` and `tabpanel` roles, one tab in the Tab order, arrow keys and Home/End move and select.
- All panels stay mounted and the inactive ones are `hidden`, so form state inside a panel survives switching.
- Add a docs page with examples, including when to use `SegmentedControl` instead.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ui-navigation`: adds the tabs requirements.

## Impact

- `src/navigation/Tabs.tsx`, `src/navigation/Tabs.spec.tsx`, `src/navigation/index.ts`.
- `docs/src/content/components/tabs.mdx`, `docs/src/examples/tabs/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
