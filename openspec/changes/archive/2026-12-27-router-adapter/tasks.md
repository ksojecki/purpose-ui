# Tasks

Branch from `main`. Run `pnpm install --frozen-lockfile` once in a fresh worktree before the first task.

## 1. Adapter and provider

- [x] 1.1 Add `src/internal/routerAdapter.tsx` with the `To` type, the adapter type, context, `useRouterAdapter()` and the default anchors, outlet and `LocationWatcher`. Verify with `routerAdapter.spec.tsx`: string and object `to`; active state for exact, nested, similar, root, trailing-slash, `end` and other-origin targets; update on `popstate` and `hashchange`; server render followed by hydration without a mismatch
- [x] 1.2 Add `src/react-router/index.ts` with a module doc comment and `ReactRouterProvider.tsx` with JSDoc and an `@intent` tag; add the `./react-router` export to `package.json` and the entry to `vite.config.mts`. Verify with `ReactRouterProvider.spec.tsx` (provider above and below the router, `basename`, client navigation) and with `pnpm build` creating `dist/react-router/index.js`

## 2. Components

- [x] 2.1 Move `Link`, `MenuNavLink`, `Dock` and `Breadcrumbs` to the adapter, and `Menu`, `ConsentBanner` and `ConsentSettings` to the internal `To` type. Wrap the router cases in their specs in `ReactRouterProvider`, and add a case without a router to each spec, including `BackLink`. Verify with those specs
- [x] 2.2 Move `SideNav` to the adapter's `LocationWatcher` and `NavLink`; the watcher ignores the change from the empty server URL. Verify with `SideNav.spec.tsx`: drawer closes on a route change with the provider and on a hash change without it, and stays open at hydration when `open` is set
- [x] 2.3 Move `Navbar`, `Footer` and `PublicLayout` to the adapter and add `page` to `PublicLayout`. Verify with their specs: `page` without a router, `page` with `fullScreen`, the child route with the provider, `target` and `rel` on external footer links in both modes
- [x] 2.4 Wrap the remaining specs that mount a router in the provider where they depend on routing (`PrintMarkers`, `motion`, `surfaces`, `purposeMapping`). Verify that `pnpm test` passes and that `grep -rl "from 'react-router'" src` lists only `src/react-router/` and spec files
- [ ] 2.5 Keyboard and screen reader check without a router: specs that Tab reaches each link in order and that the link role, name and `aria-current` match the router mode; then in a browser check Enter on a `Link`, the `SideNav` drawer's focus return, and the current link in VoiceOver. Note the result in the PR. Specs and the Chromium keyboard check pass; the VoiceOver check is still open

## 3. Docs, skill and changeset

- [x] 3.1 Mount `ReactRouterProvider` in `docs/src/entry-client.tsx`, `docs/src/entry-server.tsx` and the docs specs that depend on routing. Verify with `pnpm build`, `pnpm docs:test` and `pnpm docs:build`, then check that a sidebar link navigates without a reload
- [x] 3.2 Add a `react-router` group to `docs/src/app/content/groups.ts` and a page for `ReactRouterProvider`. Update the `link`, `back-link`, `breadcrumbs`, `dock`, `menu`, `side-nav` and `public-layout` pages: what happens without a router, the `page` prop, stale active links after `pushState`. Verify with `pnpm docs:typecheck` and `pnpm docs:test`
- [x] 3.3 Update the router notes in `README.md` and in the `getting-started.mdx` and `overview.mdx` guides, and add `### react-router` with `ReactRouterProvider` to `skills/purpose-ui/SKILL.md`, replacing its rule that these subpaths need the peer. Verify with `pnpm docs:test` and by searching those files for leftover "inside a router" claims
- [x] 3.4 Add a minor changeset that opens with the breaking step and a `ReactRouterProvider` sample. Verify with `pnpm changeset status`

## 4. Packed package and final run

- [x] 4.1 Extend `scripts/packedBinsSmoke.mjs`, which already installs the tarball without `react-router`, to fail when any `.js` or `.d.ts` file in `dist` outside `dist/react-router/` imports `react-router`, following shared chunks. Verify with `pnpm test:bins`, and check that it fails with a temporary import in `Tabs.tsx`
- [x] 4.2 Install the archive in two clean Vite and TypeScript consumers with `skipLibCheck: false`: one without `react-router` (renders `Tabs`, `Link`, `SideNav` and `PublicLayout` with `page`) and one with it (`Link` from `navigation` under the provider navigates without a reload). Verify that both type-check, build and show no console errors
- [x] 4.3 Compare the docs site before and after in both styles, light and dark, for the navbar, side navigation, dock and footer. Verify that nothing changed; if something did, fix it
- [x] 4.4 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins`, `pnpm docs:typecheck` and `pnpm docs:test`; all pass

## Workflow follow-up

- Archive the change in the same pull request as the code.
- Propose a change in the `ksojecki` store that bumps the package and adds the provider in web-projects, web-platform and transport_map.
