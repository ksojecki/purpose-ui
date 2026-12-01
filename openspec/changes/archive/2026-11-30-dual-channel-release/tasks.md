# Tasks

## 1. Owner prerequisites

- [x] 1.0 Rename the repository to `ksojecki/purpose-ui` (Settings → General) before any npmjs publish; verify `gh api repos/ksojecki/ui --jq .full_name` returns `ksojecki/purpose-ui`
- [x] 1.1 Claim the `@ksojecki` scope on npmjs (user or organisation `ksojecki`) and verify `npm access list packages @ksojecki` works for the owner
- [x] 1.2 Create `next` from `main`, protect it like `main`, set it as the default PR base and allow merge commits; verify with `gh api repos/ksojecki/purpose-ui --jq .default_branch,.allow_merge_commit`
- [x] 1.3 Create environments `npm` (deployment branch `main`) and `github-packages` (branches `main`, `next`); add a one-off granular `NPM_TOKEN` secret to `npm` (or the repository secret `NPM_CI_PUBLISH`) for the first publish

## 2. Rename to @ksojecki/purpose-ui

- [x] 2.1 Rename the package in `package.json` (and point `repository.url` at `ksojecki/purpose-ui`), `vite.config.mts`, the `@module` tags in `src/*/index.ts`, `src/ui.spec.tsx` and `styles/` comments; verify `grep -rnE "@ksojecki/ui([^-]|$)" src styles vite.config.mts package.json` finds nothing and `pnpm typecheck && pnpm test` pass
- [x] 2.2 Rename the docs workspace dependency and every example and guide import in `docs/`, the source alias in `docs/astro.config.mjs`, `docs/tsconfig.json` paths, `docs/src/lib/groups.ts` and the theme imports in `docs/src/styles/docs.css`, and update `docs/AGENTS.md`; verify `grep -rnE "@ksojecki/ui([^-]|$)" docs --exclude-dir=node_modules` (the `@ksojecki/ui-docs` workspace name stays) finds nothing and `pnpm --filter @ksojecki/ui-docs typecheck` and `DOCS_BASE=/ui/ pnpm build:docs` pass
- [x] 2.3 Install the packed tarball in a clean consumer and import one component from each subpath and `theme.css`; verify the consumer builds

## 3. Versioning setup

- [x] 3.1 Add `.` to `pnpm-workspace.yaml` packages, add `@changesets/cli` as a devDependency, a `changeset` script and `.changeset/config.json` from design.md; verify a scratch changeset for `@ksojecki/purpose-ui` makes `pnpm changeset version --snapshot next` produce `0.2.0-next.<timestamp>` without touching `docs/package.json` (then discard)
- [x] 3.2 Replace `publishConfig.registry` with `publishConfig.access: public`; verify `pnpm pack` lists the same files as before
- [x] 3.3 Add a `minor` changeset for `@ksojecki/purpose-ui` describing the rename and the npmjs launch; verify `pnpm changeset status` reports a minor bump

## 4. Dev channel

- [x] 4.1 Add `.github/workflows/release-next.yml` per design.md (concurrency, build the `origin/next` tip, ancestor check, changeset-file check, validation, snapshot version, ordering check against the `next` dist-tag, publish with `--tag next`); verify with `actionlint` and run its version and ordering steps locally with `npm publish --dry-run`
- [x] 4.2 Run `ci.yml` on pushes and PRs for both `main` and `next`, keeping `deploy-preview` on `main` only; verify with `actionlint`

## 5. Stable channel

- [x] 5.1 Rewrite `.github/workflows/release.yml` with the `version`, `gate`, `publish-npm`, `publish-github` and `tag` jobs from design.md; verify with `actionlint`
- [x] 5.2 Make `publish-npm` use OIDC (`id-token: write`, `--provenance`), fall back to `NPM_TOKEN` only when the secret is set, and fail on a prerelease version; verify the guard by running it locally with a `-next.` version
- [x] 5.3 Verify the `gate` logic locally against existing commits: `gh api repos/ksojecki/purpose-ui/commits/<sha>/pulls` returns a non-`changeset-release/main` head for the merge of PR #8, so it must output `release=false`

## 6. Documentation

- [x] 6.1 Rewrite the README title and Install section for the public npmjs path only and move the internal GitHub Packages channel and release process to CONTRIBUTING.md; verify the commands once the first release is out
- [x] 6.2 Rewrite the Releases section (now in CONTRIBUTING.md) (changesets on PRs to `next`, squash promotion followed by the back-merge, Version packages PR, hotfix and back-merge) and update AGENTS.md so agents target `next`, add a changeset and use the new package and repository names; verify `pnpm format:check`
- [x] 6.3 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`

## 7. First releases (after merge)

- [x] 7.1 Merge the first Version packages PR; verify `npm view @ksojecki/purpose-ui dist-tags --registry https://registry.npmjs.org` shows `latest: 0.2.0`, the npmjs page shows provenance, and the same version installs from GitHub Packages with matching integrity
- [x] 7.2 Add the trusted publisher on npmjs (`ksojecki/purpose-ui`, `release.yml`, environment `npm`) and delete the `NPM_TOKEN` / `NPM_CI_PUBLISH` secret; verify the next stable release publishes without it
- [x] 7.3 Grant web-projects Actions read access on `@ksojecki/purpose-ui` if its installs fail (not needed: the Actions token already reads it) and run `npm deprecate @ksojecki/ui "Renamed to @ksojecki/purpose-ui" --registry https://npm.pkg.github.com`; verify `npm view @ksojecki/ui deprecated` on GitHub Packages
- [x] 7.4 Merge a PR with a changeset into `next`; verify `npm view @ksojecki/purpose-ui dist-tags --registry https://npm.pkg.github.com` shows a `-next.` version under `next` and npmjs lists no prereleases

## Workflow follow-up

- In `ksojecki/web-projects`: replace `@ksojecki/ui` with `@ksojecki/purpose-ui` (dependencies pinned to the latest `-next.` build, imports, `minimumReleaseAgeExclude`, `check:ui`, UI skills), add the package to the Dependabot cooldown `exclude`, update `docs/operations/shared-package-cutover.md` with the two channels, and run the Budget E2E suite as that repo requires.
- In `ksojecki/sojecki.pl`: update the package name and clone URL in `src/content/projects/ui-kit.md`, `scripts/build-ui.sh` and `CLAUDE.md`.
- Update `ksojecki/ui` links in `ksojecki/openspec`, web-projects docs and the Devin repository settings to `ksojecki/purpose-ui`.
- Archive this change in the PR that implements it.
