---
'@ksojecki/purpose-ui': minor
---

Action purposes cover more intents. `ActionPurpose` gains `proceed` (a forward step, solid primary), `back` (default tone), `dismiss` (ghost), `retry`, `utility` and `toggle` (soft neutral). `retry` is neutral, so a retry button no longer needs the error colour.

`Button`, `IconButton`, `ExpandToggle` and `Link asButton` take `emphasis`: `high` is solid, `normal` is soft and `low` has no fill and shows the role's ink as text. `Button` and `IconButton` take `pressed` for the `toggle` purpose, which sets `aria-pressed` and renders solid while pressed.

`IconButton` shows a default icon for `save`, `confirm`, `proceed`, `create`, `edit`, `retry`, `delete`, `cancel`, `back` and `dismiss`, so `icon` is optional for them. Its props are a union: `utility`, `toggle`, `neutral` and no purpose still need an `icon`. The `back` and `proceed` arrows turn around in right-to-left text.

A text `Link` always uses the primary link ink, whatever `purpose` it gets.

`tone` and `variant` on these components are deprecated and keep working. Use `purpose` and `emphasis` instead; a later release removes them.
