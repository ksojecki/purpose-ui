# Tasks

## 1. Config and generator core

- [x] 1.1 Add `culori` 4.0.2 (exact) and `@types/culori`, plus the `theme-generator/index` Vite entry and `./theme-generator` export, and verify `pnpm build` emits `dist/theme-generator/index.js` and component chunks do not import `culori`
- [x] 1.2 Implement `parseThemeConfig` in `src/internal/theme-generator/` with located `ThemeConfigError` issues and `defaultThemeConfig` (generic seeds), and verify `config.spec.ts` covers the minimal config, every optional field, bad colour, bad name, unknown version and unknown override token
- [x] 1.3 Write `theme-config.schema.json`, export it, add it to `files`, and verify a spec validates the same valid/invalid fixture table against the schema and the parser with identical outcomes
- [x] 1.4 Implement OKLCH derivation for role fills, content colours, base ramp and shared tokens (design: Derivation in OKLCH), and verify specs for hue held within 3°, token parity with `themes/generic.css` blocks, and the `generic` colours producing role fills within ΔE 0.07 and base colours within ΔE 0.03 (OKLab) of the hand-written `generic` palette
- [x] 1.5 Implement the contrast report and adjustment loop for `AA`/`AAA`, focus ring and boundary pairs, and overrides applied verbatim, and verify specs for the light-yellow warning seed, `#888888` as primary (text pair and focus ring both pass), `--ink-muted` on both bases in dark, `AAA`, an override that fails, and 200 random seed sets that all pass `AA`
- [x] 1.6 Implement `themeCss` in the `themes/*.css` layout with the generated header, and verify a spec that output is byte-identical across runs and that a Tailwind build of `@plugin 'daisyui' { themes: false; }` + `theme.css` + the output compiles (checked in the clean consumer, 2.2)

## 2. CLI

- [x] 2.1 Implement `purpose-ui-theme` (`init`, `build`, `check`, `--allow-contrast-failures`, exit codes 0/1/2/3, atomic write) in `src/theme-generator/cli.ts`, with the Vite entry and `bin`, and verify `cli.spec.ts` runs the CLI in a temp dir for each command and exit code (the built `bin` is run in 2.2), including that a failed `build` leaves the old file untouched
- [x] 2.2 Verify the packed tarball in a clean consumer: `pnpm pack`, install it in a temp project with Tailwind and daisyUI, run `npx purpose-ui-theme init && npx purpose-ui-theme build purpose-ui.theme.json -o acme.theme.css`, and build a page with `data-theme="acme"`

## 3. ColorInput

- [x] 3.1 Add `ColorInput` to `src/forms/` and export it from `forms/index.ts`, and verify `ColorInput.spec.tsx` covers swatch → text, text → swatch, lowercase normalisation, `#rgb`, invalid partial text (`aria-invalid`, no `onChange`) and labels inside `Field`
- [x] 3.2 Add the `color-input` docs page with examples and JSDoc on props, and verify `tests/docs-coverage.spec.ts` and `tests/prop-defaults.spec.ts` pass (JSDoc and `prop-defaults` done here; the page moves to web-projects with group 4)
- [x] 3.3 Check `ColorInput` with keyboard only (Tab reaches the swatch and text field, Enter/Space opens the picker) and with a screen reader (names "Primary" and "Primary colour picker"), in every palette, light and dark

## 4. Docs theme generator page

Blocked by: ksojecki/purpose-ui#41 moved the docs to ksojecki/web-projects `apps/ui-docs/web`; this group is implemented there once a purpose-ui build with `theme-generator` is installed. Owner: Devin (requested by Kamil). Next check: after this PR merges and the `next` dev build publishes.

- [x] 4.1 Add `docs/src/pages/theme-generator.astro`, the `ThemeGenerator` island and a "Tools" nav section, and verify `pnpm build:docs` emits `theme-generator/index.html` and the sidebar links to it
- [x] 4.2 Build controls for every config field and the scoped light/dark previews (side by side on wide screens, switch on narrow), and verify in the browser that changing primary updates both previews, including the focus ring of a focused control, and that the site theme stays as chosen in the header
- [x] 4.3 Add the contrast report with text pass/fail labels, and verify an override that fails shows the failing pair, its ratio and the CLI note
- [x] 4.4 Add export and restore: download JSON and CSS, load file with located errors, copy share link, storage restore (hash before storage), and the CLI command and imports for the current name. Verify in the browser the file round trip, a share link in a fresh profile, and an invalid file leaving the setup unchanged
- [x] 4.5 Keep a copy of `theme-config.schema.json` in `docs/public/`, and verify a spec that the two files are identical and that the built site serves `/theme-config.schema.json`
- [x] 4.6 Add the "Your own palette" section to `docs/src/content/guides/theming.mdx`, and a usage line to `README.md`. Verify the guide commands run as written in the clean consumer from 2.2
- [x] 4.7 Check the page with keyboard and a screen reader, on a narrow screen, and with the site in every palette, light and dark (checked with keyboard and the Chrome accessibility tree; spoken output in a standalone screen reader not tested)

## 5. Release and checks

- [x] 5.1 Add a minor changeset for `@ksojecki/purpose-ui` (theme config, generator, CLI, `ColorInput`), and verify `pnpm changeset status` lists a minor bump
- [x] 5.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, and verify all pass
- [ ] 5.3 Build sojecki.pl with `UI_REF=<branch>` and verify `dist/ui/theme-generator/` and `dist/ui/theme-config.schema.json` exist

## Workflow follow-up

- Archive the change in the implementing PR, as AGENTS.md requires.
- After promotion to `main`, check that sojecki.pl/ui/theme-generator/ and the schema URL are live.
