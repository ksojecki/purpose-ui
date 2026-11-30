# Design

## Context

- `release.yml` publishes on a pushed `v*` tag that must sit on `main` and match `package.json`. It writes a GitHub Packages token to a temporary npmrc and runs `npm publish` (`--tag next` for prerelease tags). `package.json` pins `publishConfig.registry` to `https://npm.pkg.github.com`.
- The repository is public and MIT licensed. The GitHub Packages package is private; web-projects reads it through Actions access and `NODE_AUTH_TOKEN`, and its `.npmrc` maps `@ksojecki` to GitHub Packages. It pins `@ksojecki/ui` exactly (`0.1.1`) in six packages and exempts it from pnpm's `minimumReleaseAge`.
- Neither `@ksojecki/ui` nor `@ksojecki/purpose-ui` exists on npmjs, and the `@ksojecki` scope must be owned by an npm user or organisation named `ksojecki` before the first publish. GitHub Packages only accepts packages under the owner's scope, `@ksojecki/*`.
- `pnpm-workspace.yaml` lists only `docs` (the private `@ksojecki/ui-docs` site). The library is the root package, which Changesets does not see unless the workspace includes it: `changeset version` fails with `mapGetOrThrow` for a changeset naming the root package, and succeeds once `.` is listed.
- ui has no versioning tool; web-projects already uses Changesets.

## Goals / Non-Goals

**Goals:**

- One package name on two registries, chosen per consumer by scope mapping (see specs/ui-release).
- No long-lived npm token: npmjs publishes through trusted publishing (OIDC) from one workflow and environment.
- Dev builds need no manual version edits and no commits back to `next`.

**Non-Goals:**

- Hiding dev source code. `next` lives in the public repository; only the built dev packages are private.
- Renaming the sojecki.pl `/ui/` path.
- A preview of the `next` docs on sojecki.pl.
- Automatic dependency bump PRs from ui into web-projects (Dependabot covers it).
- Moving the package into `ksojecki/web-platform`; the same workflows move with it.

## Decisions

### Name: `@ksojecki/purpose-ui`

Chosen by the owner over keeping `@ksojecki/ui` (generic) and an unscoped `purpose-ui` (would need a different internal name, because GitHub Packages requires the `@ksojecki` scope, and an npm alias in web-projects). The scoped name keeps one name on both channels. The rename ships in the same release as the npmjs launch so the public registry never carries the old name. On GitHub Packages, `npm deprecate @ksojecki/ui "Renamed to @ksojecki/purpose-ui"` marks the old package; existing `0.1.1` installs keep working.

