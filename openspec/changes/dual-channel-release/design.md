# Design

## Context

- `release.yml` publishes on a pushed `v*` tag that must sit on `main` and match `package.json`. It writes a GitHub Packages token to a temporary npmrc and runs `npm publish` (`--tag next` for prerelease tags). `package.json` pins `publishConfig.registry` to `https://npm.pkg.github.com`.
- The repository is public and MIT licensed. The GitHub Packages package is private; web-projects reads it through Actions access and `NODE_AUTH_TOKEN`, and its `.npmrc` maps `@ksojecki` to GitHub Packages. It pins `@ksojecki/ui` exactly (`0.1.1`) in six packages and exempts it from pnpm's `minimumReleaseAge`.
- `@ksojecki/ui` does not exist on npmjs yet, and the `@ksojecki` scope must be owned by an npm user or organisation named `ksojecki` before the first publish.
- ui has no versioning tool; web-projects already uses Changesets.

## Goals / Non-Goals

**Goals:**

- One package name on two registries, chosen per consumer by scope mapping (see specs/ui-release).
- No long-lived npm token: npmjs publishes through trusted publishing (OIDC) from one workflow and environment.
- Dev builds need no manual version edits and no commits back to `next`.

**Non-Goals:**

- Hiding dev source code. `next` lives in the public repository; only the built dev packages are private.
- A preview of the `next` docs on sojecki.pl.
- Automatic dependency bump PRs from ui into web-projects (Dependabot covers it).
- Moving the package into `ksojecki/web-platform`; the same workflows move with it.

## Decisions

### Branch model: `next` integration branch, `main` stable

Feature PRs target `next` (set as the default PR base). Promotion is a PR from `next` to `main` merged with a **merge commit**, never squash, so `main` stays an ancestor of `next` and back-merges stay conflict free. Hotfixes go straight to `main` with a changeset; after the stable release a `main` → `next` PR brings them back.

Alternative: trunk on `main` with prerelease tags (the current `--tag next` path). Rejected: unreleased work would sit on `main`, which also feeds sojecki.pl docs and every stable release.

### Versioning: Changesets, snapshot versions for dev

Add `@changesets/cli` with `.changeset/config.json`:

```json
{
  "changelog": "@changesets/cli/changelog",
  "access": "public",
  "baseBranch": "main",
  "snapshot": { "useCalculatedVersion": true, "prereleaseTemplate": "{tag}.{datetime}" }
}
```

- Dev: CI runs `changeset version --snapshot next` in the workspace only (nothing is committed), which yields e.g. `0.2.0-next.20261129115000`, then publishes. Changeset files stay on `next` until promotion.
- Stable: on `main`, `changesets/action` opens the "Version packages" PR (bumps `package.json`, writes `CHANGELOG.md`, deletes the consumed changesets).

Alternative: Changesets pre mode (`changeset pre enter next`). Rejected: it commits `pre.json` and bumped versions to `next`, which must be undone before every promotion and conflicts on back-merge. Alternative: run-number versions computed in the workflow. Rejected: they do not reflect the semver bump of the pending changes.

### Registry is chosen by the workflow, not by `package.json`

Remove `publishConfig.registry`; set `publishConfig.access: public`. Each publish step passes `--registry` explicitly and uses its own temporary npmrc, so a misconfigured step cannot fall back to the wrong registry.

| Channel       | Trigger                                | Version                  | Registry           | dist-tag | Auth                                                      |
| ------------- | -------------------------------------- | ------------------------ | ------------------ | -------- | --------------------------------------------------------- |
| Dev           | push to `next` with pending changesets | `X.Y.Z-next.<timestamp>` | npm.pkg.github.com | `next`   | `GITHUB_TOKEN` (`packages: write`), env `github-packages` |
| Stable        | Version packages PR merged on `main`   | `X.Y.Z`                  | registry.npmjs.org | `latest` | OIDC trusted publishing, `--provenance`, env `npm`        |
| Stable mirror | same run, after npmjs succeeds         | `X.Y.Z`                  | npm.pkg.github.com | `latest` | `GITHUB_TOKEN`, env `github-packages`                     |

