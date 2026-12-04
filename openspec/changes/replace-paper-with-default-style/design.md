# Design

## Context

`theme.css` holds every shared surface, control and motion rule; `themes/*.css` and generated palettes hold colours plus a few depth tokens (`--paper-shadow`, `--elevation-*`, `--surface-highlight`). A prototype stylesheet scoped to `[data-style='modern']` restyled the built docs site using only palette tokens and was approved as the new look. This change folds it into `theme.css` unscoped and names it default.

## Goals / Non-Goals

**Goals:**

- One style, default, in `theme.css`, working with every built-in and generated palette in light and dark.
- No change to colour derivation, token names or the theme config format.
- Field borders and focus indicators keep 3:1; text keeps 4.5:1.

**Non-Goals:**

- A style switch (`data-style`, a `style` config field) or keeping paper as an option.
- Renaming `--paper-*` tokens or the `paper-navbar` class. A rename is a later, separate change.
- Changing component markup beyond `Alert`'s default variant.

## Decisions

1. **Replace, don't scope.** Rules go into `theme.css` without a `[data-style]` prefix. Paper rules they supersede (navbar texture, inset highlight on fields, grey soft-neutral fill, offset field ring) are deleted, not overridden, so the file does not carry two styles.
2. **Hairline from tokens.** Separators use `color-mix(in oklab, var(--color-base-content) 10%, transparent)` declared once as `--hairline` on `:root, [data-theme]`, so nested themes get their own value. Field and choice-control borders keep `--control-border`, which the generator already holds at 3:1; hairlines are only used where no boundary contrast is required (cards, table rows, menus, default-tone button edge next to its label).
3. **Depth tokens move to the generator.** `derive.ts` emits the new values (light: `0 1px 2px` at ~6% and `0 2px 8px -2px` at ~8% of the shadow colour; dark: same shape with higher alpha; `surface-highlight: transparent`). The built-in palettes are edited by hand to the same values, and a spec test compares generated and built-in values. Card shadow reads `--paper-shadow`, so a palette override still controls it.
4. **Field focus.** `:is(.input, .select, .textarea):focus-within` sets `border-color: var(--color-primary-ink)` and `box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-primary) 22%, transparent)`, removing the outline. The primary ink border meets 3:1 on `base-100` (the generator already checks role inks against base-100 for 4.5:1). Other elements keep `outline: 2px solid var(--focus-ring-color)` with a 2px offset; the 70% primary ring stays at 3:1 as today. Forced-colors mode: keep an outline under `@media (forced-colors: active)` for fields, since box-shadow is dropped there.
5. **Inter from `@fontsource-variable/inter`.** Copy `inter-latin-ext-wght-normal.woff2` and `inter-latin-wght-normal.woff2` (OFL-1.1) into `assets/fonts/` with `unicode-range` from the package, plus the licence. It is not added as a runtime dependency. Polish text needs latin-ext. Delete `Karla[wght].ttf` and update `OFL.txt`.
6. **Alert default.** `Alert`'s `variant` default becomes `'soft'`. The soft rule adds `border: 1px solid color-mix(in oklab, <role> 30%, var(--color-base-100))` and uses role ink on the icon; text is `base-content`, which is checked at 4.5:1 on base-100 and the soft tints by the existing role-token checks. `ErrorState` and `ToastProvider` pass their variant explicitly if they need solid; check each internal `Alert` usage.
7. **Docs site.** It imports `theme.css` and picks up the style. Its own `styles.css` keeps only code-block rules; review its sidebar and generator workbench classes that referenced paper tokens.

## Risks / Trade-offs

- Every consumer changes look on upgrade → minor bump with a changeset that says so; screenshots in the PR; web-projects Budget E2E run before the consumer bump.
- Lower-contrast card edges in some palettes (roadsign, traffic) → acceptable as cards are not required boundaries; verified with `theme-palette-review` and `component-states-gallery`.
- Inter's x-height is larger than Karla's, so text wraps differently → docs-site-audit at 375px and 1280px.
- daisyUI layer order: the button colour rules stay unlayered as today, so their specificity still wins over daisyUI.
