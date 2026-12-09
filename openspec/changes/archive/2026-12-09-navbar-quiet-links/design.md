# Design

## Context

`Navbar` renders its inline links inside a `<nav class="ml-auto">`, so they sit at the right. Link colors come from `.paper-navbar` rules in `theme.css`: hover and focus tint, and `--menu-active-bg` at 16% of `--navbar-content` for the current link. The bordered pill seen in the docs comes from the active rule that sets `border-color`.

## Decisions

- **Alignment.** Replace `ml-auto` on the inline `<nav>` with a 32px left margin, and push `end` right with `ml-auto` on its wrapper. The grouped (megamenu) layout gets the same treatment. No prop: the user chose to change the default for every app.
- **Muted links.** Set link color to `color-mix(in srgb, var(--navbar-content) 82%, transparent)`. The mock used 68%. 81% is the lowest value that passes every built-in palette in light and dark, on the navbar and the brand navbar; 82% adds margin (lowest pair 4.6:1 against the 4.5:1 target); `theme-palette-review` checks it.
- **Current link.** Lower `--menu-active-bg` from 16% to 8% and drop the border on `aria-current` links. Hover stays at the existing tint.
- **Tactile.** Keep Tactile's own depth rules. Only the color and border declarations change, and any Tactile-only shape keeps falling back with `revert-layer`. Compare both styles, light and dark, with `tactile-style`'s `compare.mjs` before building.
- **Brand and icon.** `font-medium` on the brand link class, `size-5` on the `TbMenu2` icon.

## Risks

- Apps that relied on right-aligned links will see a layout shift. The changeset says so.
- Muting can drop below the target on a pinned `navbar-content` override. The contrast check covers built-in palettes only; the changeset tells theme authors to check overrides.
