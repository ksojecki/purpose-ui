# Proposal

## Why

Purpose UI wraps daisyUI but covers only part of its component set. A comparison of `src/` exports with daisyUI 5 found twelve generic components with no Purpose UI equivalent. Consumers either hand-roll them with raw daisyUI classes, which skips `purpose` props, theme tokens and accessibility work, or leave the design system.

## What Changes

- Add a side `Drawer` (overlays), `Timeline` (data), `Rating` (forms), `Status` and `Indicator` (feedback, layout), `FloatingActionButton` (actions), `Dock` (navigation), `FilterGroup` (forms), `Calendar` (forms), `Carousel` and `Hero` (layout).
- Item 2 of the comparison, Fieldset, Label and Validator, needs no new component: `Field` already renders a fieldset with a legend when it has no `controlId`, and `FormField` covers label and validation text. This change documents that grouping in the `Field` docs page and adds a spec scenario so it stays true.
- Every new component takes a semantic `purpose` where it has colour, uses theme tokens, and has a docs page, a usage-skill entry and tests.
- No existing component changes behaviour. The public API only grows, so the release needs a **minor** bump.

## Capabilities

### New Capabilities

- `ui-layout`: `Indicator`, `Carousel` and `Hero`, the layout components in the `layout` export group that have no spec yet.

### Modified Capabilities

- `ui-actions`: add `FloatingActionButton`.
- `ui-data`: add `Timeline`.
- `ui-feedback`: add `Status`.
- `ui-forms`: add `Rating`, `FilterGroup` and `Calendar`, and state that `Field` groups controls in a fieldset.
- `ui-navigation`: add `Dock`.
- `ui-overlays`: add `Drawer`.

## Impact

- New files under `src/actions`, `src/data`, `src/feedback`, `src/forms`, `src/navigation`, `src/overlays` and `src/layout`, each exported through its group `index.ts`.
- New docs pages and examples under `docs/`, new entries in `skills/purpose-ui/SKILL.md`, and a minor changeset for `@ksojecki/purpose-ui`.
- No new runtime dependencies. daisyUI 5 classes already ship with the package CSS.
