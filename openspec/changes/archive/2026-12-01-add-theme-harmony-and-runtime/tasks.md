# Tasks

## 1. Colour harmony in the generator

- [x] 1.1 Add `src/internal/theme-generator/harmony.ts` with `HARMONY_SCHEMES` and `harmonySeeds`, export them from `theme-generator/index.ts`, and verify `harmony.spec.ts` checks every scheme's hue offsets within 3°, the monochromatic lightness steps, neutral chroma and lightness, and an achromatic base
- [x] 1.2 Accept `harmony` in `parseThemeConfig` (optional `colors` when present, pinned seeds win, located issues for a bad base or scheme, and `colors.primary` still required without harmony), and verify `config.spec.ts` covers harmony only, harmony plus pinned seeds, neither, and an unknown scheme
- [x] 1.3 Add `harmony` to `theme-config.schema.json` and the `docs/public/` copy, and verify the schema/parser fixture table gains the harmony cases with identical outcomes and the copy spec still passes
- [x] 1.4 Verify generation with harmony: a spec that 200 random bases × 6 schemes all pass `AA`, and that `purpose-ui-theme build` on a harmony-only config writes CSS (run in `cli.spec.ts`)

## 2. Runtime theming entry

- [x] 2.1 Add the `theming` Vite entry, the `./theming` export and `src/theming/index.ts`, and verify `pnpm build` emits `dist/theming/index.js` and component chunks do not import `culori`
- [x] 2.2 Implement `themeStyleText`, `applyTheme` and `removeTheme` in `src/internal/theming/`, and verify specs for rule selectors, token order, `color-scheme`, a single replaced adopted stylesheet, removal and the refused built-in names
- [x] 2.3 Implement `readStoredTheme`, `storeTheme`, `clearStoredTheme` and `themeName`, and verify specs for a round trip, a corrupt entry, a throwing `localStorage`, and CSS regenerated for another `generator` version without writing storage
- [x] 2.4 Implement `useStoredTheme`, and verify `useStoredTheme.spec.tsx` covers setters applying CSS and `data-theme`, `setDataTheme: false` leaving `data-theme` alone, `system` following a mocked `matchMedia` change, a `storage` event from another tab, and `clear`
- [x] 2.5 Add `theme-init.js` at the package root with the `./theme-init.js` export and `files` entry, and verify a spec that runs it in jsdom with `data-storage-key` (with and without `data-apply-theme`, and with no or a corrupt entry) and checks it matches `storeTheme` and `applyTheme` output
- [ ] 2.6 Verify the packed tarball in a clean Vite + Tailwind + daisyUI consumer: `useStoredTheme` restyles a `Button`, and `theme-init.js` served as a static file applies a stored theme before first paint under a `script-src 'self'; style-src 'self'` CSP with no CSP violation reported

## 3. ThemeSettings

- [x] 3.1 Add `ThemeSettings` to `src/internal/theming/`, export it from `theming`, add JSDoc on props, and verify `ThemeSettings.spec.tsx` covers base colour and scheme changes calling `onChange`, swatch role names, and labels coming only from props
- [x] 3.2 Add the `theme-settings` docs page with examples, and verify `docs/src/app/coverage.spec.ts` and `tests/prop-defaults.spec.ts` pass
- [x] 3.3 Check `ThemeSettings` with keyboard only and a screen reader (names from `labels`, swatches announced by role), at 375px, and in every palette, light and dark (checked with keyboard and the Chrome accessibility tree; spoken output in a standalone screen reader not tested)

## 4. Docs site

- [x] 4.1 Add the harmony group, pinned seeds and "Reset to harmony" to the theme generator page from `add-theme-generator` group 4, and verify in the browser that changing the base updates all unpinned seeds, a pinned accent survives a scheme change, and the exported JSON holds the harmony and only pinned seeds
- [x] 4.2 Add "Use on this site" and "Remove custom theme", the `custom` palette in `themeChoice.ts`, "Custom" or the generator link in `ThemeMenu`, and the package `theme-init.js` in `index.html`, and verify specs for `themeChoice` and `ThemeMenu`, then check in the browser that a saved theme restyles a component page in light and dark and reloads with no flash of `generic`, that picking Budget after saving Custom survives a reload, that a corrupt custom entry falls back to `generic`, and that removing Custom in one tab moves an open tab using it to `generic`
- [x] 4.3 Add the runtime section (`applyTheme`, `useStoredTheme`, `theme-init.js`, CSP note) and the harmony config to `docs/src/content/guides/theming.mdx`, plus a README usage line, and verify the guide snippets run in the clean consumer from 2.6
- [x] 4.4 Check the generator page and Theme menu with keyboard and a screen reader, at 375px, and in every palette, light and dark (checked with keyboard and the Chrome accessibility tree; spoken output in a standalone screen reader not tested)

## 5. Release and checks

- [x] 5.1 Add a minor changeset for `@ksojecki/purpose-ui` (harmony config, `theming` entry, `theme-init.js`, `ThemeSettings`; a harmony config needs `>=0.5.0`), and verify `pnpm changeset status` lists a minor bump
- [x] 5.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm docs:test`, and verify all pass

## Workflow follow-up

- Archive `add-theme-generator` first, then this change, in the implementing PRs as AGENTS.md requires.
- After promotion to `main`, check that sojecki.pl/ui offers the Custom palette.
- Propose budget adoption (`useStoredTheme` and `ThemeSettings` in settings, next to `ThemeOptions`) in web-projects.
