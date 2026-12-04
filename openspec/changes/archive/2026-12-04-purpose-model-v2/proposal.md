# Proposal

## Why

`ActionPurpose` covers save, confirm, create, edit, delete, cancel and neutral. Going back, closing a panel, retrying a failed load, utility actions (print, export, refresh) and two-state toggles have no purpose, so apps reach for `tone` and `variant` and pick colours by hand. web-projects does this 43 times; retry buttons end up red and edit links secondary. An agent asked to "add a retry button" has no purpose to choose and no rule for the colour.

## What Changes

- Add six action purposes: `proceed`, `back`, `dismiss`, `retry`, `utility` and `toggle`.
- Add `emphasis` (`high`, `normal`, `low`) to `Button`, `IconButton`, `ExpandToggle` and `Link asButton`. It sets how loud an action is (solid, soft, plain) within the colour its purpose chose.
- Give purposes with a single obvious icon a default icon on `IconButton`, so `<IconButton purpose="retry" label="Retry" />` needs no `icon`.
- Mark `tone` and `variant` as deprecated on those four components, with the replacement named in JSDoc and the docs. They keep working until a later minor release removes them; the package is pre-1.0, so breaking changes ship as minor.
- Inline `Link` (without `asButton`) always uses the primary link ink; its `tone` is deprecated.
- Public API grows and nothing is removed. Release: **minor**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-actions`: new purposes and their mapping, `emphasis`, default icons, deprecated `tone` and `variant`.
- `ui-navigation`: `Link` text links take the primary ink; `Link asButton` follows the action purpose model.
- `ui-colour-roles`: the new purposes are assigned to roles.

## Impact

- `src/internal/purpose.ts`, `src/actions/Button.tsx`, `IconButton.tsx`, `ExpandToggle.tsx`, `src/navigation/Link.tsx` and their spec files.
- Docs pages for Button, IconButton, ExpandToggle and Link; the purpose table in `skills/purpose-ui/SKILL.md`.
- `add-daisyui-parity-components` should apply after this change, so `FloatingActionButton` and `Dock` take the new model.
- Consumers see deprecation hints in their editor; no build breaks.
