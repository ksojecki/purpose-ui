# ui-theming Specification

## Purpose

Applies generated themes in the browser at runtime, keeps a user's chosen theme in browser storage, and gives apps a hook and a settings form so one stored choice restyles every `@ksojecki/purpose-ui` component.

## Requirements

### Requirement: Generated theme applies at runtime without a CSS build

The `@ksojecki/purpose-ui/theming` entry SHALL turn a generated theme into plain CSS rules for `[data-theme="<name>"]` and `[data-theme="<name>-dark"]` that set every generated token, `color-scheme`, and the focus ring and overlay backdrop derived from them. Applying a theme SHALL keep that CSS in one stylesheet per document, replacing it on each apply, and SHALL work under a CSP whose `style-src` has no `'unsafe-inline'`; removing it SHALL take the stylesheet out of the document.

#### Scenario: Components restyle

- **WHEN** an app applies a generated theme named `mine` and sets `data-theme="mine"` on `<html>`
- **THEN** the computed background of a primary `Button` equals the generated `color-primary`, and the focus ring uses 70% of it

#### Scenario: Nested scope

- **WHEN** `data-theme="mine"` is set on a section inside a page that uses `generic`
- **THEN** a focused control in that section uses a focus ring of 70% of the generated primary

#### Scenario: Apply twice

- **WHEN** an app applies two themes one after the other
- **THEN** the document has one theme stylesheet and it holds the second theme

#### Scenario: Built-in name refused

- **WHEN** the theme name is `generic`, `ocean`, `forest` or `ember`
- **THEN** applying it throws, so a custom theme cannot replace a shipped palette

### Requirement: Theme choice persists in browser storage

The entry SHALL store a theme config, a scheme (`light`, `dark` or `system`) and the generated CSS under a storage key the app chooses. Reading SHALL return nothing for a missing, unreadable or invalid entry, and SHALL regenerate the CSS when the stored entry came from another generator version. Storage failures SHALL NOT throw.

#### Scenario: Reload keeps the theme

- **WHEN** a user saves a custom theme and reloads the page
- **THEN** the same theme and scheme apply

#### Scenario: Corrupt entry

- **WHEN** the stored value is not a valid theme entry
- **THEN** reading returns nothing and the app's default theme stays

#### Scenario: Blocked storage

- **WHEN** `localStorage` throws on write
- **THEN** the theme still applies for the current page and no error reaches the app

### Requirement: Stored theme applies before first paint

The package SHALL ship a static `theme-init.js` that an app loads with a blocking `<script>` in `<head>`, configured by `data-storage-key`. It SHALL inject the stored CSS, and SHALL also set `data-theme` when the tag has `data-apply-theme`, following the system scheme for `system`. It SHALL do nothing when no valid entry exists. The script and the CSS it applies SHALL work under `script-src 'self'; style-src 'self'`.

#### Scenario: No flash

- **WHEN** a page with a stored dark custom theme loads with the script and `data-apply-theme`
- **THEN** `data-theme` is `<name>-dark` and the theme CSS is present before the first paint

### Requirement: Startup replaces stale stored CSS

An app that loads `theme-init.js` SHALL also apply the stored theme at startup, with the hook or with the read function followed by `applyTheme`, so CSS stored by an older generator is regenerated and replaced on that load. Reading SHALL NOT write the regenerated entry back to storage.

#### Scenario: After an upgrade

- **WHEN** the stored entry came from an older generator version and the app starts with `useStoredTheme`
- **THEN** the page uses freshly generated CSS before the user interacts, and the stored entry is unchanged

### Requirement: Hook keeps the stored theme applied

`useStoredTheme({ storageKey })` SHALL return the stored config and scheme, setters for both, and `clear`. Setting either SHALL store it, apply it and set `data-theme`, unless the app opts out of setting `data-theme`. With `system`, and unless the app opts out, `data-theme` SHALL follow `prefers-color-scheme` as it changes. A change in another tab SHALL apply in this one. `clear` SHALL remove the entry and the theme CSS.

#### Scenario: Settings change

- **WHEN** a settings screen calls the setter with a new config
- **THEN** every component on the page restyles without a reload, and the entry is stored

#### Scenario: Another tab

- **WHEN** the user changes the theme in a second tab
- **THEN** the first tab applies the new theme

### Requirement: ThemeSettings edits a theme with a colour harmony

`ThemeSettings` SHALL be a controlled form for a theme config. It SHALL have a base colour, a harmony scheme, a corner radius and a contrast target, and SHALL show swatches of the derived primary, secondary, accent and neutral with their role names in text. Every visible and accessible label SHALL come from props.

#### Scenario: Pinned seeds survive

- **WHEN** the value has a harmony and only `colors.accent`, and the user changes the base colour
- **THEN** `onChange` receives a config that still has only `colors.accent`, and the other swatches follow the new base

#### Scenario: Change the scheme

- **WHEN** the user picks `complementary`
- **THEN** `onChange` receives a config with that harmony and the swatches update

#### Scenario: Keyboard and screen reader

- **WHEN** the user moves through the form with Tab
- **THEN** every control is reachable, has the label the app passed, and the swatches are announced by role name

### Requirement: ThemeSettings offers a tint slider when labelled

`ThemeSettings` SHALL show a slider from 0 to 100 for the config's `tint` when `labels.tint` is set, named by that label and showing the current value, 25 when the config has none. Moving it SHALL call `onChange` with the config and the new `tint`. Without `labels.tint` the form SHALL look as before, so existing label objects stay valid.

#### Scenario: Labelled tint

- **WHEN** `labels.tint` is "Surface tint" and the reader moves the slider to 60
- **THEN** `onChange` receives the config with `tint: 60`

#### Scenario: No tint label

- **WHEN** an app passes labels without `tint`
- **THEN** no tint slider is shown

### Requirement: ThemeSettings offers a navbar style when labelled

`ThemeSettings` SHALL show a choice of navbar style (plain, light, strong) when `labels.navbar` is set, named by that label, with option names from `labels.navbars`, showing the config's `navbar` or `plain` when it has none. Choosing one SHALL call `onChange` with the config and the new `navbar`. Without `labels.navbar` the form SHALL look as before.

#### Scenario: Switch to strong

- **WHEN** `labels.navbar` is "Navbar" and the reader picks Strong
- **THEN** `onChange` receives the config with `navbar: "strong"`

#### Scenario: No navbar label

- **WHEN** an app passes labels without `navbar`
- **THEN** no navbar choice is shown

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
