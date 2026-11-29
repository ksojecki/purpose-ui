# Spec Delta

## Purpose

Defines how `@ksojecki/ui` publishes a public stable channel on npmjs and an internal dev channel on GitHub Packages, and how consumers pick one.

## ADDED Requirements

### Requirement: Stable releases are public on npmjs

Every stable version of `@ksojecki/ui` SHALL be published to the public npmjs registry under the `latest` dist-tag, with npm provenance, and installable without authentication or registry configuration.

#### Scenario: Install the public release

- **WHEN** a project with no `@ksojecki` registry mapping runs `npm install @ksojecki/ui`
- **THEN** npm resolves the latest stable version from registry.npmjs.org without a token

#### Scenario: Provenance is attached

- **WHEN** a stable version is published to npmjs
- **THEN** its npmjs page shows a provenance statement linking the `ksojecki/ui` commit and workflow run that built it

### Requirement: Stable releases come only from main

A stable version SHALL be published only from a commit on `main`, and only through the release workflow after the Version packages PR merges. A version with a prerelease identifier SHALL never be published to npmjs.

#### Scenario: Version packages PR merges

- **WHEN** the Version packages PR merges into `main`
- **THEN** the release workflow publishes the new version to npmjs, tags the commit `v<version>` and creates a GitHub release with the changelog entry

#### Scenario: Prerelease reaches the npm publish step

- **WHEN** the npm publish job runs with a `package.json` version that contains a prerelease identifier
- **THEN** the job fails before publishing

#### Scenario: Publish attempted from another branch

- **WHEN** the npm publish job runs for a ref other than `main`
- **THEN** the `npm` environment rejects the job and nothing is published

### Requirement: Stable releases are mirrored to the internal registry

Every stable version published to npmjs SHALL also be published, with identical contents and version, to GitHub Packages under the `latest` dist-tag, so internal consumers can install stable versions without changing registries.

#### Scenario: Internal consumer installs a stable version

- **WHEN** a project mapped to GitHub Packages for `@ksojecki` installs `@ksojecki/ui@<stable-version>`
- **THEN** the install resolves from npm.pkg.github.com and the tarball contents match the npmjs tarball

### Requirement: Dev builds publish from next to the internal registry only

Every push to `next` that has unreleased changesets SHALL publish a prerelease to GitHub Packages under the `next` dist-tag. Dev builds SHALL NOT be published to npmjs. A push with no unreleased changesets SHALL publish nothing.

#### Scenario: Feature PR merges into next

- **WHEN** a PR with a changeset merges into `next`
- **THEN** GitHub Packages gets a new `@ksojecki/ui` prerelease and the `next` dist-tag points at it

#### Scenario: Push without changesets

- **WHEN** a push to `next` leaves no unreleased changesets
- **THEN** the dev publish job exits without publishing

#### Scenario: npmjs stays stable-only

- **WHEN** any dev build is published
- **THEN** `npm view @ksojecki/ui versions --registry https://registry.npmjs.org` lists no prerelease versions

### Requirement: Dev versions are ordered and traceable

A dev version SHALL have the form `<next-stable-version>-next.<UTC timestamp YYYYMMDDHHMMSS>`, where the next stable version is computed from the pending changesets, so newer builds sort higher under semver. The published package SHALL record the commit it was built from.

#### Scenario: Two dev builds

- **WHEN** two pushes to `next` publish dev builds
- **THEN** the later build has the higher semver version

#### Scenario: Trace a dev build

- **WHEN** a consumer runs `npm view @ksojecki/ui@<dev-version> gitHead` against GitHub Packages
- **THEN** it returns the `next` commit the build came from

### Requirement: next always contains main

Dev builds SHALL be published only when `main` is an ancestor of the `next` commit, so a dev version never sorts below, or lacks fixes from, the latest stable release.

#### Scenario: Hotfix released from main

- **WHEN** a stable version is released from `main` and `next` has not yet merged `main`
- **THEN** the dev publish job fails with a message to merge `main` into `next`, and publishes after that merge

### Requirement: Consumers choose a channel by registry mapping

The package name SHALL be `@ksojecki/ui` on both registries. A consumer SHALL select the internal channel by mapping the `@ksojecki` scope to `https://npm.pkg.github.com` with a read token, and the public channel by having no mapping.

#### Scenario: web-projects uses the internal channel

- **WHEN** web-projects installs with its `.npmrc` mapping `@ksojecki` to GitHub Packages and pins a `-next.` version
- **THEN** pnpm resolves that dev build from GitHub Packages

#### Scenario: External project uses the public channel

- **WHEN** a project outside web-projects pins a stable version with no `.npmrc` mapping
- **THEN** it resolves from npmjs and never asks for a GitHub token
