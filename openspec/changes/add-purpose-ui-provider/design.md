# Design

## Context

See proposal.md for the motivation. Three facts in the code shape the approach:

- `Icon` and the links already read internal contexts (`IconSetContext`, `RouterAdapterContext`), so a root provider can fill both.
- `ColorSchemeOptions` keeps its scheme in local state and applies it in an effect. The stored choice therefore applies only where the menu is mounted, and two menus can disagree.
- `ColorSchemeOptions` imports `COLOR_SCHEMES` from `storedTheme.ts`, which imports the theme generator and `culori`.

## Goals / Non-Goals

**Goals:**

- One place for app-wide settings, with the same behaviour as the narrower providers.
- No cost for libraries the app does not use.

**Non-Goals:**

- Default locale and labels. They touch many components and get their own change.
- Colours or tokens as props. Palettes stay in CSS.
- Custom themes from `useStoredTheme` and the Tactile style. An app that uses `useStoredTheme` omits `colorScheme`, because both set `data-theme`.
- `ToastProvider`. It renders its own region, and apps without toasts should not ship it.

## Decisions

### Own subpath, `provider`

The package has no root export, and the provider spans several groups. In `theming` it would sit next to the generator exports; in `icons` it would be hard to find.

### The app passes the router in

`router` takes a value that the `react-router` subpath exports as `reactRouter`. It is the constant `ReactRouterProvider` uses today. Only that subpath imports `react-router`, so the package stays optional.

The prop's type is exported as `RouterAdapter` but documented as opaque: apps pass `reactRouter` and do not write their own. Supporting other routers would freeze the adapter's shape.

Alternative: `router="react-router"`. The provider would then have to import the library itself.

### The provider composes the existing contexts

`PurposeUIProvider` fills `IconSetContext`, `RouterAdapterContext` and a new `ColorSchemeContext`. It skips a context whose prop is missing, so it does not reset a value from above. `IconProvider` and `ReactRouterProvider` keep their code and remain the way to change one setting for part of a page.

Alternative: remove `IconProvider` before its first release. Part of an app could then change its icons only by repeating the root settings.

### Colour scheme state lives in a small store

A new `src/internal/theming/colorScheme.ts` holds `COLOR_SCHEMES` and `ColorScheme`, with no generator import. `storedTheme.ts` imports them from there, and the `theming` subpath still exports both.

The provider reads the choice with `useSyncExternalStore`, listens for `storage` events, and keeps the last choice in memory in case storage refuses writes. The stored format stays as it is: `light`, `dark`, or no key for system. Existing visitors keep their choice.

### Hydration does not touch a correct theme

The server snapshot is `system`, because the server cannot read storage. An effect that applied the rendered value could remove the `data-theme` that `theme-init.js` set, then add it again. The effect therefore reads the stored value itself when it runs, and writes `data-theme` only if it differs.

### `ColorSchemeOptions` takes both props or neither

The props type is a union: `palette` and `storageKey` together, or neither. With the props it works on its own, through the same store, so it now also follows a choice made in another tab. Without them it uses the provider's store, and throws when there is none.

An app that sets `colorScheme` on the provider and also passes the props gets two owners of `data-theme`. The docs tell apps to drop the props when they add `colorScheme`.

### `data-palette` selects the new mode of `theme-init.js`

A plain `dark` is not a theme entry, and the script needs the palette name to turn it into `ocean-dark`. The attribute supplies the name and keeps existing tags on the old path. A second script file would give apps one more file to copy and keep current.

The palette in the tag repeats the one on the provider. A mismatch shows as a flash on load, so the docs show both next to each other.

## Risks / Trade-offs

- [An app adds the provider but not the script, and a stored dark choice flashes light on load] → The provider page and the Theming guide put the script tag next to `colorScheme`.
- [Two providers set `colorScheme` and both write `<html data-theme>`] → The docs say to set it once, at the root.
- [An app forgets `router` and links reload the page] → The same gap exists today with `ReactRouterProvider`. The setup example for React Router shows the prop.
- [An import added later brings `culori` into every app] → A tree-shaking probe for `PurposeUIProvider` fails the build.

## Migration Plan

1. An app moves its icon set to `PurposeUIProvider` and drops the root `IconProvider`.
2. An app on React Router passes `router={reactRouter}` and drops the root `ReactRouterProvider`.
3. An app with `ColorSchemeOptions` moves `palette` and `storageKey` to `colorScheme`, and loads `theme-init.js` with `data-palette` and the same storage key.

Every step is optional and works on its own. To roll back, an app pins the previous version.
