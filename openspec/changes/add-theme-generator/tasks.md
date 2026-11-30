# Tasks

## 1. Config and generator core

- [ ] 1.1 Add `culori` 4.0.2 (exact) and `@types/culori`, plus the `theme-generator/index` Vite entry and `./theme-generator` export, and verify `pnpm build` emits `dist/theme-generator/index.js` and component chunks do not import `culori`
- [ ] 1.2 Implement `parseThemeConfig` in `src/internal/theme-generator/` with located `ThemeConfigError` issues and `defaultThemeConfig` (generic seeds), and verify `config.spec.ts` covers the minimal config, every optional field, bad colour, bad name, unknown version and unknown override token
- [ ] 1.3 Write `theme-config.schema.json`, export it, add it to `files`, and verify a spec validates the same valid/invalid fixture table against the schema and the parser with identical outcomes
- [ ] 1.4 Implement OKLCH derivation for role fills, content colours, base ramp and shared tokens (design: Derivation in OKLCH), and verify specs for hue held within 3°, token parity with `themes/generic.css` blocks, and the `generic` seeds producing values within ΔE 0.05 (OKLab) of the hand-written `generic` palette
- [ ] 1.5 Implement the contrast report and adjustment loop for `AA`/`AAA`, focus ring and boundary pairs, and overrides applied verbatim, and verify specs for the light-yellow warning seed, `#888888` as primary (text pair and focus ring both pass), `--ink-muted` on both bases in dark, `AAA`, an override that fails, and 200 random seed sets that all pass `AA`
- [ ] 1.6 Implement `themeCss` in the `themes/*.css` layout with the generated header, and verify a spec that output is byte-identical across runs and that a Tailwind build of `@plugin 'daisyui' { themes: false; }` + `theme.css` + the output compiles

## 2. CLI

- [ ] 2.1 Implement `purpose-ui-theme` (`init`, `build`, `check`, `--allow-contrast-failures`, exit codes 0/1/2/3, atomic write) in `src/theme-generator/cli.ts`, with the Vite entry and `bin`, and verify `cli.spec.ts` runs the built CLI in a temp dir for each command and exit code, including that a failed `build` leaves the old file untouched
- [ ] 2.2 Verify the packed tarball in a clean consumer: `pnpm pack`, install it in a temp project with Tailwind and daisyUI, run `npx purpose-ui-theme init && npx purpose-ui-theme build purpose-ui.theme.json -o acme.theme.css`, and build a page with `data-theme="acme"`

## 3. ColorInput

- [ ] 3.1 Add `ColorInput` to `src/forms/` and export it from `forms/index.ts`, and verify `ColorInput.spec.tsx` covers swatch → text, text → swatch, lowercase normalisation, `#rgb`, invalid partial text (`aria-invalid`, no `onChange`) and labels inside `Field`
- [ ] 3.2 Add the `color-input` docs page with examples and JSDoc on props, and verify `tests/docs-coverage.spec.ts` and `tests/prop-defaults.spec.ts` pass
- [ ] 3.3 Check `ColorInput` with keyboard only (Tab reaches the swatch and text field, Enter/Space opens the picker) and with a screen reader (names "Primary" and "Primary colour picker"), in every palette, light and dark

## 4. Docs theme generator page

- [ ] 4.1 Add `docs/src/pages/theme-generator.astro`, the `ThemeGenerator` island and a "Tools" nav section, and verify `pnpm build:docs` emits `theme-generator/index.html` and the sidebar links to it
- [ ] 4.2 Build controls for every config field and the scoped light/dark previews (side by side on wide screens, switch on narrow), and verify in the browser that changing primary updates both previews, including the focus ring of a focused control, and that the site theme stays as chosen in the header
- [ ] 4.3 Add the contrast report with text pass/fail labels, and verify an override that fails shows the failing pair, its ratio and the CLI note
- [ ] 4.4 Add export and restore: download JSON and CSS, load file with located errors, copy share link, storage restore (hash before storage), and the CLI command and imports for the current name. Verify in the browser the file round trip, a share link in a fresh profile, and an invalid file leaving the setup unchanged
- [ ] 4.5 Copy `theme-config.schema.json` into `docs/public/` at build, and verify a spec that the two files are identical and that the built site serves `/theme-config.schema.json`
- [ ] 4.6 Add the "Your own palette" section to `docs/src/content/guides/theming.mdx`, and a usage line to `README.md`. Verify the guide commands run as written in the clean consumer from 2.2
- [ ] 4.7 Check the page with keyboard and a screen reader, on a narrow screen, and with the site in every palette, light and dark

## 5. Release and checks

- [ ] 5.1 Add a minor changeset for `@ksojecki/purpose-ui` (theme config, generator, CLI, `ColorInput`), and verify `pnpm changeset status` lists a minor bump
- [ ] 5.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, and verify all pass
- [ ] 5.3 Build sojecki.pl with `UI_REF=<branch>` and verify `dist/ui/theme-generator/` and `dist/ui/theme-config.schema.json` exist

## Workflow follow-up

- Archive the change in the implementing PR, as AGENTS.md requires.
- After promotion to `main`, check that sojecki.pl/ui/theme-generator/ and the schema URL are live.
