# Tasks

## 1. Config and harmony

- [x] 1.1 Add optional `tint` (integer 0–100, default 25) to `ThemeConfig`, the parser and `theme-config.schema.json`; add valid and invalid cases to the schema/parser fixture table in `config.spec.ts`
- [x] 1.2 Give derived secondary and accent their own chroma and lightness in `harmony.ts` (secondary ×0.7 and +0.06 L, ×0.5 for complementary; accent ×1.25 capped at 0.3 and the gamut); keep monochromatic steps; update `harmony.spec.ts` for the new values and the gamut-edge scenario

## 2. Derived tokens in the generator

- [x] 2.1 Change the dark fill start to `min(0.85, 0.62 + 0.25 × seed L)` and the dark chroma share to 0.9 in `derive.ts`; add the "lighter seed, lighter dark fill" test
- [x] 2.2 Drive base and paper chroma from `tint` along neutral's hue (pinned neutral scales by its own chroma); test tint 0, 100 and the default against the old 0.012 cap
- [x] 2.3 Move `--navbar-bg` and `--navbar-content` to neutral's hue with tint-driven chroma; test a pinned neutral with a different hue from primary
- [x] 2.4 Add `<role>-ink` for the 8 roles (lightness walk against base-100, base-200 and the oklab soft mix) and `role-soft-share` / `highlight-share` to `tokens.ts` and `derive.ts`
- [x] 2.5 Add the chart palette (`chart-1..6` and `chart-<n>-content`) with gap-filling hues and the slot lightness table; test triadic, analogous and monochromatic hues and neighbour lightness spacing
- [x] 2.6 Add ink-on-base, ink-on-soft and chart-content pairs to `contrast.ts`; update `derive.spec.ts` so every generated pair passes AA and AAA for the fixture configs

## 3. Built-in palettes and theme.css

- [x] 3.1 Add `scripts/palette-tokens.ts` that rewrites the ink, chart and share lines between `/* derived:start */` and `/* derived:end */` in `themes/*.css`, with a `--check` mode
- [x] 3.2 Run it for `generic`, `budget`, `roadsign` and `traffic`, light and dark; add a test that runs check mode and fails on drift
- [x] 3.3 Define `--color-<role>-soft` and `--color-highlight` in `theme.css` with `color-mix(in oklab, …)`; style `::selection` and `mark` with the highlight; add a test that `theme.css` defines soft for all 8 roles
- [x] 3.4 Update the token-parity test in `css.spec.ts` for the new literal tokens
- [x] 3.5 Add a browser test comparing one computed `--color-accent-soft` with culori's oklab mix (verified once in headless Chromium: computed `#efe2dc` equals culori; the repo has no browser test runner, so no CI test was added)

## 4. Components

- [x] 4.1 Map `create` to secondary soft in `src/internal/purpose.ts`; add the `accent` tone to `Button`; make soft variants use `-soft` and `-ink` in `theme.css`; update `Button` and `Link` specs
- [x] 4.2 Switch `Link` text to `--color-<tone>-ink`; test a pale primary
- [x] 4.3 Add `tag` and `highlight` to `BadgePurpose`; add Badge tests
- [x] 4.4 Use accent for checked `Checkbox`, `Switch` and `Radio`, and for `Progress` without a status purpose; update their specs
- [x] 4.5 Use the secondary indicator for the active `Tabs` tab, and primary-soft with primary-ink for the current `SideNav` and `Menu` item; keep `aria-current`
- [x] 4.6 Use accent ink for the active `StepList` marker, and accent for the selected `DatePicker` day (no range mode exists)
- [x] 4.7 Use the neutral fill for `Tooltip` (already true: daisyUI tooltips default to `--color-neutral`; no code change)
- [x] 4.8 Default `Legend` series to `--chart-<n>`; pick the `Avatar` initials colour from a stable name hash over the chart slots; test both, including the same-name case
- [x] 4.9 Add the Tint slider to `ThemeSettings` with a label in `ThemeSettingsLabels`; update its spec
- [x] 4.10 Keyboard and screen reader check of every changed control (Checkbox, Switch, Radio, Tabs, SideNav, Menu, DatePicker, StepList): focus ring visible on the new colours, states still announced. Checked in headless Chromium on the built docs: each control shows a 3px solid outline on focus, the SideNav active link keeps `aria-current="page"`, and no changed element misses 4.5:1 in any palette. Inactive tab labels (2.95–4.35:1) and Legend percentages (3.88–4.32:1) miss it as before this change; left for a separate fix.
- [x] 4.11 Update the docs pages of every changed component (Button, Link, Badge, Checkbox, Switch, Radio, Progress, Tabs, SideNav, Menu, StepList, DatePicker, Tooltip, Legend, Avatar, ThemeSettings) and the theming guide (new tokens, `tint`, role map); update `skills/purpose-ui/SKILL.md` for the new Badge purposes and Button tone

