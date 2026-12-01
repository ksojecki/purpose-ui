# Spec Delta

## Purpose

Applies generated themes in the browser at runtime, keeps a user's chosen theme in browser storage, and gives apps a hook and a settings form so one stored choice restyles every `@ksojecki/purpose-ui` component.

## ADDED Requirements

### Requirement: Generated theme applies at runtime without a CSS build

The `@ksojecki/purpose-ui/theming` entry SHALL turn a generated theme into plain CSS rules for `[data-theme="<name>"]` and `[data-theme="<name>-dark"]` that set every generated token and `color-scheme`. Applying a theme SHALL keep that CSS in one `<style>` element per document, replacing it on each apply; removing it SHALL delete the element.

#### Scenario: Components restyle

- **WHEN** an app applies a generated theme named `mine` and sets `data-theme="mine"` on `<html>`
- **THEN** the computed background of a primary `Button` equals the generated `color-primary`, and the focus ring uses 70% of it

#### Scenario: Apply twice

- **WHEN** an app applies two themes one after the other
- **THEN** the document has one theme `<style>` element and it holds the second theme

#### Scenario: Built-in name refused

- **WHEN** the theme name is `generic`, `budget`, `traffic` or `roadsign`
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

The package SHALL ship a static `theme-init.js` that an app loads with a blocking `<script>` in `<head>`, configured by `data-storage-key`. It SHALL inject the stored CSS, and SHALL also set `data-theme` when the tag has `data-apply-theme`, following the system scheme for `system`. It SHALL do nothing when no valid entry exists. The script SHALL work under a CSP without `'unsafe-inline'`.

#### Scenario: No flash

- **WHEN** a page with a stored dark custom theme loads with the script and `data-apply-theme`
- **THEN** `data-theme` is `<name>-dark` and the theme CSS is present before the first paint

### Requirement: Hook keeps the stored theme applied

`useStoredTheme({ storageKey })` SHALL return the stored config and scheme, setters for both, and `clear`. Setting either SHALL store it, apply it and set `data-theme`. With `system`, `data-theme` SHALL follow `prefers-color-scheme` as it changes. A change in another tab SHALL apply in this one. `clear` SHALL remove the entry and the theme CSS.

#### Scenario: Settings change

- **WHEN** a settings screen calls the setter with a new config
- **THEN** every component on the page restyles without a reload, and the entry is stored

#### Scenario: Another tab

- **WHEN** the user changes the theme in a second tab
- **THEN** the first tab applies the new theme

### Requirement: ThemeSettings edits a theme with a colour harmony

`ThemeSettings` SHALL be a controlled form for a theme config. It SHALL have a base colour, a harmony scheme, a corner radius and a contrast target, and SHALL show swatches of the derived primary, secondary, accent and neutral with their role names in text. Every visible and accessible label SHALL come from props.

#### Scenario: Change the scheme

- **WHEN** the user picks `complementary`
- **THEN** `onChange` receives a config with that harmony and the swatches update

#### Scenario: Keyboard and screen reader

- **WHEN** the user moves through the form with Tab
- **THEN** every control is reachable, has the label the app passed, and the swatches are announced by role name
