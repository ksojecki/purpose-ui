# Tasks

## 1. Owner prerequisites

- [ ] 1.1 Claim the `@ksojecki` scope on npmjs (user or organisation `ksojecki`) and verify `npm access list packages @ksojecki` works for the owner
- [ ] 1.2 Create `next` from `main`, protect it like `main`, set it as the default PR base and allow merge commits; verify with `gh api repos/ksojecki/ui --jq .default_branch,.allow_merge_commit`
- [ ] 1.3 Create environments `npm` (deployment branch `main`) and `github-packages` (branches `main`, `next`); add a one-off granular `NPM_TOKEN` secret to `npm` for the first publish

## 2. Versioning setup

- [ ] 2.1 Add `@changesets/cli` as a devDependency, a `changeset` script and `.changeset/config.json` with `baseBranch: main`, `access: public` and the snapshot settings from design.md; verify `pnpm changeset status` runs
- [ ] 2.2 Replace `publishConfig.registry` with `publishConfig.access: public` in `package.json`; verify `pnpm pack` still produces the same file list
- [ ] 2.3 Add an empty changeset for this change and verify `pnpm changeset status` reports no bump

## 3. Dev channel

- [ ] 3.1 Add `.github/workflows/release-next.yml` per design.md (ancestor check, pending-changeset check, validation, snapshot version, publish to GitHub Packages with `--tag next`, concurrency group); verify with `actionlint` and a dry run (`npm publish --dry-run`) of the snapshot version on a scratch branch
- [ ] 3.2 Run `ci.yml` on pushes and PRs for both `main` and `next`, keeping `deploy-preview` on `main` only; verify with `actionlint`

## 4. Stable channel

- [ ] 4.1 Rewrite `.github/workflows/release.yml` with the `version`, `publish-npm`, `publish-github` and `tag` jobs from design.md, including the prerelease guard, per-registry "already published" skip and shared tarball; verify with `actionlint`
- [ ] 4.2 Make `publish-npm` use OIDC (`id-token: write`, `--provenance`) and fall back to `NPM_TOKEN` only when the secret is set; verify the step fails on a prerelease version by running its guard script locally with a `-next.` version

## 5. Documentation

- [ ] 5.1 Rewrite the README Install section with the public npmjs path first and the internal GitHub Packages channel second; verify the commands install in a clean temporary project once the first release is out
- [ ] 5.2 Rewrite the README Releases section (changesets on PRs to `next`, merge-commit promotion, Version packages PR, hotfix and back-merge) and update AGENTS.md so agents target `next` and add a changeset; verify `pnpm format:check`
- [ ] 5.3 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`

## 6. First releases (after merge)

- [ ] 6.1 Merge the first Version packages PR; verify `npm view @ksojecki/ui dist-tags --registry https://registry.npmjs.org` shows `latest`, the npmjs page shows provenance, and the same version installs from GitHub Packages
- [ ] 6.2 Add the trusted publisher on npmjs (`ksojecki/ui`, `release.yml`, environment `npm`) and delete the `NPM_TOKEN` secret; verify the next stable release publishes without it
- [ ] 6.3 Merge a PR with a changeset into `next`; verify `npm view @ksojecki/ui dist-tags --registry https://npm.pkg.github.com` shows a `-next.` version under `next` and npmjs lists no prereleases

## Workflow follow-up

- In `ksojecki/web-projects`: pin the six `@ksojecki/ui` dependencies to the latest `-next.` build, add `@ksojecki/ui` to the Dependabot cooldown `exclude`, update `docs/operations/shared-package-cutover.md` with the two channels, and run the Budget E2E suite as that repo requires.
- Archive this change in the PR that implements it.
