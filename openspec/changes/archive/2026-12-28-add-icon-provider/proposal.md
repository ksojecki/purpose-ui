# Proposal

## Why

Components import their icons from `react-icons/tb`, so an app cannot use its own icons for the close button, the search field or the sort arrows. An app with another icon set installs and ships Tabler next to it.

## What Changes

- New `IconProvider` in `@ksojecki/purpose-ui/icons`. It takes a complete set of the 35 icons the components draw.
- New subpath `@ksojecki/purpose-ui/tabler-icons` with `tablerIcons`, the set the components use today. An app can pass it as is, replace some of its icons, or pass a set of its own.
- **BREAKING**: an app must wrap its tree in `IconProvider`. A component that draws a built-in icon throws without it. The type check does not report the missing provider.
- **BREAKING**: `react-icons` changes from a dependency to an optional peer. Only `tabler-icons` imports it, so an app that uses this subpath installs `react-icons` itself.
- **BREAKING**: `@ksojecki/purpose-ui/icons` stops re-exporting the Tabler icons and `IconType`. Apps import them from `react-icons/tb` and `react-icons`.

The public API changes. The release needs a minor bump, which this 0.x package uses for breaking changes.

## Capabilities

### New Capabilities

- `ui-icons`: how an app supplies the icons that components draw, and what a set must contain.

### Modified Capabilities

- `ui-actions`: the default icon of a purpose comes from the app's icon set.
- `ui-release`: `react-icons` becomes an optional peer that only `tabler-icons` imports.

## Impact

- Code: 23 component files and `src/internal/purposeIcons.tsx` stop importing `react-icons`. Component props do not change.
- Size: an app with its own set ships no `react-icons` code. An app on `tablerIcons` ships all 35 icons, 2.7 KB gzipped, even if it renders only a `Button` (1.5 KB today).
- Package: one new export and build entry, one dependency moved to optional peers.
- Docs site: mounts the provider in its client and server entries. Its 8 app files and 16 examples that import icons from the package switch to `react-icons/tb`.
- Consumers: apps in web-projects, web-platform and transport_map must add the provider, install `react-icons` and change their icon imports when they upgrade. That work is outside this change and belongs in a change in the `ksojecki` store.
