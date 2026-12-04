# Tasks

## 1. Generator and stylesheet

- [x] Add the optional enum to the config type, validator and published schema. Cover omitted, explicit Default, Tactile and invalid values in generator and CLI tests.
- [x] Derive Tactile defaults for each scheme before merging overrides. Test a custom palette with distinct overrides in both schemes. Add byte-for-byte regression coverage against pre-change Default CSS.
- [x] Apply depth to shared styles and add component hooks where necessary. Test changed components next to their sources. Check all three navbar variants and their configured colours, keyboard focus, pressed and selected states, disabled states and screen reader semantics in both schemes.

## 2. Documentation

- [x] Add the style control and verify live preview, config/CSS export and old or new saved and shared config restore.
- [x] Add the generic comparison and update the theming guide and affected component pages. Inspect screenshots in both schemes and check headers at 375 px. Use synthetic data.

## 3. Delivery

- [x] Add a minor changeset. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm docs:test`, `pnpm docs:build`, `pnpm pack` and `pnpm test:bins`. Install the tarball in a clean consumer and check the CSS there.
- [x] Open the implementation PR against `main`. Include the docs preview and embed inspected screenshots under `docs/screenshots/tactile/`. Check that they render in the PR. Review automated findings, fix confirmed issues and rerun affected checks. Archive the OpenSpec change in the implementation PR.
