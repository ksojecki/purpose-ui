---
name: theme-palette-review
description: Check every Purpose UI palette in themes/*.css, light and dark. Verifies each theme defines the same tokens as its peers, lists custom tokens missing from the Theming guide or never read, and computes WCAG contrast for the colour pairs the components really render (solid, soft, muted text, table headers, focus ring, control borders). Use after editing a palette, adding a token, changing theme.css or adding a palette.
---

# Theme palette review

## Run it

```sh
node .agents/skills/theme-palette-review/scripts/palettes.mjs              # all palettes
node .agents/skills/theme-palette-review/scripts/palettes.mjs themes/budget.css
```

The script exits with 1 when a pair fails or a theme misses a token, so it can run in CI. It uses `culori`, the same library as the theme generator in `src/internal/theme-generator/`.

## What it checks

- **Completeness**: every light theme has the tokens other light themes have, and the same for dark themes.
- **Docs coverage**: custom (non-daisyUI) tokens that `docs/src/content/guides/theming.mdx` doesn't mention. Someone writing their own palette can't know they exist.
- **Unused tokens**: custom tokens no stylesheet or component reads.
- **Contrast**: text pairs need 4.5:1 and borders and focus rings 3:1 (WCAG 1.4.3 and 1.4.11). The pairs include ones that only appear after daisyUI applies opacity, such as `base-content` at 60% in table headers, and soft buttons mixed by `--soft-ink-share`.

When a pair is missing from the list, add it to `pairs()` in the script with the same mix daisyUI or `theme.css` applies, rather than checking it by hand once.

## Then check by eye

Numbers don't show whether a palette feels coherent. Run the `docs-site-audit` skill with `--palettes <name>` and compare the palette against `generic` in the contact sheet: hue of `primary` against `base`, how strongly soft fills stand out, whether shadows and the paper texture read the same in dark mode, and whether status colours (`success`, `warning`, `error`) are still told apart without hue.

To generate a palette rather than hand-write about 50 values per scheme, use `purpose-ui-theme`; its `contrastReport` applies the same thresholds.

## Report

List failing pairs per theme with the ratio, the token to change and a proposed value that passes. Check proposed values with the script before suggesting them.