## 5. Generator page

- [x] 5.1 Replace the tabs with a toolbar (name, contrast target, contrast status, Share, Export menu) and a control rail in `Workbench` and `ThemeGenerator`; delete `SettingsTabs.tsx` and `ExportTab.tsx`
- [x] 5.2 Replace `HarmonySelect` with six diagram buttons named by scheme; add Lightness, Vividness and Tint sliders
- [x] 5.3 Replace seed rows with swatches, short labels, hex and link toggles; typing a colour pins the seed directly; delete `useUnlinkNotice` and `UnlinkStatus` and their tests
- [x] 5.4 Show status colours as four swatches that open a colour field; corner preset as three icon buttons; border width as a two-option control; delete the radius and override fields from `ShapeControls.tsx`, keep their values on load and show "has overrides" in the rail
- [x] 5.5 Move the contrast report into a dialog opened from the contrast status, failing pairs first
- [x] 5.6 Move downloads, file loading, Use on this site and the CLI snippet into the Export menu, with a link to the theming guide
- [x] 5.7 Add Budget, Workspace and Tokens preview screens with the components listed in the spec, and the Show roles toggle with `aria-hidden` labels
- [x] 5.8 Update `ColoursTab.spec.tsx`, `generatorConfig.spec.ts` and the docs tests for the new layout; add tests for "every seed is visible" and "loaded overrides are kept"
- [x] 5.9 Keyboard and screen reader check of the rail, toolbar, Export menu and contrast dialog; check 375 px and 1440 px with the docs-site audit skill in every palette, light and dark. Checked in headless Chromium: no overflow or console errors at either width in any of the eight palettes; the contrast dialog takes focus and returns it to the status on Escape; the Export menu and swatch popovers open and their fields are reachable. The site's "Guide" eyebrow (2.95–4.35:1) misses 4.5:1 as before; left for a separate fix. Found and fixed on the way: pressed soft buttons (`aria-pressed`, `.btn-active`) kept the soft fill under daisyUI's white content text.

## 6. Release and verification

- [x] 6.1 Add a minor changeset that lists the new tokens, `tint`, the purpose and component colour changes, and tells consumers to rebuild generated CSS
- [x] 6.2 Run the theme-palette-review and component-states-gallery skills and fix any contrast or state finding Palette review: every pair passes except the daisyUI table header (`base-content/60`) in three palettes, which fails the same way on main. Its "not read" list names the chart tokens because components build `var(--chart-${n})` at runtime. States gallery (light and dark): the same findings as main (radio and tab focus, tab and menu hover, menu heights), none from this change.
- [x] 6.3 Link the build into web-projects with `pnpm ui:link`, run the Budget E2E suite against a disposable database, and record the result for the PR Result: 30 of 30 passed (2.1 min) with `pnpm ui:link` to this branch's build. No container runtime in the cloud session, so the database was a throwaway PostgreSQL 16 cluster on 127.0.0.1:55433 instead of the documented postgres:18 container.
- [x] 6.4 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, then install the archive in a clean consumer and check the new tokens resolve Lint, format, typecheck, 596 tests, build and pack pass; a fresh Vite + Tailwind consumer installed the archive, built `acme.json` with `purpose-ui-theme build` (92 of 92 pairs pass) and resolved `--color-primary-ink`, `--chart-1` and `--color-secondary-soft` in light, dark and the generic palette with no console errors.

## Workflow follow-up

- Archive this change in the same pull request as the code (`/openspec-archive-change`).
- After release, let Dependabot bump the docs package in sojecki.pl, and update web-projects with `pnpm ui:use latest`.
