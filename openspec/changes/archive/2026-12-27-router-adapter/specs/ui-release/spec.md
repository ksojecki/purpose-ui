# Spec Delta

## MODIFIED Requirements

### Requirement: react-router is an optional peer dependency

The published package SHALL declare `react-router` ^8 as an optional peer dependency and `react`, `react-dom`, `daisyui` and `tailwindcss` as required peers. Only the `react-router` subpath SHALL import `react-router`, in its code or its type declarations. The install docs SHALL say that apps on React Router need `ReactRouterProvider` from that subpath and that other apps need neither.

#### Scenario: App without routing

- **WHEN** an app installs the package without `react-router` and imports from any subpath except `react-router` and `charts`
- **THEN** the package manager reports no missing peer, does not install `react-router`, and the app type-checks, builds and renders without errors

#### Scenario: App with navigation

- **WHEN** an app installs `react-router` and renders `Link` from `navigation` inside a router and `ReactRouterProvider`
- **THEN** the app builds, the link has the route's `href`, and clicking it navigates

#### Scenario: Router subpath without react-router

- **WHEN** an app imports from `@ksojecki/purpose-ui/react-router` without installing `react-router`
- **THEN** the build fails on the unresolved `react-router` import, and the install docs had told the developer to install it for this subpath
