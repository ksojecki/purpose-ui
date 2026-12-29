# Tasks

## 1. Colour scheme store

- [x] 1.1 Move `COLOR_SCHEMES` and `ColorScheme` to `src/internal/theming/colorScheme.ts` and update their importers; `src/theming/index.ts` still exports both. Verify with `pnpm typecheck` and the theming specs, and check that `ColorSchemeOptions.tsx` no longer reaches `storedTheme.ts` through its imports
- [x] 1.2 Add the store and `ColorSchemeContext` in `src/internal/theming/`: subscribe, `storage` events, memory when storage throws, and an apply step that writes `data-theme` only if it differs. Verify with a spec that covers the stored, missing and invalid values, another tab, and blocked storage

## 2. Provider

- [x] 2.1 Export `reactRouter` from `src/react-router/` and use it in `ReactRouterProvider`. Verify with the existing `ReactRouterProvider.spec.tsx`
- [x] 2.2 Add `src/provider/` with `PurposeUIProvider`, `useColorScheme` and their types, with JSDoc and an `@intent` tag. Verify with `PurposeUIProvider.spec.tsx`: every scenario in the `ui-provider` spec, including a type test for missing `icons`, and a server render plus hydration that records each change to `data-theme`
- [x] 2.3 Add the `./provider` export in `package.json` and the entry in `vite.config.mts`. Verify that `pnpm build` creates `dist/provider/index.js` and its declarations
- [x] 2.4 Name `PurposeUIProvider` in the error of `src/internal/Icon.tsx`. Verify with `IconProvider.spec.tsx`
- [x] 2.5 Add a `PurposeUIProvider` probe to `scripts/treeShaking.mjs` that allows no `culori`, `react-icons` or `react-router`. Verify with `pnpm test:tree-shaking`, and check that it fails with a temporary import of `storedTheme.ts`
- [x] 2.6 Add the docs page for `PurposeUIProvider` and the `provider` group, and list both in `skills/purpose-ui/SKILL.md`. Switch the client and server entries in `docs/src` to the provider, without `colorScheme`. Verify with `pnpm build`, `pnpm docs:typecheck`, `pnpm docs:test` and `pnpm docs:build`

## 3. ColorSchemeOptions and first paint

- [x] 3.1 Let `ColorSchemeOptions` take both `palette` and `storageKey` or neither, and use the provider's store without them. Verify that the current specs pass unchanged, and add specs for the provider's settings, one prop alone (type test), no settings, and choosing an option with the keyboard
- [x] 3.2 Add the `data-palette` mode to `theme-init.js`. Verify in `theming.spec.ts` with light, dark, system over an existing `data-theme`, blocked storage, and the unchanged custom theme cases
- [x] 3.3 Update `color-scheme-options.mdx`, the first paint section of `theming.mdx` and `skills/purpose-ui-theming/SKILL.md`: the provider's `colorScheme`, the script tag with `data-palette`, and omitting `colorScheme` with `useStoredTheme`. Replace the advice to write an inline script. Copy the new `theme-init.js` to `docs/public/purpose-ui-theme-init.js`. Verify with `pnpm docs:test`

## 4. Setup docs and changeset

- [x] 4.1 Use `PurposeUIProvider` in the setup steps of `README.md`, `getting-started.mdx`, `overview.mdx`, `icons.mdx` and `skills/purpose-ui/SKILL.md`. Say on the `IconProvider` and `ReactRouterProvider` pages that they serve a part of an app. Verify with `pnpm docs:test`
- [x] 4.2 Add a minor changeset with the setup sample. If `.changeset/icon-provider.md` is still unreleased, point its migration steps to `PurposeUIProvider`. Verify with `pnpm changeset status`

## 5. Integration checks

- [x] 5.1 Install the archive in two clean Vite and TypeScript consumers with `skipLibCheck: false`: one with `tablerIcons`, `reactRouter` and `colorScheme`, one with its own icon set and neither optional peer. Verify that both type-check, build and show no console errors
- [x] 5.2 In a browser, load the first consumer with a stored `dark` choice and the script. Verify that no light frame appears, then operate `ColorSchemeOptions` with the keyboard and check that a screen reader gets each option's name and pressed state. Note the result in the PR
- [x] 5.3 Compare the docs site before and after in both styles, light and dark. Verify that nothing changed
- [x] 5.4 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins`, `pnpm test:tree-shaking`, `pnpm docs:typecheck` and `pnpm docs:test`; all pass

## Workflow follow-up

- Archive the change in the same pull request as the code.
- Propose a change in the `ksojecki` store that adds `PurposeUIProvider` when web-projects, web-platform and transport_map upgrade.
