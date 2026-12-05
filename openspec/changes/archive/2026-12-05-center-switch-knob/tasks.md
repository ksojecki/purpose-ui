# Tasks

## 1. Knob

- [x] 1.1 Round `--toggle-p` in `theme.css`; even the Tactile recess and knob sheen. `src/forms/Switch.spec.tsx` pins both rules.

## 2. Regression check

- [x] 2.1 Add `scripts/controlGeometry.mjs` and `pnpm test:geometry`, and run it in CI after the docs build. It passes on this branch and reported 32 half-pixel edges with the rounding removed.

## 3. Delivery

- [x] 3.1 Screenshot the switch at 8× in both styles, light and dark, under `docs/screenshots/tactile-polish/`. `pnpm lint`, `pnpm format:check`, `pnpm test` pass.

## Workflow follow-up

- Archive this change in the same PR.
