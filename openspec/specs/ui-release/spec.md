# ui-release Specification

## Purpose

Defines the public name of the component library, how it publishes stable releases on npmjs, and how consumers install them.

## Requirements

### Requirement: Package is named @ksojecki/purpose-ui

The library SHALL be published as `@ksojecki/purpose-ui` on npmjs, with the same export subpaths as before (`/actions`, `/data`, `/feedback`, `/forms`, `/icons`, `/layout`, `/navigation`, `/overlays`, `/typography`, `/theme.css`, `/themes/*.css`, `/styles/*.css`).

#### Scenario: Import a component group

- **WHEN** a consumer imports `Button` from `@ksojecki/purpose-ui/actions`
- **THEN** it resolves to the same component that `@ksojecki/ui/actions` exported in `0.1.1`

#### Scenario: Old name on the internal registry

- **WHEN** a consumer installs `@ksojecki/ui` from GitHub Packages after the rename
- **THEN** npm prints a deprecation message naming `@ksojecki/purpose-ui`, and no version newer than `0.1.1` exists under the old name

#### Scenario: Old name on npmjs

- **WHEN** anyone runs `npm view @ksojecki/ui --registry https://registry.npmjs.org`
- **THEN** no package is found

### Requirement: Stable releases are public on npmjs

Every stable version SHALL be published to the public npmjs registry under the `latest` dist-tag, with npm provenance, and installable without authentication or registry configuration.

#### Scenario: Install the public release

- **WHEN** a project with no `@ksojecki` registry mapping runs `npm install @ksojecki/purpose-ui`
- **THEN** npm resolves the latest stable version from registry.npmjs.org without a token

#### Scenario: Provenance is attached

- **WHEN** a stable version is published to npmjs
- **THEN** its npmjs page shows a provenance statement linking the `ksojecki/purpose-ui` commit and workflow run that built it

### Requirement: Stable releases come only from a merged Version packages PR

A stable version SHALL be published only for a `main` commit produced by merging the Version packages PR. The stable publish job SHALL never publish a version with a prerelease identifier and SHALL never run for a ref other than `main`.

#### Scenario: Version packages PR merges

- **WHEN** the Version packages PR merges into `main`
- **THEN** the release workflow publishes the new version to npmjs, tags the commit `v<version>` and creates a GitHub release with the changelog entry

#### Scenario: Version bumped outside the Version packages PR

- **WHEN** a `main` commit that did not come from the Version packages PR carries a version not yet on npmjs
- **THEN** the release workflow publishes nothing

#### Scenario: A later push finishes a missed release

- **WHEN** a `main` push finds that the current version was set by a merged Version packages PR, is not on npmjs, and only `.github/` or `openspec/` changed since that merge
- **THEN** the release workflow publishes that version and tags the Version packages merge commit `v<version>`

#### Scenario: A missed release after other changes

- **WHEN** a `main` push finds a Version packages version not on npmjs, and files outside `.github/` and `openspec/` changed since its merge
- **THEN** the release workflow fails without publishing or creating a GitHub release, and names the merge commit to publish from

#### Scenario: Prerelease reaches the stable publish step

- **WHEN** the stable publish job runs with a `package.json` version that contains a prerelease identifier
- **THEN** the job fails before publishing

#### Scenario: Stable publish attempted from another branch

- **WHEN** the stable publish job runs for a ref other than `main`
- **THEN** the job fails before publishing and nothing is published under `latest`

### Requirement: Consumers install stable releases without configuration

Stable releases SHALL install from npmjs without a token or registry mapping. The package SHALL publish no prerelease versions and no `next` dist-tag.

#### Scenario: Install without a token

- **WHEN** a project with no `.npmrc` runs `npm install @ksojecki/purpose-ui`
- **THEN** npm installs the latest stable version from registry.npmjs.org

#### Scenario: web-projects installs without a token

- **WHEN** web-projects runs a frozen install from an empty store with no `NODE_AUTH_TOKEN`
- **THEN** every `@ksojecki/purpose-ui` tarball resolves from registry.npmjs.org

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

### Requirement: recharts is an optional peer dependency

The published package SHALL declare `recharts` ^3.11.3 as an optional peer dependency. Only the `charts` subpath SHALL import it, and `charts` SHALL NOT import `react-router`. The install docs SHALL say that `charts` needs `recharts`.

#### Scenario: App without charts

- **WHEN** an app installs the package without `recharts` and imports only other subpaths
- **THEN** the package manager reports no missing peer, does not install `recharts`, and the app builds

#### Scenario: App with charts

- **WHEN** an app installs `recharts` and renders `LineChart`
- **THEN** the app builds and the chart renders without console errors

#### Scenario: Charts without recharts

- **WHEN** an app imports from `charts` without installing `recharts`
- **THEN** the build fails on the unresolved `recharts` import, and the install docs had told the developer to install it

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

### Requirement: Provider subpath adds no optional library

The package SHALL export `PurposeUIProvider` from the `provider` subpath. Importing it SHALL NOT add `culori`, `react-icons` or `react-router` to an app's bundle, and its code and type declarations SHALL NOT import an optional peer.

#### Scenario: App without optional peers

- **WHEN** an app without `react-icons` and `react-router` installed passes its own icon set to `PurposeUIProvider`
- **THEN** the app type-checks and builds, and its bundle contains no `culori`
