## Why

`@ksojecki/ui` ships only to GitHub Packages, which is private and needs a token, so nobody outside the owner's repositories can install it, and its name says nothing about what it does. The owner wants stable releases public on npmjs as an open-source package under a descriptive name, while web-projects keeps getting early builds of in-progress work from the private registry before that work reaches a public release.

## What Changes

- **BREAKING**: rename the package from `@ksojecki/ui` to `@ksojecki/purpose-ui`, after its semantic `purpose` props. Import paths change (`@ksojecki/ui/forms` → `@ksojecki/purpose-ui/forms`); exports, components and props do not. The old name is deprecated on GitHub Packages and never published to npmjs. The repository is renamed to `ksojecki/purpose-ui` to match (GitHub redirects the old URL).
- Add a long-lived `next` integration branch. Feature PRs target `next`; `main` only receives promotion PRs from `next` and hotfixes.
- Pushes to `next` that carry unreleased changesets publish a dev prerelease (`<next-version>-next.<timestamp>`) to GitHub Packages under the `next` dist-tag. Dev builds never reach npmjs.
- Stable releases move from manual `v*` tags to Changesets: merging the "Version packages" PR on `main` publishes the version to npmjs (`latest`, with provenance) and mirrors the same tarball to GitHub Packages, then tags `v<version>` and creates a GitHub release.
- After every push to `main` (promotion, stable release, hotfix), `main` is merged back into `next` so dev versions always sort above the latest stable version.
- **BREAKING** (release process only): the `v*` tag trigger and `publishConfig.registry` are removed; maintainers release through the Version packages PR instead of pushing tags.
- README (the npmjs package page) documents only the public npmjs install, usage and documentation links; CONTRIBUTING.md documents the internal GitHub Packages channel and the release process.
- Semver: the components' public API does not change, but the rename changes every import path, so the first release under the new name is a minor bump (`0.2.0`; the package is pre-1.0). It is the first version on npmjs.

## Capabilities

### New Capabilities

- `ui-release`: the package's public name, how it versions and publishes its stable and dev channels, which registry each channel uses, and how consumers choose a channel.

### Modified Capabilities

None.

## Impact

- `ksojecki/ui`: `package.json` (`name`, `publishConfig`, `@changesets/cli`, `changeset` script), `pnpm-workspace.yaml` (root package added so Changesets can version it), new `.changeset/`, `vite.config.mts` (library name), `@module` JSDoc tags in `src/*/index.ts`, `src/ui.spec.tsx`, `docs/` (workspace dependency, every example import, guides), `styles/` comments, `README.md`, new `CONTRIBUTING.md`, `AGENTS.md`, `docs/AGENTS.md`, `.github/workflows/release.yml` (replaced), new `.github/workflows/release-next.yml`, `ci.yml` (run on `next`), and `repository.url` plus repository links for the new repository name.
- GitHub settings (owner): rename the repository to `ksojecki/purpose-ui`, `next` branch with the same protection as `main`, default PR base `next`, environments `npm` (main only) and `github-packages` (main and next), and Actions read access for web-projects on the new `@ksojecki/purpose-ui` package.
- npmjs (owner): an npm account or organisation that owns the `@ksojecki` scope and a trusted publisher entry for `ksojecki/purpose-ui` → `release.yml` → environment `npm`.
- Consumers: web-projects (about 140 files: dependencies, imports, `minimumReleaseAgeExclude`, the `check:ui` script and UI skills) switches to `@ksojecki/purpose-ui` dev builds in a follow-up PR there, keeping its `@ksojecki` → GitHub Packages mapping. sojecki.pl updates the package name and clone URL in its UI kit page and `build-ui.sh`; `/ui/` keeps its path and keeps building docs from `main`. Projects outside web-projects install `@ksojecki/purpose-ui` from npmjs with no registry config.
