## Why

`@ksojecki/ui` ships only to GitHub Packages, which is private and needs a token, so nobody outside the owner's repositories can install it. The owner wants stable releases public on npmjs as an open-source package, while web-projects keeps getting early builds of in-progress work from the private registry before that work reaches a public release.

## What Changes

- Add a long-lived `next` integration branch. Feature PRs target `next`; `main` only receives promotion PRs from `next` and hotfixes.
- Every push to `next` that carries unreleased changesets publishes a dev prerelease (`<next-version>-next.<timestamp>`) to GitHub Packages under the `next` dist-tag. Dev builds never reach npmjs.
- Stable releases move from manual `v*` tags to Changesets: merging the "Version packages" PR on `main` publishes the version to npmjs (`latest`, with provenance) and mirrors the same version to GitHub Packages, then tags `v<version>` and creates a GitHub release.
- After each stable release, `main` is merged back into `next` so dev versions always sort above the latest stable version.
- **BREAKING** (release process only): the `v*` tag trigger and `publishConfig.registry` are removed; maintainers release through the Version packages PR instead of pushing tags.
- README documents both install paths: public npmjs (no `.npmrc`, no token) and the internal GitHub Packages channel for owner repositories.
- Public API of the package does not change. This change needs no package version bump on its own (empty changeset); the first npmjs release carries whatever version the next Version packages PR produces.

## Capabilities

### New Capabilities

- `ui-release`: how `@ksojecki/ui` versions and publishes its stable and dev channels, which registry each channel uses, and how consumers choose a channel.

### Modified Capabilities

None.

## Impact

- `ksojecki/ui`: `.github/workflows/release.yml` (replaced), new `.github/workflows/release-next.yml`, `ci.yml` (run on `next`), `package.json` (`publishConfig`, `@changesets/cli` devDependency, `changeset` script), new `.changeset/`, `README.md`, `AGENTS.md`.
- GitHub settings (owner): `next` branch with the same protection as `main`, default PR base `next`, environments `npm` (main only) and `github-packages` (main and next).
- npmjs (owner): an npm account or organisation that owns the `@ksojecki` scope and a trusted publisher entry for `ksojecki/ui` → `release.yml` → environment `npm`.
- Consumers: web-projects keeps `@ksojecki:registry=https://npm.pkg.github.com` and moves to `next` prereleases (follow-up PR there). Projects outside web-projects install from npmjs with no registry config. sojecki.pl builds docs from `main`, so `/ui/` keeps showing the public release.
