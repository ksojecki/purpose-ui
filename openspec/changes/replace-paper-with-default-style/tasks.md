# Tasks

## 1. Font

- [ ] 1.1 Copy Inter variable `latin` and `latin-ext` woff2 files from `@fontsource-variable/inter` into `assets/fonts/`, with their `unicode-range`, and replace `assets/fonts/OFL.txt` with Inter's licence
- [ ] 1.2 Delete `assets/fonts/Karla[wght].ttf`; switch the `@font-face` and root `font-family` in `theme.css` to Inter (`--font-sans`), keeping `--font-karla` out
- [ ] 1.3 Update the README font note and the Getting started guide

## 2. theme.css default style

- [ ] 2.1 Declare `--hairline` on `:root, [data-theme]`; set the page (`html`, `body`) background to `base-100`
- [ ] 2.2 Headings: letter spacing −0.022em and weight 650
- [ ] 2.3 Buttons: weight 550, field radius, top highlight and 1px shadow on solid buttons, no border on resting soft buttons, hairline edge on the default tone, neutral soft tint at 6% base content; remove the paper ghost hover rule
- [ ] 2.4 Fields: remove the inset highlight; add the border-plus-halo focus and a forced-colors outline; buttons, links and other focusables keep a 2px outline
- [ ] 2.5 Cards: hairline border, box radius, `--paper-shadow`
- [ ] 2.6 Soft alerts: role border at 30% and role ink on the icon
- [ ] 2.7 Badges as pills; table header small and muted, hairline rows, hover tint; rounded menu items
- [ ] 2.8 Navbar: remove the texture image and the inset highlight; dialogs: 1rem radius and deeper soft shadow
- [ ] 2.9 Set the built-in palettes' radii to selector/field 0.5rem and box 0.75rem, and match the generator's `soft` radius preset

## 3. Generator and palettes

- [ ] 3.1 Change the light and dark depth values in `src/internal/theme-generator/derive.ts`
- [ ] 3.2 Update the depth tokens in all eight blocks of `themes/*.css` and run `scripts/palette-tokens.mts`
- [ ] 3.3 Add a test that generated depth tokens equal the built-in `generic` and `generic-dark` values; update existing generator snapshots

## 4. Alert

- [ ] 4.1 Default `variant` to `'soft'` in `src/feedback/Alert.tsx` and its JSDoc
- [ ] 4.2 Review `Toast`, `ConfirmDeletePanel` and `FormActions`: pass `variant="solid"` where the message must stay solid (toasts), leave the rest soft
- [ ] 4.3 Update `Alert.spec.tsx` for the default and the solid variant; check screen reader roles are unchanged
- [ ] 4.4 Update the Alert docs page and examples

## 5. Docs and skills

- [ ] 5.1 Update the Theming guide (depth tokens, focus, hairline) and the theme-generator page
- [ ] 5.2 Update `skills/purpose-ui/SKILL.md` (Alert default) and `skills/purpose-ui-theming/SKILL.md` (style description)
- [ ] 5.3 Check `docs/src/styles.css` and the generator workbench for paper-specific rules
- [ ] 5.4 Add a changeset (minor) that says the look and the Alert default change

## 6. Verification

- [ ] 6.1 Run `theme-palette-review`, `component-states-gallery` and `docs-site-audit` across palettes, light and dark, 375px and 1280px; fix any 3:1 or 4.5:1 failures
- [ ] 6.2 Keyboard pass: focus visible on buttons, links, fields, checkboxes, menus and dialogs; screen reader check that Alert roles and live regions are unchanged
- [ ] 6.3 Commit inspected screenshots under `docs/screenshots/default-style/` (light, dark, 375px)
- [ ] 6.4 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins`, `pnpm docs:test`
- [ ] 6.5 Archive the change in the same pull request
