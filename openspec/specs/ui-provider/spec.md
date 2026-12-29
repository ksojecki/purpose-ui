# ui-provider Specification

## Purpose

Defines the root provider through which an app gives the components their icons, its router and its colour scheme settings in one place.

## Requirements

### Requirement: One provider supplies icons and the router

`PurposeUIProvider` SHALL give the components below it the icon set passed as `icons`, as `IconProvider` does. When `router` is `reactRouter` from the `react-router` subpath, it SHALL connect links as `ReactRouterProvider` does. The type of `icons` SHALL make it required.

#### Scenario: Icons

- **WHEN** an app renders `SearchInput` under `PurposeUIProvider` with a set whose `search` icon is its own component
- **THEN** the field shows the app's search icon

#### Scenario: React Router

- **WHEN** an app passes `router={reactRouter}` and the user activates a `Link` inside a React Router router
- **THEN** the route changes and the document does not reload

#### Scenario: Missing icons

- **WHEN** an app renders `PurposeUIProvider` without `icons`
- **THEN** the type check fails and names `icons`

### Requirement: Omitted settings are left alone

`PurposeUIProvider` without `router` SHALL keep the link behaviour from above it, which is plain anchors when nothing sets a router. Without `colorScheme` it SHALL NOT read browser storage or change `data-theme`, and SHALL keep the colour scheme settings of a provider above it.

#### Scenario: App without a router

- **WHEN** an app omits `router` and renders `Link`
- **THEN** the link is a plain anchor

#### Scenario: Router set above

- **WHEN** `ReactRouterProvider` wraps a `PurposeUIProvider` that has no `router`
- **THEN** links still navigate through React Router

#### Scenario: App that sets its own theme

- **WHEN** an app omits `colorScheme` and `<html>` has `data-theme="mine"`
- **THEN** the attribute stays `mine`

### Requirement: Narrower providers override one setting

`IconProvider` and `ReactRouterProvider` SHALL work inside `PurposeUIProvider` and change only their own setting for the part of the app they wrap.

#### Scenario: Other icons in one part

- **WHEN** an `IconProvider` with a second set wraps a part of an app under `PurposeUIProvider` with `router={reactRouter}`
- **THEN** that part draws the second set and its links still navigate through React Router

### Requirement: Provider applies the stored colour scheme

With `colorScheme={{ palette, storageKey }}`, `PurposeUIProvider` SHALL apply the choice stored under `storageKey` to `<html>`: light sets `data-theme` to the palette, dark sets it to `<palette>-dark`, and system removes the attribute. A missing, invalid or unreadable value SHALL count as system.

#### Scenario: Stored dark choice

- **WHEN** storage holds `dark` and an app starts with the palette `ocean`
- **THEN** `<html>` has `data-theme="ocean-dark"`, with no settings menu on the page

#### Scenario: No stored choice

- **WHEN** storage holds nothing under the key
- **THEN** `<html>` has no `data-theme`, and `prefers-color-scheme` decides

#### Scenario: Palette changes

- **WHEN** the stored choice is `dark` and the app changes `palette` from `ocean` to `ember`
- **THEN** `<html>` has `data-theme="ember-dark"`

### Requirement: Server rendering keeps the scheme set before hydration

`PurposeUIProvider` SHALL render on a server without browser APIs. During hydration it SHALL NOT replace a `data-theme` that already matches the stored choice, and SHALL cause no hydration mismatch.

#### Scenario: Hydrating a dark page

- **WHEN** `theme-init.js` set `data-theme="ocean-dark"` from a stored `dark` choice and React hydrates the page
- **THEN** `data-theme` never takes another value and React reports no mismatch

### Requirement: useColorScheme reads and changes the choice

`useColorScheme` SHALL return the current scheme (`light`, `dark` or `system`) and a setter that stores and applies a new one. All users of the hook under the provider SHALL show the same value. When no provider above has `colorScheme`, the hook SHALL throw an error that names `PurposeUIProvider` and `colorScheme`.

#### Scenario: Two controls

- **WHEN** a page has two controls that use the hook and the visitor picks dark in one
- **THEN** both show dark and `<html>` has the palette's dark theme

#### Scenario: Another tab

- **WHEN** the visitor picks dark in a second tab
- **THEN** the first tab shows and applies dark

#### Scenario: Blocked storage

- **WHEN** browser storage throws and the visitor picks dark
- **THEN** dark applies to the current page and no error reaches the app

#### Scenario: No colour scheme settings

- **WHEN** a component calls the hook under a provider without `colorScheme`
- **THEN** rendering throws an error that names `PurposeUIProvider` and `colorScheme`
