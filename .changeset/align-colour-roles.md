---
'@ksojecki/purpose-ui': minor
---

`NewButton` is now a soft secondary button, the same as `IconButton purpose="create"`. It was soft primary. Pass `tone="primary"` to keep the old look. `EditButton` and `DeleteButton` take their colour from the `edit` and `delete` purposes and look the same as before.

A ghost button stays solid unless you set `variant`, on every action component, not only the icon wrappers.

The Theming guide and the usage skill describe what each colour role means and allow one solid primary action per page header, form or dialog.
