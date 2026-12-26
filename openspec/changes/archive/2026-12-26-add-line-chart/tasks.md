# Tasks

Run `pnpm install --frozen-lockfile` once in a fresh worktree before the first task.

## 1. Package wiring

- [x] 1.1 Add `recharts` `3.11.3` to `devDependencies`, `^3.11.3` to `peerDependencies` and mark it optional in `peerDependenciesMeta`; add the `./charts` export, the `charts` entry and a `/^recharts(\/|$)/` external in `vite.config.mts`, and `src/charts/index.ts` with a module doc comment. Verify with `pnpm typecheck` and `pnpm build` that `dist/charts/index.js` exists

## 2. Data functions

- [x] 2.1 Add `src/charts/LineChart/chartSeries.ts`: series types, plottable-point filter, log decade axis including a given positive `yDomain`, superscript labels. Verify with `chartSeries.spec.ts` covering non-finite values, y at or below zero, 1e-30 to 1e30, empty and single-value input, and a fixed log domain
- [x] 2.2 Add to the same file the merge of series into rows sorted by x (repeated x keeps every point) and the sampling to 100 rows. Verify with specs for unsorted input, duplicate x, series with different x values, 100, 101 and 5000 rows

## 3. Component

- [x] 3.1 Add `LineChart.tsx` with JSDoc, `@default` and `@intent` tags: section and heading, lines and points from the shared rows, fixed domains, log axis, tooltip, no animation, `emptyLabel`; export it. Verify with `LineChart.spec.tsx` (stub `ResizeObserver` and size): accessible name, path and marker counts, single-point line, clip behaviour, log tick text, empty state
- [x] 3.2 Add dash patterns, marker shapes, the `Legend` with matching swatches and the hidden table. Verify with specs for one series (no legend), seven series (colour repeats, dash differs), table rows and the sampled caption
- [ ] 3.3 Keyboard and screen reader check: a spec that focuses the plot, presses the arrows and reads the `status` text in x order; then in a real browser check the focus ring, arrow keys and, with VoiceOver, the name, announcements and table. Note the result in the PR

## 4. Docs and consumers

- [x] 4.1 Add the `charts` group to `docs/src/app/content/groups.ts`, `recharts` `3.11.3` to `docs/package.json`, `components/line-chart.mdx` and `examples/line-chart/` (lines and points, log scale, empty) with synthetic data. Verify with `pnpm build`, `pnpm docs:typecheck`, `pnpm docs:test` and `pnpm docs:build`
- [x] 4.2 Add `### charts` to `skills/purpose-ui/SKILL.md` and the optional-peer rule; update the peer notes and component list in `README.md` and `docs/src/content/guides/getting-started.mdx`; add a minor changeset. Verify with `pnpm docs:test` and `pnpm format:check`
- [x] 4.3 Check the packed archive in two clean Vite consumers: without `recharts` (imports other subpaths, no peer warning, `recharts` not installed, builds) and with it (renders `LineChart`, no console errors). Verify too that only files under `dist/charts/` import `recharts`

## 5. Visual check and final run

- [x] 5.1 Check the docs page in every palette, light and dark, both styles, at 375px and in print preview, with one, two and seven series; commit screenshots under `docs/screenshots/line-chart/` (new component, so there is no "before")
- [x] 5.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins` and `pnpm docs:test`; all pass

## Workflow follow-up

- Archive the change in the same pull request as the code.
- Follow-up change: raise the light-mode contrast of the chart tokens to 3:1.