The repository is renamed to `ksojecki/purpose-ui` by the owner (Devin's token has no admin rights) before the first npmjs publish, so provenance and the trusted publisher record the final repository name. GitHub redirects git and web URLs from `ksojecki/ui`, so sojecki.pl builds and existing links keep working until they are updated.

### Branch model: `next` integration branch, `main` stable

Feature PRs target `next` (set as the default PR base). Promotion is a PR from `next` to `main`, **squash-merged** because the `main` ruleset requires linear history. The squash commit is not on `next`, so the `main` → `next` back-merge PR, merged with a merge commit, restores ancestry; until it lands, dev builds fail the ancestor check. It must land before the Version packages PR: otherwise the merge base predates the squash commit, the changeset files that Version packages deleted look unchanged on `main`, and the back-merge keeps them on `next`. Hotfixes go straight to `main` with a changeset; after the stable release a `main` → `next` PR brings them back.

Alternative: trunk on `main` with prerelease tags (the current `--tag next` path). Rejected: unreleased work would sit on `main`, which also feeds sojecki.pl docs and every stable release.

### Versioning: Changesets, snapshot versions for dev

Add `.` to `pnpm-workspace.yaml` packages, add `@changesets/cli`, and create `.changeset/config.json`:

```json
{
  "changelog": "@changesets/cli/changelog",
  "access": "public",
  "baseBranch": "main",
  "privatePackages": { "version": false, "tag": false },
  "snapshot": { "useCalculatedVersion": true, "prereleaseTemplate": "{tag}.{datetime}" }
}
```

`privatePackages.version: false` keeps the docs site out of version bumps.

- Dev: CI runs `changeset version --snapshot next` in the workspace only (nothing is committed), which yields e.g. `0.2.0-next.20261129115611`, then publishes. Changeset files stay on `next` until promotion.
- Stable: on `main`, `changesets/action` opens the "Version packages" PR from branch `changeset-release/main` (bumps `package.json`, writes `CHANGELOG.md`, deletes the consumed changesets).

Alternative: Changesets pre mode (`changeset pre enter next`). Rejected: it commits `pre.json` and bumped versions to `next`, which must be undone before every promotion and conflicts on back-merge. Alternative: run-number versions computed in the workflow. Rejected: they do not reflect the semver bump of the pending changes.

### Registry is chosen by the workflow, not by `package.json`

Remove `publishConfig.registry`; set `publishConfig.access: public`. Each publish step passes `--registry` explicitly and uses its own temporary npmrc, so a misconfigured step cannot fall back to the wrong registry.

| Channel       | Trigger                              | Version                  | Registry           | dist-tag | Auth                                                      |
| ------------- | ------------------------------------ | ------------------------ | ------------------ | -------- | --------------------------------------------------------- |
| Dev           | push to `next` with changeset files  | `X.Y.Z-next.<timestamp>` | npm.pkg.github.com | `next`   | `GITHUB_TOKEN` (`packages: write`), env `github-packages` |
| Stable        | Version packages PR merged on `main` | `X.Y.Z`                  | registry.npmjs.org | `latest` | OIDC trusted publishing, `--provenance`, env `npm`        |
| Stable mirror | same run, or a re-run                | `X.Y.Z`                  | npm.pkg.github.com | `latest` | `GITHUB_TOKEN`, env `github-packages`                     |

### Workflows

- `release-next.yml` (push to `next`), `concurrency: { group: release-next, cancel-in-progress: false }`. GitHub keeps one pending run per group, so a burst of pushes publishes the latest commit, which contains the rest; that is enough because `next` is cumulative.
  1. Check out with full history; run `git fetch origin next && git checkout FETCH_HEAD` to build the live tip rather than the triggering commit (so a re-run of an older push, which can displace the queued run of the newest push, still publishes the newest code), and fail unless `git merge-base --is-ancestor origin/main HEAD`.
  2. Exit when `.changeset/` has no `*.md` other than `README.md` (a file check, not `changeset status`, which compares against a local `main` the checkout does not have and enforces per-PR coverage we do not need here).
  3. Install, lint, typecheck, test, build; `changeset version --snapshot next`.
  4. Exit when `npm view @ksojecki/purpose-ui@next gitHead` equals the checked-out commit (that tip is already published). Fail if the computed version does not sort above `npm view @ksojecki/purpose-ui@next version` on GitHub Packages (semver compare; a missing tag passes).
  5. `npm publish --tag next --registry https://npm.pkg.github.com`.
- `release.yml` (push to `main`):
  1. `version` job: `changesets/action` with no publish command opens or updates the Version packages PR and outputs whether changesets are pending.
  2. `gate` job (nothing pending): reads the PR that produced the commit with `gh api repos/{owner}/{repo}/commits/{sha}/pulls`, and outputs `release=true` only when its head branch is `changeset-release/main`. It also outputs the version and whether it already exists on npmjs and on GitHub Packages.
  3. `publish-npm` job (`release` and not on npmjs): environment `npm`, `id-token: write`; fail on a prerelease version; lint, typecheck, test, build, `npm publish --provenance --access public --registry https://registry.npmjs.org`.
  4. `publish-github` job (`release` and not on GitHub Packages; runs after `publish-npm` succeeds or is skipped): `npm pack @ksojecki/purpose-ui@<version> --registry https://registry.npmjs.org` and publish that tarball to GitHub Packages, so both registries carry identical bytes and a re-run can finish a missing mirror.
  5. `tag` job (after both, when `release`): push `v<version>` if missing, create the GitHub release from the `CHANGELOG.md` entry.
  6. `back-merge` job (every push to `main`): when `main` is not an ancestor of `next`, open (or keep) a `main` → `next` PR with `gh pr create`. Promotion squash commits, Version packages commits and hotfixes all need it, or `release-next` stops publishing.
- `ci.yml` validates pushes to `main` and `next` and PRs into both. `deploy-preview` stays on `main` only.

### Consumers

- web-projects: keep the `.npmrc` mapping. Depend on `@ksojecki/purpose-ui` pinned to an exact `-next.` version; `pnpm up @ksojecki/purpose-ui@next -r` takes the newest dev build. Dependabot proposes newer prereleases for a dependency already on a prerelease; add the package to its cooldown `exclude` so dev builds are not held for three days. After a promotion, either stay on `next` or pin the stable version, both served by GitHub Packages.
- Projects outside web-projects: no `.npmrc`, `npm install @ksojecki/purpose-ui`.

## Risks / Trade-offs

- [The Version packages PR is opened with `GITHUB_TOKEN`, so CI does not run on it] → `publish-npm` runs lint, typecheck, test and build before publishing; if branch protection requires CI on that PR, swap in a GitHub App token for `changesets/action` later without changing the flow.
- [The promotion squash commit is not on `next`, so dev builds fail the ancestor check until the back-merge lands] → the `back-merge` job opens the `main` → `next` PR on every push to `main`, and CONTRIBUTING.md and AGENTS.md say to merge it with a merge commit right after promotion and before the Version packages PR; the dev publish job fails loudly rather than publishing a mis-ordered version.
- [Dev and stable share one name, so a missing scope mapping silently installs the public build] → web-projects pins exact `-next.` versions, which exist only on GitHub Packages, so a lost mapping fails the install instead of switching channels.
- [The rename touches about 140 files in web-projects] → mechanical find-and-replace in one follow-up PR, gated by its existing typecheck, `check:ui` and Budget E2E.
- [Dev source is public on `next`] → accepted; stated as a non-goal. Private dev work would need a private repository.
- [The `@ksojecki` npm scope could be taken] → owner checks and claims it before implementation; if it is unavailable the package needs a different public name, which changes the specs.
- [npmjs versions cannot be reused after unpublish] → only a merged Version packages PR on `main` publishes there.

## Migration Plan

1. Owner: rename the repository to `ksojecki/purpose-ui` and create the npm user or organisation `ksojecki`. npm trusted publishing needs the package to exist, so the first npmjs publish uses a one-off granular token stored as the `npm` environment secret `NPM_TOKEN` (the workflow also accepts the repository secret `NPM_CI_PUBLISH`); after it, add the trusted publisher (`ksojecki/purpose-ui`, `release.yml`, environment `npm`) and delete the secret.
2. Owner: create `next` from `main`, protect it like `main`, make it the default PR base, allow merge commits, and create environments `npm` (branch `main`) and `github-packages` (branches `main`, `next`).
3. Land this change on `main` with a `minor` changeset for `@ksojecki/purpose-ui` (it is the last PR before the branch model applies).
4. Merge the first Version packages PR (`0.2.0`); verify the npmjs and GitHub Packages installs; grant web-projects Actions read access on the new package; deprecate `@ksojecki/ui` on GitHub Packages.
5. Switch web-projects to `@ksojecki/purpose-ui` in a follow-up PR there, and update the name in sojecki.pl.

Rollback: restore the tag-triggered `release.yml`, the old package name and `publishConfig.registry`; published versions stay valid on both registries.
