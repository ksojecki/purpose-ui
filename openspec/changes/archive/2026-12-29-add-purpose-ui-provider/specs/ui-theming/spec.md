# Spec Delta

## ADDED Requirements

### Requirement: Stored colour scheme applies before first paint

When its tag has `data-palette`, `theme-init.js` SHALL read the value under `data-storage-key` as a colour scheme and set `data-theme` as `PurposeUIProvider` does: the palette for light, `<palette>-dark` for dark, no attribute for anything else. It SHALL run under `script-src 'self'`. Without `data-palette` the script SHALL behave as before.

#### Scenario: Stored dark choice

- **WHEN** storage holds `dark` and a page loads the script with `data-palette="ocean"`
- **THEN** `data-theme` is `ocean-dark` before the first paint

#### Scenario: System

- **WHEN** storage holds no choice and the page's HTML has `data-theme="ocean"`
- **THEN** the script removes the attribute, so `prefers-color-scheme` decides

#### Scenario: Blocked storage

- **WHEN** reading storage throws
- **THEN** the script treats the choice as system and no error reaches the page

#### Scenario: Custom theme entry

- **WHEN** a page loads the script with `data-apply-theme` and without `data-palette`
- **THEN** it applies the custom theme stored by `storeTheme`, as before

## MODIFIED Requirements

### Requirement: ColorSchemeOptions offers light, dark and system

`ColorSchemeOptions` SHALL render a titled `NavMenuColumn` with light, dark and system options labelled by the caller, and mark the scheme in effect as active and pressed. Light and dark SHALL set `<html data-theme>` to the palette or its `-dark` theme; system SHALL remove the attribute. Without `palette` and `storageKey` it SHALL use the `colorScheme` of `PurposeUIProvider`. Added by the `ksojecki` store change `move-transport-heat-map`.

#### Scenario: Choose dark

- **WHEN** the visitor chooses dark with the palette `ember`
- **THEN** `<html>` has `data-theme="ember-dark"` and the dark option has `aria-pressed="true"`

#### Scenario: Settings from the provider

- **WHEN** `ColorSchemeOptions` has no `palette` or `storageKey`, the provider has the palette `ocean`, and the visitor chooses dark
- **THEN** `<html>` has `data-theme="ocean-dark"`, and other controls under the provider show dark

#### Scenario: Own settings

- **WHEN** `ColorSchemeOptions` has `palette` and `storageKey` and no provider sets `colorScheme`
- **THEN** it stores and applies the choice as before

#### Scenario: Only one of the two props

- **WHEN** an app passes `palette` without `storageKey`
- **THEN** the type check fails

#### Scenario: No settings at all

- **WHEN** neither the props nor a provider supply a palette and storage key
- **THEN** rendering throws an error that names `PurposeUIProvider` and `colorScheme`

### Requirement: Colour scheme choice persists under its own key

`ColorSchemeOptions` SHALL store light or dark under the caller's key, or the provider's key when the caller passes none, and remove the key for system, without touching a theme stored by `useStoredTheme`. A missing, invalid or unreadable value SHALL read as system, and a storage failure SHALL leave the choice applied to the current page.

#### Scenario: Storage throws

- **WHEN** browser storage throws and the visitor chooses dark
- **THEN** the dark theme applies and no error reaches the page
