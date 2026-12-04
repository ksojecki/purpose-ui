# Proposal

## Why

The shared stylesheet (`theme.css`) draws every component as printed paper: a grey canvas under bordered sheets, a textured navbar, grey bordered secondary buttons, solid colour alerts and the Karla font. Next to current interfaces this looks dated. A prototype that only restyles `theme.css` and reads the existing palette tokens looked current in every palette, light and dark, so the library can replace the paper look without touching the colour system or the theme generator's colour logic.

## What Changes

- Replace the paper style in `theme.css` with a new style called **default**. There is one style; nothing is opt-in and there is no `data-style` attribute.
  - One flat canvas: the page background is `base-100`, and sections, cards and tables are separated by hairlines instead of grey bands.
  - Inter replaces Karla as the bundled font (variable weight, OFL). Headings get tighter letter spacing.
  - Buttons: medium weight, 8px corners. Solid buttons get a faint top highlight and a 1px shadow; soft buttons lose their border and keep only the tint; default-tone buttons get a hairline border.
  - Fields: hairline-free 3:1 border at rest; on focus a primary border plus a soft halo instead of the offset outline. Other controls keep a visible 2px outline.
  - Cards: hairline border, 12px corners, a barely visible shadow.
  - Soft alerts get a thin border in the role colour.
  - Badges are pills; table headers are small and muted with hairline rows and a row hover tint; menu items are rounded.
  - The navbar loses its paper texture. Dialogs get larger corners and a softer, deeper shadow.
- `Alert` defaults to `variant="soft"`. `variant="solid"` stays for urgent messages. **BREAKING** (visual): alerts without a `variant` change from solid to soft.
- The theme generator emits the default style's depth values (`--paper-shadow`, `--surface-highlight`, `--elevation-*`), and the four built-in palettes are regenerated, so generated and built-in palettes look the same.
- Token names (`--paper-border`, `--paper-dark`, `--paper-shadow`, `--surface-highlight`) and the `paper-navbar` class keep their names, so existing generated palettes, overrides and app CSS keep working.
- Public API: no export, prop or type is added or removed. `Alert`'s default `variant` changes, and every component looks different. The release needs a **minor** bump (the package is pre-1.0, where a minor bump marks a breaking change).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: adds requirements for the default style that `theme.css` provides on top of any palette (flat canvas, bundled font, field focus, contrast of the new boundaries) and for the generated depth tokens.
- `ui-feedback`: adds the requirement that `Alert` defaults to the soft variant.

## Impact

- `theme.css`, `themes/*.css` (regenerated depth tokens), `assets/fonts/` (Inter in, Karla out), `src/feedback/Alert.tsx`, the theme generator's depth tokens (`src/internal/theme-generator/`).
- Docs: Getting started and Theming guides, the Alert page, the README font note, the `purpose-ui` and `purpose-ui-theming` skills.
- Consumers: `ksojecki/web-projects` apps and `sojecki.pl/ui` change look on upgrade. Budget E2E screenshot or visibility checks may need a look after the bump. Apps that relied on the solid default alert pass `variant="solid"`.
