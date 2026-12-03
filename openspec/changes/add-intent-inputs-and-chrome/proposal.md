# Proposal

## Why

A few inputs and page-level pieces still get rebuilt in every app: a search field with a clear button, a password field with show and hide, previous/next period navigation (Budget's home and report pages), a row of page actions that stays tidy on a phone, a print layout without the navbar, a skip link and an external link that says it opens a new tab. Recepturomat's recipe page has no print layout at all.

## What Changes

- Add `SearchInput` and `PasswordInput` to `forms`.
- Add `PeriodNavigator`, `SkipLink` and `ExternalLink` to `navigation`.
- Add `PageActions`, `PrintOnly` and `ScreenOnly` to `layout`, plus print rules in `theme.css` that hide app chrome when printing.
- `Combobox` already supports async options (`loading`, `loadingText`, `emptyText`); the transport-heat-map `AddressCombobox` moves to it in the web-projects migration, not here.
- Public API grows; nothing changes for existing components except that printed pages lose the navbar, side nav, footer and toasts. Release: **minor**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: `SearchInput` and `PasswordInput`.
- `ui-navigation`: `PeriodNavigator`, `SkipLink` and `ExternalLink`.
- `ui-layout`: `PageActions`, `PrintOnly`, `ScreenOnly` and print styles. This capability is created by `add-daisyui-parity-components`, which archives first.

## Impact

- New files in `src/forms/`, `src/navigation/` and `src/layout/`; a print block in `theme.css`; `PageHeader` accepts `PageActions` in its `actions` slot.
- Docs pages and skill entries for each component; a Printing section in the Theming guide.
- Depends on `add-intent-actions` (`ToggleButton`, `PrintButton`) and `add-daisyui-parity-components` (`ui-layout`).
