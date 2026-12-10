# Contributing

## Working in this repository

Use Node 26 and pnpm 12. The repository pins their versions in `.node-version` and `package.json`.

The docs at [sojecki.pl/ui](https://sojecki.pl/ui/) are the `docs/` workspace package `@ksojecki/purpose-ui-docs`. They are built from the library in the same checkout, so a new or changed component gets its docs page in the same pull request. `pnpm docs:dev` serves them on port 4600; `pnpm docs:build` needs `pnpm build` first. The docs are built with `UI_DOCS_BASE=/ui/` and only describe stable releases.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm pack
```

Vite builds the ESM entry points, and TypeScript emits the declarations alongside them in `dist/`. Specs run in Vitest with jsdom. See [AGENTS.md](./AGENTS.md) for contribution conventions.

Agent skills: `skills/` holds the usage skills that ship in the package and that the `.claude-plugin/` manifests expose as a plugin; `.agents/skills/purpose-ui-component` is the skill for work on this repository. A component change updates `skills/purpose-ui/SKILL.md`, which `pnpm docs:test` checks against the exports. `purpose-ui-skills sync` (in `src/agent-skills/`) copies the usage skills into consumer repositories.

Before `0.2.0` the package was `@ksojecki/ui` on GitHub Packages, where older builds of this package also remain. Replace the dependency and change imports from `@ksojecki/ui/<group>` to `@ksojecki/purpose-ui/<group>`; exports, components and props are unchanged.

## Releases

Work lands on `main`, the default PR branch. A PR that changes the published library includes a changeset (`pnpm changeset`).

- **Stable release:** on `main`, the release workflow opens a Version packages PR that bumps the version and writes `CHANGELOG.md`. Merging it publishes the library and the docs built for `/ui/` to npmjs under `latest` with provenance and creates the `v<version>` GitHub release. Re-running a failed release publishes only what is missing. Other pushes to `main` publish nothing.
- **Hotfix:** same flow: a PR with a changeset into `main`, then merge the Version packages PR.
- **CI on the Version packages PR:** the release workflow pushes with a token from the `ksojecki-release-bot` GitHub App, so CI runs on the PR by itself. Wait for `validate`, then merge it with squash. If `validate` never starts, check the app's secrets (below), then close and reopen the PR to start CI as yourself. Write changesets for what was merged by the time of the release: a later PR that refines the same change does not rewrite an earlier changeset, so update it in that PR if the wording no longer holds.

There are no dev builds or `next` dist-tag. `release.yml` runs only on `main`. Owner setup: the `npm` environment (branch `main`), an npmjs trusted publisher on both `@ksojecki/purpose-ui` and `@ksojecki/purpose-ui-docs` for `ksojecki/purpose-ui`, `release.yml` and environment `npm` (a package's first publish needs an `NPM_TOKEN` in the environment, because npm adds trusted publishers only to existing packages), "Allow GitHub Actions to create and approve pull requests" in Actions settings, and the `ksojecki-release-bot` GitHub App (Contents and Pull requests read and write, installed on this repository) with its ID in the `RELEASE_APP_ID` secret and its private key in `RELEASE_APP_PRIVATE_KEY`. After a publish, `release.yml` waits until npm serves the new docs package (up to 40 minutes), then sends a `purpose-ui-published` dispatch to `ksojecki/sojecki.pl`, which pins the new docs and deploys them. It needs the `SITE_DISPATCH_TOKEN` secret, a fine-grained token with Contents read and write on `ksojecki/sojecki.pl` only; without it the job warns and the site waits for its daily Dependabot bump.
