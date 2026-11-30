# ui-release Specification

## Purpose

Defines the public name of the component library, how it publishes a public stable channel on npmjs and an internal dev channel on GitHub Packages, and how consumers pick one.

## Requirements

### Requirement: Package is named @ksojecki/purpose-ui

The library SHALL be published as `@ksojecki/purpose-ui` on both registries, with the same export subpaths as before (`/actions`, `/data`, `/feedback`, `/forms`, `/icons`, `/layout`, `/navigation`, `/overlays`, `/typography`, `/theme.css`, `/themes/*.css`, `/styles/*.css`).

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

A stable version SHALL be published only for a `main` commit produced by merging the Version packages PR. A version with a prerelease identifier SHALL never be published to npmjs.

#### Scenario: Version packages PR merges

- **WHEN** the Version packages PR merges into `main`
- **THEN** the release workflow publishes the new version to npmjs, tags the commit `v<version>` and creates a GitHub release with the changelog entry

#### Scenario: Version bumped outside the Version packages PR

- **WHEN** a `main` commit that did not come from the Version packages PR carries a version not yet on npmjs
- **THEN** the release workflow publishes nothing

#### Scenario: Prerelease reaches the npm publish step

- **WHEN** the npm publish job runs with a `package.json` version that contains a prerelease identifier
- **THEN** the job fails before publishing

#### Scenario: Publish attempted from another branch

- **WHEN** the npm publish job runs for a ref other than `main`
- **THEN** the `npm` environment rejects the job and nothing is published

### Requirement: Stable releases are mirrored to the internal registry

Every stable version on npmjs SHALL also be on GitHub Packages under the `latest` dist-tag, with the identical tarball, so internal consumers can install stable versions without changing registries. Re-running the release workflow SHALL complete a missing mirror even when npmjs already has the version.

#### Scenario: Internal consumer installs a stable version

- **WHEN** a project mapped to GitHub Packages for `@ksojecki` installs `@ksojecki/purpose-ui@<stable-version>`
- **THEN** the install resolves from npm.pkg.github.com and the tarball integrity matches npmjs

#### Scenario: Mirror failed on the first run

- **WHEN** npmjs has a stable version that GitHub Packages lacks and the release workflow is re-run
- **THEN** the workflow publishes the npmjs tarball to GitHub Packages and skips npmjs

### Requirement: Dev builds publish from next to the internal registry only

Pushes to `next` that leave unreleased changesets SHALL publish a prerelease of the latest pushed commit to GitHub Packages under the `next` dist-tag. A queued push MAY be superseded by a later one. Dev builds SHALL NOT be published to npmjs.

#### Scenario: Feature PR merges into next

- **WHEN** a PR with a changeset merges into `next`
- **THEN** GitHub Packages gets a new `@ksojecki/purpose-ui` prerelease and the `next` dist-tag points at it

#### Scenario: Several pushes in quick succession

- **WHEN** three pushes reach `next` while a dev build is running
- **THEN** after the running build, only the last push publishes, and that build contains the other two

#### Scenario: Re-run of an older push

- **WHEN** a `release-next` run is re-run after `next` has moved past its commit
- **THEN** it builds the current tip of `next`, so the `next` tag never moves back to older code, and publishes nothing when that tip is already the published `next` build

#### Scenario: Push without changesets

- **WHEN** a push to `next` leaves no changeset files
- **THEN** the dev publish job exits without publishing

#### Scenario: npmjs stays stable-only

- **WHEN** any dev build is published
- **THEN** `npm view @ksojecki/purpose-ui versions --registry https://registry.npmjs.org` lists no prerelease versions

### Requirement: Dev versions are ordered and traceable

A dev version SHALL have the form `<next-stable-version>-next.<UTC timestamp YYYYMMDDHHMMSS>`, where the next stable version is computed from the pending changesets. Each dev version SHALL sort above the current `next` dist-tag, and the published package SHALL record the commit it was built from.

#### Scenario: Two dev builds

- **WHEN** two pushes to `next` publish dev builds
- **THEN** the later build has the higher semver version

#### Scenario: Pending bump drops after a revert

- **WHEN** reverting a changeset makes the computed version sort below the current `next` dist-tag
- **THEN** the dev publish job fails with a message to restore the larger bump, and publishes nothing

#### Scenario: Trace a dev build

- **WHEN** a consumer runs `npm view @ksojecki/purpose-ui@<dev-version> gitHead` against GitHub Packages
- **THEN** it returns the `next` commit the build came from

### Requirement: next always contains main

Dev builds SHALL be published only when `main` is an ancestor of the `next` commit, so a dev version never sorts below, or lacks fixes from, the latest stable release.

#### Scenario: Hotfix released from main

- **WHEN** a stable version is released from `main` and `next` has not yet merged `main`
- **THEN** the dev publish job fails with a message to merge `main` into `next`, and publishes after that merge

### Requirement: Consumers choose a channel by registry mapping

A consumer SHALL select the internal channel by mapping the `@ksojecki` scope to `https://npm.pkg.github.com` with a read token, and the public channel by having no mapping.

#### Scenario: web-projects uses the internal channel

- **WHEN** web-projects installs with its `.npmrc` mapping `@ksojecki` to GitHub Packages and pins a `-next.` version
- **THEN** pnpm resolves that dev build from GitHub Packages

#### Scenario: External project uses the public channel

- **WHEN** a project outside web-projects pins a stable version with no `.npmrc` mapping
- **THEN** it resolves from npmjs and never asks for a GitHub token
