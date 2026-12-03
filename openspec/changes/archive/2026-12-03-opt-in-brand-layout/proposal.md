## Why

A review of `brand-colours-in-layout` found three problems:

- With the generator's starter palette, whose seeds share one hue, a primary or secondary navbar looked almost like the neutral one.
- Secondary ink on headings was hard-coded in `Section`, `PageHeader` and `SideNav`, so every app and built-in palette changed colour.
- "Use on this site" kept its state in the component:
  - Unchecking didn't restore a custom theme saved before.
  - "Remove custom theme" didn't stop live saving.
  - The box showed unchecked after leaving and coming back.

## What Changes

- Strong primary or secondary navbars start near the seed's own lightness and only darken as far as the navbar text needs to meet the contrast target. Muted seeds are lifted to a chroma of at least 0.09 (grey seeds stay grey). A light role navbar sits at L 0.92 in light mode with 60% of the chroma.
- New config field `headingColor` (`neutral` default, `primary`, `secondary`). Generated themes set `--heading-ink` and `--nav-marker` from it. Components read those tokens and fall back to their earlier colours, so palettes that don't set them look as before.
- The generator rail adds a "Heading colour" control. The starter config sets `navbarColor: primary` and `headingColor: secondary`.
- "Use on this site":
  - Its live state is stored next to the saved theme, together with what the site showed before.
  - Unchecking restores that palette and custom theme.
  - Removing the custom theme, or picking another palette, ends live mode.
  - Saves wait 150 ms after the last edit.
- The release workflow skips the npm wait when `SITE_DISPATCH_TOKEN` is missing.

## Impact

- `src/internal/theme-generator`, `src/internal/layoutInk.ts`, `Section`, `PageHeader`, `SideNav`, both schema copies.
- Docs generator (`ExportMenu.tsx`, new `liveTheme.ts`, `ControlRail.tsx`, `generatorConfig.ts`), MDX `h2`, Theming and component pages.
- No visual change for apps whose palettes don't set the new tokens.
