# Proposal

## Why

An app without `react-router` cannot build with anything from `navigation`, `layout` or `overlays`, because each of those entry points imports it. One app replaced `Tabs` with a segmented control for this reason, although `Tabs` itself uses no router.

## What Changes

- All components in `navigation`, `layout` and `overlays` build and render without `react-router`. Their links are then plain anchors that load the target page.
- New subpath `@ksojecki/purpose-ui/react-router` with one component, `ReactRouterProvider`. Under it, links, active states and `PublicLayout` use React Router as they do today.
- **BREAKING**: an app that uses React Router must wrap its tree in `ReactRouterProvider`. Without it, links reload the page and `PublicLayout` renders no child route. The build and the type check do not report the missing provider.
- `PublicLayout` gets an optional `page` prop for the main content, for apps without a router outlet. `children` keeps its current meaning (extra megamenu items).
- The `to` props use a type owned by the package. It accepts the same strings and path objects as before.

The public API changes. The release needs a minor bump, which this 0.x package uses for breaking changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-navigation`: links work with and without React Router; the `SideNav` drawer closes on a location change in both modes.
- `ui-layout`: `PublicLayout` accepts its main content as `page`.
- `ui-release`: only the `react-router` subpath imports `react-router`.

## Impact

- Code: `Link`, `MenuNavLink`, `Dock`, `Breadcrumbs`, `SideNav`, `Navbar`, `Footer` and `PublicLayout` stop importing `react-router` at runtime. `Menu`, `ConsentBanner` and `ConsentSettings` stop importing its types.
- Package: one new export and build entry. `react-router` stays an optional peer at the same range.
- Docs site: mounts the provider in its client and server entries and gets a page for it.
- Consumers: apps on React Router in web-projects, web-platform and transport_map must add the provider when they upgrade. That work is outside this change and belongs in a change in the `ksojecki` store.
