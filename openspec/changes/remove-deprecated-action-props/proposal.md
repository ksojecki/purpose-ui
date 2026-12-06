# Proposal

## Why

After `purpose-model-v2`, `add-intent-actions` and the web-projects migration, `purpose` and `emphasis` cover every action and `tone`/`variant` only let apps pick colours against the role rules. `Alert` has the same leftover: `variant` duplicates `emphasis`. Keeping them invites agents and people to keep doing that.

## What Changes

- **BREAKING** Remove `tone` and `variant` from `Button`, `IconButton`, `ExpandToggle` and `Link`. `ButtonTone`, `ButtonVariant` and `LinkTone` stop being exported. `buttonClassName` takes `purpose` and `emphasis` only.
- **BREAKING** Remove `NewButton`, `EditButton` and `DeleteButton`; use `IconButton` with `purpose` `create`, `edit` or `delete`.
- **BREAKING** Remove `triggerTone` from `Dropdown` and `Popover`; `triggerPurpose` sets the trigger's colour (`"dismiss"` for a ghost trigger).
- **BREAKING** Remove `variant` from `Alert`; use `emphasis` (`solid` is `high`, `soft` is `normal`). `AlertVariant` stops being exported.
- **BREAKING** The one-off accent button (`tone="accent"`) goes; accent stays on checked, current and highlighted states, as `ui-colour-roles` defines.
- Release: **minor**. The package is pre-1.0, so breaking changes ship as minor; the changeset lists each removal with its replacement.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-actions`: purposes and emphasis are the only style inputs; the wrappers and the accent tone are removed.
- `ui-navigation`: `Link` loses `tone`; `Dropdown` loses `triggerTone`.
- `ui-overlays`: `Popover` loses `triggerTone`.
- `ui-feedback`: `Alert` loses `variant`; `emphasis` alone sets its loudness.

## Impact

- `src/actions/Button.tsx`, `IconButton.tsx`, `ExpandToggle.tsx`, `IconActionButtons.tsx`, `src/navigation/Link.tsx`, `src/navigation/Dropdown.tsx`, `src/overlays/Popover/Popover.tsx`, `src/feedback/Alert.tsx`, `src/internal/purpose.ts`, internal callers such as `ConsentBanner` and `FileDropContent` that pass `tone`.
- Docs pages and the usage skill drop the deprecated props.
- Consumers on deprecated props fail to type-check after upgrading. Apply only after web-projects has migrated (`intent-catalogue` follow-up).
