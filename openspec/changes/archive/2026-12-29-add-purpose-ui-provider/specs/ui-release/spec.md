# Spec Delta

## ADDED Requirements

### Requirement: Provider subpath adds no optional library

The package SHALL export `PurposeUIProvider` from the `provider` subpath. Importing it SHALL NOT add `culori`, `react-icons` or `react-router` to an app's bundle, and its code and type declarations SHALL NOT import an optional peer.

#### Scenario: App without optional peers

- **WHEN** an app without `react-icons` and `react-router` installed passes its own icon set to `PurposeUIProvider`
- **THEN** the app type-checks and builds, and its bundle contains no `culori`

## MODIFIED Requirements

### Requirement: react-router is an optional peer dependency

The published package SHALL declare `react-router` ^8 as an optional peer dependency and `react`, `react-dom`, `daisyui` and `tailwindcss` as required peers. Only the `react-router` subpath SHALL import `react-router`, in its code or its type declarations. The install docs SHALL say that apps on React Router pass `reactRouter` from that subpath to `PurposeUIProvider`, or use `ReactRouterProvider`, and that other apps need neither.

#### Scenario: App without routing

- **WHEN** an app installs the package without `react-router`, supplies an icon set, and imports from any subpath whose optional peer it has installed
- **THEN** the package manager reports no missing peer, does not install `react-router`, and the app type-checks, builds and renders without errors

#### Scenario: App with navigation

- **WHEN** an app installs `react-router` and renders `Link` from `navigation` inside a router and `ReactRouterProvider`
- **THEN** the app builds, the link has the route's `href`, and clicking it navigates

#### Scenario: Router subpath without react-router

- **WHEN** an app imports from `@ksojecki/purpose-ui/react-router` without installing `react-router`
- **THEN** the build fails on the unresolved `react-router` import, and the install docs had told the developer to install it for this subpath

### Requirement: react-icons is an optional peer dependency

The published package SHALL declare `react-icons` ^5.7.0 as an optional peer dependency. Only the `tabler-icons` subpath SHALL import it, in its code or its type declarations. The install docs SHALL say that every app needs an icon set, passed to `PurposeUIProvider`, and that `tabler-icons` needs `react-icons`.

#### Scenario: App with its own icons

- **WHEN** an app installs the package without `react-icons` and passes its own set to `PurposeUIProvider`
- **THEN** the package manager reports no missing peer, does not install `react-icons`, and the app type-checks and builds

#### Scenario: App with the Tabler set

- **WHEN** an app installs `react-icons` and passes `tablerIcons` to `PurposeUIProvider`
- **THEN** the app builds, and its bundle contains only the Tabler icons in the set and those the app imports itself

#### Scenario: Tabler subpath without react-icons

- **WHEN** an app imports from `@ksojecki/purpose-ui/tabler-icons` without installing `react-icons`
- **THEN** the build fails on the unresolved `react-icons` import, and the install docs had told the developer to install it
