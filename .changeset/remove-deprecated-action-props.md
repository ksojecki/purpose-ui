---
'@ksojecki/purpose-ui': minor
---

Remove the props deprecated by the purpose model. This breaks code that still passes them; each removal and its replacement:

- `Button`, `IconButton`, `ExpandToggle`: `tone` and `variant` are gone. Use `purpose` and `emphasis` (`variant="solid"` is `emphasis="high"`, `variant="soft"` is `emphasis="normal"`). `tone="accent"` is gone with them.
- `Link`: `tone` and `variant` are gone. A text link uses the primary link ink; a button link takes `purpose` and `emphasis`.
- `Dropdown`, `Popover`: `triggerTone` is gone. Use `triggerPurpose="dismiss"` for a ghost trigger and `triggerPurpose="neutral"` for the default one.
- `Alert`: `variant` is gone. Use `emphasis="high"` for `solid` and `emphasis="normal"` for `soft`.
- `NewButton`, `EditButton`, `DeleteButton` are gone. Use `IconButton` with `purpose="create"`, `"edit"` or `"delete"`; it shows the same icon.
- `ButtonTone`, `ButtonVariant`, `LinkTone`, `AlertVariant` and `resolveButtonStyle` are no longer exported.

Library components look the same as before. The Button page has a migration table.
