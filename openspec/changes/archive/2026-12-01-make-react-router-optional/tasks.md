# Tasks

## 1. Package metadata

- [x] 1.1 Add `peerDependenciesMeta: { "react-router": { "optional": true } }` to `package.json`; verify the packed `package.json` in the `pnpm pack` archive contains it
- [x] 1.2 Confirm from `dist/` which entry files import `react-router` (directly or through shared chunks); verify the list is `layout`, `navigation` and `overlays`

## 2. Install docs

- [x] 2.1 Update the README install command and peer list, and the router sentence; verify no install command lists `react-router` as required
- [x] 2.2 Update `docs/src/content/guides/getting-started.mdx` (install command, peer table, router sentence); verify with `pnpm docs:test`
- [x] 2.3 Update `skills/purpose-ui/SKILL.md`; verify the installed skill copy in a consumer matches
- [x] 2.4 Add a minor changeset with an upgrade note for `@ksojecki/purpose-ui` and the docs package

## 3. Consumer checks

- [x] 3.1 Install the archive in a clean Vite consumer importing only `actions`, `data`, `feedback`, `forms`, `icons` and `typography`, without `react-router`; verify no peer warning (pnpm with `auto-install-peers=false`, and npm does not install it), `tsc -b && vite build` passes and the page renders with no console errors
- [x] 3.2 Install the archive with `react-router` in a consumer rendering `Link` inside `BrowserRouter`; verify it builds, the link has `href="/about"` and clicking navigates without errors
- [x] 3.3 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm docs:test`

No component changes, so no component tests or keyboard and screen reader checks apply.

## Workflow follow-up

- Archive the change in the same pull request after the checks pass.