### Workflows

- `release-next.yml` (push to `next`): check out with history; fail unless `git merge-base --is-ancestor origin/main HEAD`; exit if `changeset status` reports no pending changesets; install, lint, typecheck, test, build; `changeset version --snapshot next`; `npm publish --tag next --registry https://npm.pkg.github.com`. `concurrency: release-next` so builds publish in push order.
- `release.yml` (push to `main`):
  1. `version` job: `changesets/action` with no publish command opens or updates the Version packages PR and outputs whether changesets are pending.
  2. `publish-npm` job (only when nothing is pending and `npm view @ksojecki/ui@<version>` on npmjs returns 404): environment `npm`, `id-token: write`; fail on a prerelease version; build once, `npm pack`, upload the tarball as an artifact, `npm publish <tarball> --provenance --access public --registry https://registry.npmjs.org`.
  3. `publish-github` job (needs `publish-npm`): download the same tarball and publish it to GitHub Packages, so both registries get identical bytes.
  4. `tag` job: push `v<version>`, create the GitHub release from the `CHANGELOG.md` entry, and open the `main` → `next` back-merge PR with `gh pr create`.
- `ci.yml` validates pushes to `main` and `next` and PRs into both. `deploy-preview` stays on `main` only.

Re-running `release.yml` is idempotent: each publish job skips a version that already exists on its registry.

### Consumers

- web-projects: keep the `.npmrc` mapping. Pin an exact `-next.` version; `pnpm up @ksojecki/ui@next -r` takes the newest dev build. Dependabot keeps working because it proposes newer prereleases for a dependency already on a prerelease; add `@ksojecki/ui` to its cooldown `exclude` so dev builds are not held for three days. After a promotion, either stay on `next` or pin the stable version, both served by GitHub Packages.
- Projects outside web-projects: no `.npmrc`, `npm install @ksojecki/ui`.

## Risks / Trade-offs

- [The Version packages PR is opened with `GITHUB_TOKEN`, so CI does not run on it] → the `publish-npm` job runs lint, typecheck, test and build before publishing; if branch protection requires CI on that PR, swap in a GitHub App token for `changesets/action` later without changing the flow.
- [Squash-merging a promotion PR splits history and breaks the ancestor check] → document merge-commit promotion in README and AGENTS.md; the dev publish job fails loudly rather than publishing a mis-ordered version.
- [Dev and stable share one name, so a missing scope mapping silently installs the public build] → web-projects pins exact `-next.` versions, which exist only on GitHub Packages, so a lost mapping fails the install instead of switching channels.
- [Dev source is public on `next`] → accepted; stated as a non-goal. Private dev work would need a private repository.
- [The `@ksojecki` npm scope could be taken] → owner checks and claims it before implementation; if it is unavailable the package needs a different public name, which changes the specs.
- [npmjs versions cannot be reused after unpublish] → only `main` publishes there, after a reviewed Version packages PR.

## Migration Plan

1. Owner: create the npm user or organisation `ksojecki`; after the first workflow exists, add the trusted publisher (`ksojecki/ui`, `release.yml`, environment `npm`). npm trusted publishing needs the package to exist, so the first npmjs publish uses a one-off granular token stored as the `npm` environment secret `NPM_TOKEN`, deleted right after.
2. Owner: create `next` from `main`, protect it like `main`, make it the default PR base, allow merge commits, and create environments `npm` (branch `main`) and `github-packages` (branches `main`, `next`).
3. Land this change on `main` (it is the last PR before the branch model applies).
4. Merge the first Version packages PR; verify the npmjs and GitHub Packages installs.
5. Switch web-projects to a `-next.` build in a follow-up PR there.

Rollback: restore the tag-triggered `release.yml` and `publishConfig.registry`; published versions stay valid on both registries.
