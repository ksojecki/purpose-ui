# Proposal

## Why

The shared stylesheet (`theme.css`) draws every component as printed paper: a grey canvas under bordered sheets, a textured navbar, grey bordered secondary buttons, solid colour alerts and the Karla font. Next to current interfaces this looks dated. A prototype that only restyles `theme.css` and reads the existing palette tokens looked current in every palette, light and dark, so the library can replace the paper look without touching the colour system or the theme generator's colour logic.

A review of the prototype found that the alert part needs rules, not only CSS. Toasts and errors that block a submit would turn pale. Soft warning and soft error differ only by a faint hue. Apps would have had to pass `variant`, which the usage guide tells them not to write.

## What Changes

- Replace the paper style in `theme.css` with a new style called **default**. There is one style; nothing is opt-in and there is no `data-style` attribute.
  - One flat canvas: the page background is `base-100`. Cards and framed surfaces (framed `Section` and `PageHeader`, boxed `Metric`, `Popover`, `Dropdown`, `Combobox` list, `Disclosure`, `BottomSheet`, `ConsentBanner`, `SideNav`, `StepList` and `EmptyState`) and table rows and menus are separated by hairlines instead of grey canvas bands.
  - Inter replaces Karla as the bundled font (variable weight, OFL). Headings get tighter letter spacing.
  - Buttons: medium weight, 8px corners. Solid buttons get a faint top highlight and a 1px shadow. Resting soft buttons lose their border and keep only the tint. Default-tone buttons get a hairline border, except a pressed one, which keeps the 3:1 control border so selected states (such as `SegmentedControl`) stay visible.
  - Focus keeps today's 3px outline everywhere, including the navbar's own focus colour. Focused fields also switch their border to the primary ink.
  - Cards: hairline border, 12px corners, a barely visible shadow.
  - Badges are pills. Table headers are small and muted, with hairline rows and a row hover tint. Menu items are rounded.
  - The navbar loses its paper texture. Dialogs get larger corners and a softer, deeper shadow.
- `Alert` gets a loudness model like `Button`:
  - New `emphasis` prop: `high` renders solid, `normal` renders soft. `variant` is deprecated and still works.
  - Without `emphasis` or `variant`, an inline `Alert` is soft. **BREAKING** (visual): alerts that relied on the solid default turn soft.
  - Messages that float or block stay solid inside the library: `Toast` (every purpose) and the `error` alerts of `FormActions` and `ConfirmDeletePanel`. `ErrorState` and the `ConfirmDeletePanel` warning are soft.
  - `Alert` shows a purpose icon by default (info, success, warning, error), hidden from assistive technology and drawn in the role ink. A new `icon` prop replaces it or, with `false`, removes it. The soft alert's role border is decorative.
- The navbar gets a third style, **plain**: the page colours with a hairline below, the look of the docs header. It is the new default for the theme config and for the `generic` palette; `light` and `strong` stay available. Budget, traffic and roadsign keep their strong bars. It is switchable wherever a theme is set: the config (`navbar`), the CLI, the theme builder and `ThemeSettings` (a new optional navbar choice, shown when `labels.navbar` is set).
- The docs header is drawn by `Navbar`, so "Use on this site" restyles it like the preview.
- The theme generator emits the default style's depth values (`--paper-shadow`, `--surface-highlight`, `--elevation-*`), and the four built-in palettes get the same values, so generated and built-in palettes look the same.
- Token names (`--paper-border`, `--paper-dark`, `--paper-shadow`, `--surface-highlight`) and the `paper-navbar` class keep their names, so existing generated palettes, overrides and app CSS keep working. `--hairline` is added.
- Public API: the theme config's `navbar` accepts `plain` and defaults to it; `ThemeSettings` labels gain optional `navbar` and `navbars`. `Alert` gains `emphasis` and `icon`, and `Alert`'s `variant` is deprecated. Nothing is removed. Every component looks different and `Alert`'s default changes, so the release needs a **minor** bump (the package is pre-1.0, where a minor bump marks a breaking change).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: adds requirements for the default style that `theme.css` provides on top of any palette (flat canvas and hairlines, bundled font, focus, selected states, contrast of required boundaries) and for the generated depth tokens.
- `ui-themes` (navbar): adds the plain navbar and drops the texture from the navbar contrast check; `navbar` defaults to `plain`.
- `ui-theming`: adds the optional navbar choice to `ThemeSettings`.
- `ui-docs`: the docs header is the library `Navbar`; the generator starts with a plain navbar.
- `ui-feedback`: adds requirements for `Alert` emphasis and its defaults, the purpose icon, the loudness of `Toast`, `FormActions` and `ConfirmDeletePanel` alerts, and alert styling staying off nested controls.

## Impact

- `theme.css`, `themes/*.css` (depth tokens), `assets/fonts/` (Inter in, Karla out), `src/feedback/Alert.tsx`, `Toast.tsx`, `ConfirmDeletePanel.tsx`, `src/forms/FormActions.tsx`, the framed surfaces listed above, the theme generator's depth tokens (`src/internal/theme-generator/`).
- Docs: Getting started, Theming and Purposes guides, the Alert and Toast pages and examples, the theme builder's own alerts, the README font note, the `purpose-ui` and `purpose-ui-theming` skills.
- Consumers: `ksojecki/web-projects` apps and `sojecki.pl/ui` change look on upgrade. Most single-line `<Alert>` uses in web-projects pass no `variant` and are errors, so they turn soft with an icon. Apps that need a loud inline alert pass `emphasis="high"`. Run the Budget E2E suite before bumping the consumer.
