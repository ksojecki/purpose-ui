# ui-release Specification

## Purpose

Defines the public name of the component library, how it publishes a stable channel and a dev channel on npmjs, and how consumers pick one.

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

#### Scenario: Prerelease reaches the stable publish step

- **WHEN** the stable publish job runs with a `package.json` version that contains a prerelease identifier
- **THEN** the job fails before publishing

#### Scenario: Stable publish attempted from another branch

- **WHEN** the stable publish job runs for a ref other than `main`
- **THEN** the job fails before publishing and nothing is published under `latest`

### Requirement: Dev builds publish from next to npmjs under the next tag

Pushes to `next` that leave unreleased changesets SHALL publish a prerelease of the latest pushed commit to npmjs under the `next` dist-tag, with provenance. A queued push MAY be superseded by a later one. A dev build SHALL never move the `latest` dist-tag.

#### Scenario: Feature PR merges into next

- **WHEN** a PR with a changeset merges into `next`
- **THEN** npmjs gets a new `@ksojecki/purpose-ui` prerelease, the `next` dist-tag points at it and `latest` is unchanged

#### Scenario: Several pushes in quick succession

- **WHEN** three pushes reach `next` while a dev build is running
- **THEN** after the running build, only the last push publishes, and that build contains the other two

#### Scenario: Re-run of an older push

- **WHEN** a dev build run is re-run after `next` has moved past its commit
- **THEN** it publishes nothing, because npm provenance names the run's own commit, and it starts a release run for the current tip of `next`, so a queued run for the tip that it replaced is not lost and the `next` tag never moves back to older code

#### Scenario: Push without changesets

- **WHEN** a push to `next` leaves no changeset files
- **THEN** the dev publish job exits without publishing

#### Scenario: Stable version reaches the dev publish step

- **WHEN** the dev publish job computes a version without a prerelease identifier
- **THEN** the job fails before publishing

### Requirement: Dev versions are ordered and traceable

A dev version SHALL have the form `<next-stable-version>-next.<UTC timestamp YYYYMMDDHHMMSS>`, where the next stable version is computed from the pending changesets. Each dev version SHALL sort above the current `next` dist-tag, and the published package SHALL record the commit it was built from.

#### Scenario: Two dev builds

- **WHEN** two pushes to `next` publish dev builds
- **THEN** the later build has the higher semver version

#### Scenario: Pending bump drops after a revert

- **WHEN** reverting a changeset makes the computed version sort below the current `next` dist-tag
- **THEN** the dev publish job fails with a message to restore the larger bump, and publishes nothing

#### Scenario: Trace a dev build

- **WHEN** a consumer runs `npm view @ksojecki/purpose-ui@<dev-version> gitHead --registry https://registry.npmjs.org`
- **THEN** it returns the `next` commit the build came from, and the version's npmjs page shows a provenance statement for that commit

#### Scenario: Next major

- **WHEN** `next` carries a `major` changeset on top of stable `1.4.2`
- **THEN** dev builds are published as `2.0.0-next.<timestamp>` while `latest` stays on `1.4.2`

### Requirement: next always contains main

Dev builds SHALL be published only when `main` is an ancestor of the `next` commit, so a dev version never sorts below, or lacks fixes from, the latest stable release.

#### Scenario: Hotfix released from main

- **WHEN** a stable version is released from `main` and `next` has not yet merged `main`
- **THEN** the dev publish job fails with a message to merge `main` into `next`, and publishes after that merge

### Requirement: Consumers choose a channel by dist-tag or version

Both channels SHALL install from npmjs without a token or registry mapping. A consumer SHALL get the stable channel from `latest` or a stable version range, and the dev channel only by requesting `next` or an exact `-next.` version.

#### Scenario: Stable range never picks a dev build

- **WHEN** a project depends on `^0.4.0` and `0.5.0-next.<timestamp>` is the newest version on npmjs
- **THEN** the install resolves the newest stable `0.4.x` version

#### Scenario: Dev channel without a token

- **WHEN** a project with no `.npmrc` runs `npm install @ksojecki/purpose-ui@next`
- **THEN** npm installs the current dev build from registry.npmjs.org

#### Scenario: web-projects installs without a token

- **WHEN** web-projects runs a frozen install from an empty store with no `NODE_AUTH_TOKEN`
- **THEN** every `@ksojecki/purpose-ui` tarball resolves from registry.npmjs.org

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
