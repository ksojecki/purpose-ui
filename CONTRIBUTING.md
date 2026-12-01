# Contributing

## Working in this repository

Use Node 26 and pnpm 12. The repository pins their versions in `.node-version` and `package.json`.

The docs at [sojecki.pl/ui](https://sojecki.pl/ui/) are the `docs/` workspace package `@ksojecki/purpose-ui-docs`. They are built from the library in the same checkout, so a new or changed component gets its docs page in the same pull request. `pnpm docs:dev` serves them on port 4600; `pnpm docs:build` needs `pnpm build` first. Stable docs are built with `UI_DOCS_BASE=/ui/` and dev docs with `UI_DOCS_BASE=/ui/next/ UI_DOCS_CHANNEL=next`.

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

## Development builds

Builds from the `next` branch are published to npmjs as `<next version>-next.<UTC timestamp>` under the `next` dist-tag, with provenance. Install one with `pnpm add @ksojecki/purpose-ui@next`, which records the exact version; no token or registry mapping is needed. If your project's `.npmrc` still has `@ksojecki:registry=https://npm.pkg.github.com`, remove that line: GitHub Packages no longer receives new builds, so it would keep serving an older `next`. Stable ranges such as `^0.3.2` never resolve to a dev build.

Before `0.2.0` the package was `@ksojecki/ui` on GitHub Packages, where older builds of this package also remain. Replace the dependency and change imports from `@ksojecki/ui/<group>` to `@ksojecki/purpose-ui/<group>`; exports, components and props are unchanged.

## Releases

Work lands on `next`, the default PR branch. A PR that changes the published library includes a changeset (`pnpm changeset`).

- **Dev build:** each push to `next` with pending changesets publishes `<version>-next.<timestamp>` to npmjs under `next`, for the library and for the docs built for `/ui/next/`. The version is calculated from the pending changesets and is not committed. Publishing fails if `main` is not merged into `next`, or if the new version would sort below the current `next` build (for example after reverting the only `minor` changeset); add a changeset with a bump at least as large.
- **Promotion:** open a PR from `next` to `main` and squash-merge it (`main` requires linear history). The squash commit is not on `next`, so merge the back-merge PR next, before the Version packages PR. If the Version packages PR lands first, the back-merge keeps the released changeset files on `next` and the next promotion releases them again.
- **Stable release:** on `main`, the release workflow opens a Version packages PR that bumps the version and writes `CHANGELOG.md`. Merging it publishes the library and the docs built for `/ui/` to npmjs under `latest` with provenance and creates the `v<version>` GitHub release. Re-running a failed release publishes only what is missing. Other pushes to `main` publish nothing.
- **Hotfix:** branch from `main`, add a changeset, merge into `main`, then merge the Version packages PR.
- **Back-merge:** after each push to `main`, the release workflow opens a PR merging `main` into `next` (or leaves the open one, which follows `main`). Merge it with a merge commit; until then dev builds fail the ancestry check.

Both channels publish from `release.yml`: its stable jobs run only on `main` and its `next-*` jobs only on `next`. Owner setup: the `npm` environment (branches `main` and `next`), an npmjs trusted publisher on both `@ksojecki/purpose-ui` and `@ksojecki/purpose-ui-docs` for `ksojecki/purpose-ui`, `release.yml` and environment `npm` (a package's first publish needs an `NPM_TOKEN` in the environment, because npm adds trusted publishers only to existing packages), and "Allow GitHub Actions to create and approve pull requests" in Actions settings.
