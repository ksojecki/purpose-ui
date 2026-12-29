# Proposal

## Why

An app sets up the library in several places: `IconProvider` for icons, `ReactRouterProvider` for links, and a palette name and storage key on each `ColorSchemeOptions`. `IconProvider` is not released yet, so one root provider added now spares apps a second change to their root.

## What Changes

- New subpath `@ksojecki/purpose-ui/provider` with `PurposeUIProvider`. It takes `icons` (required), `router` and `colorScheme` (both optional).
- New export `reactRouter` from `@ksojecki/purpose-ui/react-router`, the value an app passes as `router`.
- New hook `useColorScheme` in `provider`. It returns the visitor's light, dark or system choice and a setter, so an app can build its own control.
- `ColorSchemeOptions` can take its palette and storage key from the provider. Both props become optional; an app that passes them sees no change.
- `theme-init.js` accepts `data-palette`. With it, the script applies a stored light or dark choice before first paint. Today it reads only custom themes, so `ColorSchemeOptions` apps must write their own script.
- The error for a missing icon set names `PurposeUIProvider`. The setup docs use it too.

`IconProvider` and `ReactRouterProvider` stay. Apps use them to change icons or links in one part of the page.

The public API grows and nothing breaks, so the release needs a minor bump.

## Capabilities

### New Capabilities

- `ui-provider`: the root provider that supplies an app's icons, router and colour scheme to the components.

### Modified Capabilities

- `ui-icons`: the missing-set error names `PurposeUIProvider`.
- `ui-release`: the install docs name `PurposeUIProvider` as the setup for icons and React Router.
- `ui-theming`: `ColorSchemeOptions` can use the provider's settings, and `theme-init.js` applies a stored light or dark choice.

## Impact

- Code: new `src/provider/`, a small module split in `src/internal/theming/`, and edits to `ColorSchemeOptions`, `ReactRouterProvider`, `Icon` and `theme-init.js`.
- Package: one new export and build entry. No dependency changes. The provider adds no `culori`, `react-icons` or `react-router` code to an app that does not import them itself.
- Docs site: its client and server entries switch to `PurposeUIProvider`. It keeps its own theme menu, which also handles custom themes and the Tactile style.
- Consumers: web-projects, web-platform and transport_map can add `PurposeUIProvider` in the same upgrade that brings the required icon set. That work belongs in a change in the `ksojecki` store.
