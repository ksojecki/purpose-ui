## ADDED Requirements

### Requirement: react-router is an optional peer dependency

The published package SHALL declare `react-router` ^8 as an optional peer dependency and `react`, `react-dom`, `daisyui` and `tailwindcss` as required peers. The `actions`, `data`, `feedback`, `forms`, `icons`, `typography` and `theme-generator` subpaths SHALL NOT import `react-router`. The install docs SHALL say that `layout`, `navigation` and `overlays` need it.

#### Scenario: App without routing

- **WHEN** an app installs the package without `react-router` and imports only `actions`, `data`, `feedback`, `forms`, `icons` or `typography`
- **THEN** the package manager reports no missing peer, does not install `react-router`, and the app builds and renders without errors

#### Scenario: App with navigation

- **WHEN** an app installs `react-router` and renders `Link` from `navigation` inside a router
- **THEN** the app builds, the link has the route's `href`, and clicking it navigates

#### Scenario: Router subpath without react-router

- **WHEN** an app imports from `layout`, `navigation` or `overlays` without installing `react-router`
- **THEN** the build fails on the unresolved `react-router` import, and the install docs had told the developer to install it for these subpaths
