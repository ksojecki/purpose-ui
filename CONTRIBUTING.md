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

## Development builds

Builds from the `next` branch are published to GitHub Packages only, as `<next version>-next.<UTC timestamp>` under the `next` dist-tag. To use them, add the scope to your project's `.npmrc`:

```ini
@ksojecki:registry=https://npm.pkg.github.com
```

and the token reference to your user `~/.npmrc`:

```ini
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Set `NODE_AUTH_TOKEN` to a GitHub personal access token (classic) with `read:packages`. In GitHub Actions, use `GITHUB_TOKEN` with `packages: read` after granting the workflow repository access in the package settings. Pin an exact version (`pnpm add @ksojecki/purpose-ui@next` records it); dev versions exist only on GitHub Packages, so a missing scope mapping fails the install instead of silently installing a stable build. Stable versions are mirrored there too.

Before `0.2.0` the package was `@ksojecki/ui` on GitHub Packages. Replace the dependency and change imports from `@ksojecki/ui/<group>` to `@ksojecki/purpose-ui/<group>`; exports, components and props are unchanged.

## Releases

Work lands on `next`, the default PR branch. A PR that changes the published library includes a changeset (`pnpm changeset`).

- **Dev build:** each push to `next` with pending changesets publishes `<version>-next.<timestamp>` to GitHub Packages under `next`. The version is calculated from the pending changesets and is not committed. Publishing fails if `main` is not merged into `next`, or if the new version would sort below the current `next` build (for example after reverting the only `minor` changeset); add a changeset with a bump at least as large.
- **Promotion:** open a PR from `next` to `main` and squash-merge it (`main` requires linear history). The squash commit is not on `next`, so merge the back-merge PR next, before the Version packages PR. If the Version packages PR lands first, the back-merge keeps the released changeset files on `next` and the next promotion releases them again.
- **Stable release:** on `main`, the release workflow opens a Version packages PR that bumps the version and writes `CHANGELOG.md`. Merging it publishes the version to npmjs with provenance, mirrors the same tarball to GitHub Packages, and creates the `v<version>` GitHub release. Re-running a failed release publishes only what is missing. Other pushes to `main` publish nothing.
- **Hotfix:** branch from `main`, add a changeset, merge into `main`, then merge the Version packages PR.
- **Back-merge:** after every push to `main`, the release workflow opens a PR merging `main` into `next` (or leaves the open one, which follows `main`). Merge it with a merge commit; until then dev builds fail the ancestry check.

Owner setup: the `npm` environment (branch `main`) and the `github-packages` environment (branches `main`, `next`), the npmjs trusted publisher for `ksojecki/purpose-ui` and `release.yml` with environment `npm`, and "Allow GitHub Actions to create and approve pull requests" in Actions settings. Grant consuming repositories Actions read access in the GitHub Packages settings of `@ksojecki/purpose-ui`.
