# Tasks

## 1. Provider and sets

- [x] 1.1 Add `src/internal/Icon.tsx` with `IconName`, `IconSet`, `IconComponent`, the context and the internal `Icon`, and `src/icons/IconProvider.tsx` with JSDoc and an `@intent` tag. Replace the Tabler re-export in `src/icons/index.ts` with the provider and the types. Verify with `IconProvider.spec.tsx`: own icon, nested provider, error text without a provider, `aria-hidden`, `1em` size, and a type test for a missing name
- [x] 1.2 Add `src/tabler-icons/index.ts` with `tablerIcons`, the `./tabler-icons` export in `package.json` and the entry in `vite.config.mts`. Verify that `pnpm build` creates `dist/tabler-icons/index.js`
- [x] 1.3 Move `react-icons` from `dependencies` to `devDependencies` (exact 5.7.0) and to optional `peerDependencies` (`^5.7.0`). Verify with `pnpm install` and an updated lockfile

## 2. Components

- [x] 2.1 Add `src/internal/renderWithIcons.tsx`. Verify that a spec using it renders `SearchInput`, and that `pnpm build` does not put the file in `dist`
- [x] 2.2 Switch `purposeIcons.tsx`, `Alert` and the icons in `actions` and `feedback` to `Icon`. Verify with their specs, including `<Button>Save</Button>` without a provider
- [x] 2.3 Switch the icons in `data` and `forms`. Verify with their specs
- [x] 2.4 Switch the icons in `layout`, `navigation` and `overlays`. Verify with their specs, and check that `git grep -l "react-icons" -- src` lists only `src/tabler-icons/` and spec files
- [x] 2.5 Run the remaining specs in `src/` and `tests/` and move those that draw built-in icons to `renderWithIcons`. Verify with `pnpm test`; accessible names and keyboard tests pass unchanged

## 3. Docs, skill and changeset

- [x] 3.1 Mount `IconProvider` with `tablerIcons` in `docs/src/entry-client.tsx`, `docs/src/entry-server.tsx` and the docs specs that need it. Change icon imports in `docs/src/app` and `docs/src/examples` to `react-icons/tb`. Verify with `pnpm docs:typecheck`, `pnpm docs:test` and `pnpm docs:build`
- [x] 3.2 Rewrite `docs/src/content/guides/icons.mdx`: provider at the root, Tabler set, one replaced icon, own set, the list of names. Add a page for `IconProvider` and the groups for `icons` and `tabler-icons`. Remove the `icons` exception from `scripts/buildCatalog.mjs` and `docs/scripts/propsDocs.mts`. Verify with `pnpm build` and `pnpm docs:test`
- [x] 3.3 Update the setup steps in `README.md`, `getting-started.mdx`, `overview.mdx` and `skills/purpose-ui/SKILL.md`, and the examples in JSDoc that name `Tb` icons. Verify with `pnpm docs:test` and by searching for leftover Tabler imports from `@ksojecki/purpose-ui/icons`
- [x] 3.4 Add a minor changeset that opens with the migration steps and a sample. Verify with `pnpm changeset status`

## 4. Package checks

- [x] 4.1 Update `scripts/treeShaking.mjs`: `Button` and `DatePicker` contain no `react-icons`, and `tablerIcons` contains some but under the size limit. Verify with `pnpm test:tree-shaking`
- [x] 4.2 Extend the import check in `scripts/packedBinsSmoke.mjs` to fail when `dist` code or types outside `dist/tabler-icons/` import `react-icons`. Verify with `pnpm test:bins`, and check that it fails with a temporary import
- [x] 4.3 Install the archive in two clean Vite and TypeScript consumers with `skipLibCheck: false`: one with `tablerIcons`, one with a Lucide set and no `react-icons`. Verify that both type-check and build, show no console errors, and draw icons at the same size
- [x] 4.4 Compare the docs site before and after in both styles, light and dark. Verify that no icon changed
- [x] 4.5 Check in a browser that Tab order and screen reader names are unchanged for `SearchInput`, `PasswordInput`, `Pagination` and `ModalWindow`. Note the result in the PR
- [x] 4.6 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins`, `pnpm test:tree-shaking`, `pnpm docs:typecheck` and `pnpm docs:test`; all pass

## Workflow follow-up

- Archive the change in the same pull request as the code.
- Propose a change in the `ksojecki` store that bumps the package and adds the provider in web-projects, web-platform and transport_map.
