# Proposal

## Why

The library has colour tokens for charts and a `Legend`, but no chart. A private app has a small line chart built on Recharts; moving it here gives every app the same theme colours, keyboard support and text alternative.

## What Changes

- New export subpath `@ksojecki/purpose-ui/charts` with one component, `LineChart`: named series drawn as lines or points, numeric x and y axes, a linear or base-10 logarithmic y axis.
- Props: `label`, `series`, `xDomain`, `yDomain`, `xTicks`, `yScale`, plus `emptyLabel` for the text shown when there is nothing to plot.
- `recharts` ^3.11.3 becomes an optional peer dependency. Only the `charts` subpath imports it.
- Docs page, `charts` group in the docs navigation, usage skill entry, README and Get started install notes.
- Public API: additive (a new subpath and component). Semver: minor. Nothing breaks for apps that do not import `charts`.

## Capabilities

### New Capabilities

- `ui-charts`: what `LineChart` draws and how it behaves for keyboard, screen reader and theme.

### Modified Capabilities

- `ui-release`: adds a requirement that `recharts` is an optional peer needed only by `charts`.

## Impact

- `src/charts/` (new), `vite.config.mts`, `package.json`, `pnpm-lock.yaml`.
- `docs/` (page, examples, group, `package.json`, a `recharts` dev dependency), `skills/purpose-ui/SKILL.md`, `README.md`, a changeset.
- New dependency: Recharts 3.11.3, MIT, latest on npm when checked on 2026-12-26. A bundle of the parts used is about 126 kB gzipped, without React.
