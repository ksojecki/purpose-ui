# Tasks

## 1. Font

- [ ] 1.1 Copy Inter variable `latin` and `latin-ext` woff2 files from `@fontsource-variable/inter` into `assets/fonts/`, with their `unicode-range`, and replace `assets/fonts/OFL.txt` with Inter's licence
- [ ] 1.2 Delete `assets/fonts/Karla[wght].ttf`; switch the `@font-face` rules and root `font-family` in `theme.css` to Inter (`--font-sans`)
- [ ] 1.3 Update the README font note and the Getting started guide

## 2. theme.css default style

- [ ] 2.1 Declare `--hairline` on `:root, [data-theme]`; set the page (`html`, `body`) background to `base-100`
- [ ] 2.2 Headings: letter spacing −0.022em and weight 650
- [ ] 2.3 Buttons: weight 550, field radius, top highlight and 1px shadow on solid buttons, no border on resting soft buttons, hairline edge on the default tone, neutral soft tint at 6% base content; remove the paper ghost hover rule
- [ ] 2.4 Keep `--control-border` on `.btn-default[aria-pressed='true']` (SegmentedControl selected option)
- [ ] 2.5 Fields: remove the inset highlight; keep the 3px outline and add the primary-ink border on focus. Keep the navbar focus rule winning (no new focus rule may outrank `.paper-navbar :focus-visible`)
- [ ] 2.6 Cards: hairline border, box radius, `--paper-shadow`
- [ ] 2.7 Soft alerts: scope the rule to `.alert-soft:is(.alert-info, .alert-success, .alert-warning, .alert-error)`; colour only `.alert > [data-alert-icon]`
- [ ] 2.8 Badges as pills; table header small and muted, hairline rows, hover tint; rounded menu items
- [ ] 2.9 Navbar: remove the texture image and the inset highlight; dialogs: 1rem radius and deeper soft shadow
- [ ] 2.10 Set the built-in palettes' radii to selector/field 0.5rem and box 0.75rem, and match the generator's `soft` radius preset

## 3. Framed surfaces

- [ ] 3.1 Move separating `border-base-300` edges to `border-(--hairline)` in `Section`, `PageHeader`, `Metric` (boxed), `Popover`, `Dropdown`, `ComboboxList`, `Disclosure`, `BottomSheet`, `ConsentBanner`, `SideNav`, `StepList` and `EmptyState`; update their specs where they assert class names
- [ ] 3.2 Hero page: say that `plain` is the usual choice and `filled` is a band

## 4. Generator and palettes

- [ ] 4.1 Change the light and dark depth values in `src/internal/theme-generator/derive.ts`
- [ ] 4.2 Update the depth tokens in all eight blocks of `themes/*.css` and run `scripts/palette-tokens.mts`
- [ ] 4.3 Add a test that generated depth tokens equal the built-in `generic` and `generic-dark` values; update existing generator tests

## 5. Alert and notifications

- [ ] 5.1 `Alert`: add `emphasis?: 'high' | 'normal'` (resolution: emphasis, then deprecated `variant`, then `normal`); mark `variant` `@deprecated`; export `AlertEmphasis`
- [ ] 5.2 Add the alert purpose icon map in `src/internal/purposeIcons.tsx` and render it in a `data-alert-icon` wrapper with `aria-hidden`; add `icon?: ReactNode | false`
- [ ] 5.3 `Toast`: `emphasis="high"`. `FormActions` error and `ConfirmDeletePanel` error: `emphasis="high"`. `ConfirmDeletePanel` warning and `ErrorState`: `emphasis="normal"`
- [ ] 5.4 Tests: `Alert.spec.tsx` (default soft, high, deprecated variant, emphasis wins, icon per purpose, `icon={false}`, roles and live regions unchanged); variant-class tests in `ToastProvider.spec.tsx`, `FormActions.spec.tsx`, `ConfirmDeletePanel.spec.tsx`, `StateComponents.spec.tsx`; a test that a retry or dismiss icon inside an alert does not get the alert icon colour
- [ ] 5.5 Docs: Alert page (emphasis section with the context table, an example with `emphasis="high"`, replace `examples/alert/soft.tsx`), Toast page, Purposes guide; give the theme builder's own alerts (`ThemeGenerator.tsx`, `ContrastDialog.tsx`) explicit emphasis

## 6. Docs and skills

- [ ] 6.1 Theming guide: depth tokens, `--hairline`, focus, add alerts to the soft-fill users; theme-generator page
- [ ] 6.2 `skills/purpose-ui/SKILL.md`: Alert `emphasis` and its defaults, replacing variant advice; `skills/purpose-ui-theming/SKILL.md`: Inter instead of Karla, `--hairline` in the token list
- [ ] 6.3 Check `docs/src/styles.css` and the generator workbench for paper-specific rules
- [ ] 6.4 Add a changeset (minor): the new look, Alert's soft default, `emphasis` and `icon`, `variant` deprecated

## 7. Verification

- [ ] 7.1 Run `theme-palette-review`, `component-states-gallery` and `docs-site-audit` across palettes, light and dark, 375px and 1280px. Add pairs: text on soft alert tints, toast fill against base-100, pressed SegmentedControl edge against its track, navbar focus ring on navbar-bg, focused field border. Fix any 3:1 or 4.5:1 failure
- [ ] 7.2 Keyboard pass: focus visible on buttons, links, fields, checkboxes, menus, navbar and dialogs; screen reader check that Alert and Toast roles and live regions are unchanged and alert icons are not announced
- [ ] 7.3 Commit inspected screenshots under `docs/screenshots/default-style/` (light, dark, 375px), including alerts, toasts and SegmentedControl
- [ ] 7.4 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins`, `pnpm docs:test`
- [ ] 7.5 Archive the change in the same pull request
