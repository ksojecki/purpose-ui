---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

Secondary, accent and neutral now show up in components, and the theme generator page is simpler.

- New tokens in every palette and generated theme: `--color-<role>-ink` (role colour as text that meets the contrast target on base-100, base-200 and the soft fill), `--chart-1` to `--chart-6` with `--chart-<n>-content`, and the `--role-soft-share` and `--highlight-share` mix ratios. `theme.css` computes `--color-<role>-soft` and `--color-highlight` from them.
- Theme configs take `tint` (0 to 100, default 25): how much of the neutral hue the surfaces and the navbar take. `ThemeSettings` shows a Tint slider when `labels.tint` is set.
- Generated themes: secondary is calmer and accent stronger than primary; dark fills keep a lighter seed lighter; the navbar follows neutral, not primary.
- `create` buttons are soft secondary. `Button` and `Link` take `tone="accent"`. `Badge` takes `purpose="tag"` (secondary) and `purpose="highlight"` (accent). Checked checkboxes, Progress without a purpose, the active StepList step and the selected DatePicker day use accent; the checked Switch knob and Radio dot use the accent ink, which stays visible on white with a pale accent. Soft buttons and badges, links, the selected tab, and the active Menu and SideNav items use the role `ink` and `soft` tokens. Legend items without a colour and Avatar fallbacks use the chart colours.
- Pressed soft buttons (`aria-pressed="true"` or `.btn-active`) are filled instead of keeping the soft fill under white text.
- The contrast report also checks selected text on `--color-highlight`, and the generator lowers `--highlight-share` until it passes, using the final colours when a theme overrides accent, base-100 or base-content. Soft and highlight pairs are measured on the unrounded mix; a share given as an alias is followed, and one that is not a plain percentage fails. A highlight that comes out the same as base-100 fails, because the selection would not show.
- Rebuild CSS made with `purpose-ui-theme build` so it has the new tokens; older generated files fall back to the role colours.
- Docs: the theme generator has a toolbar, one control rail (harmony diagrams, Lightness, Vividness and Tint, seed swatches with link toggles) and Budget, Workspace and Tokens previews with a Show roles switch. The contrast report opens from the toolbar status; downloads, loading and the CLI snippet are in the Export menu.
