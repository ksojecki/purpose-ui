# Design

## Context

`theme.css` holds every shared surface, control and motion rule; `themes/*.css` and generated palettes hold colours plus a few depth tokens (`--paper-shadow`, `--elevation-*`, `--surface-highlight`). A prototype stylesheet scoped to `[data-style='modern']` restyled the built docs site using only palette tokens and was approved as the new look. This change folds it into `theme.css` unscoped and names it default.

A review of the prototype found:

- The alert rule matched solid alerts too.
- Toasts and blocking errors would turn pale.
- Soft warning and soft error were about 5× closer in hue than solid ones.
- The icon colour rule leaked into nested buttons.
- `SegmentedControl` lost its 3:1 selected edge.
- The navbar focus ring vanished in brand palettes.
- Framed surfaces outside `.card` kept the old edge.

The decisions below address each.

## Goals / Non-Goals

**Goals:**

- One style, default, in `theme.css`, working with every built-in and generated palette in light and dark.
- No change to colour derivation, token names or the theme config format.
- Required boundaries (field and control borders, focus, selected states) keep 3:1; text keeps 4.5:1.
- Alert loudness is decided like Button's: by context in the library, with `emphasis` as the app's override.

**Non-Goals:**

- A style switch (`data-style`, a `style` config field) or keeping paper as an option.
- Renaming `--paper-*` tokens or the `paper-navbar` class. A rename is a later, separate change.
- Removing `Alert`'s `variant`. A later release removes it, as with Button.

## Decisions

1. **Replace, don't scope.** Rules go into `theme.css` without a `[data-style]` prefix. The paper rules they replace are deleted, not overridden, so the file does not carry two styles:
   - the navbar texture;
   - the inset highlight on fields;
   - the grey soft-neutral fill;
   - the paper ghost hover.
2. **Hairline from tokens.** `--hairline: color-mix(in oklab, var(--color-base-content) 10%, transparent)` is declared on `:root, [data-theme]`, so nested themes get their own value. Components that hard-code `border-base-300` for a separating edge move to `border-(--hairline)`. Field, choice-control and pressed-button borders keep `--control-border`, which the generator holds at 3:1.
3. **Depth tokens move to the generator.** `derive.ts` emits the new values:
   - light: `0 1px 2px` at about 6% and `0 2px 8px -2px` at about 8% of the shadow colour;
   - dark: the same shape with a higher alpha;
   - `surface-highlight`: `transparent`.

   The built-in palettes are edited by hand to the same values, and a test compares generated and built-in values. The card shadow reads `--paper-shadow`, so a palette override still controls it.

4. **Focus stays 3px.** The existing rules stay:
   - 3px outline in `--focus-ring-color`, 2px offset;
   - one ring per field wrapper;
   - the navbar rule using `--navbar-content`.

   The prototype's 2px primary-ink outline and the field halo are dropped. A focused field also sets `border-color: var(--color-primary-ink)` as a second cue. The new focus rules must not outrank `.paper-navbar :focus-visible`: keep their specificity at or below it, or place them before it.

5. **Pressed default tone keeps its edge.** `.btn-default[aria-pressed='true']` keeps `border-color: var(--control-border)` after the hairline rule, which covers `SegmentedControl` and any pressed default-tone toggle.
6. **Inter from `@fontsource-variable/inter`.** Copy `inter-latin-wght-normal.woff2` and `inter-latin-ext-wght-normal.woff2` (OFL-1.1) into `assets/fonts/`, with two `@font-face` rules that use the package's `unicode-range`, plus the licence. It is not a runtime dependency. Polish text needs latin-ext. Delete `Karla[wght].ttf` and replace `OFL.txt`.
7. **Alert emphasis, like Button.**
   - Type: `AlertEmphasis = 'high' | 'normal'`. `high` maps to `alert-solid` behaviour (no modifier class) and `normal` to `alert-soft`.
   - Resolution order: `emphasis`, then the deprecated `variant`, then `normal`.
   - Library call sites set emphasis explicitly:
     - `Toast`: `high`.
     - `FormActions` error: `high`.
     - `ConfirmDeletePanel` error: `high`; its warning: `normal`.
     - `ErrorState`: `normal`, replacing `variant="soft"`.
   - There is no `low`: an alert with no fill or border would not read as a message.
8. **Purpose icon.** `Alert` renders an icon from a new map in `src/internal/purposeIcons.tsx`, beside the action icons, with `aria-hidden`:
   - info: `TbInfoCircle`;
   - success: `TbCircleCheck`;
   - warning: `TbAlertTriangle`;
   - error: `TbAlertCircle`.

   `icon?: ReactNode | false` replaces or removes it. The icon colour comes from a rule on the alert's direct icon only: a `data-alert-icon` wrapper styled with `.alert > [data-alert-icon]`. Nested buttons keep their own colours, which also fixes the `TbX` in `Toast` and the retry icon in `ErrorState`.

9. **Soft alert CSS.** The soft-alert rule is scoped to `.alert-soft:is(.alert-info, .alert-success, .alert-warning, .alert-error)`:
   - background `--color-<role>-soft`;
   - text `base-content`;
   - `border: 1px solid color-mix(in oklab, <role> 30%, var(--color-base-100))`.

   Solid alerts keep daisyUI's fill with the new radius only. The border is decorative; the icon carries the purpose. Base-content text on the soft tints measured 8.4–16.3:1 across the built-in palettes.

10. **Docs site.** It imports `theme.css` and picks up the style. Its own `styles.css` keeps only code-block rules. The theme builder's own alerts (`ThemeGenerator.tsx`, `ContrastDialog.tsx`) get explicit emphasis where they must stay loud.

11. **Plain navbar through tokens.** `plain` sets `--navbar-bg` to base-100 and `--navbar-content` to base-content, so `Navbar` needs no new prop and the existing navbar rules in `theme.css` (current-link pill, focus in navbar ink) apply unchanged. `navbarColor` is ignored for plain; the theme builder disables the colour control while plain is selected. The `.paper-navbar` bottom edge becomes `--hairline` for every style, which reads as an edge on a plain bar and is barely visible on a coloured one. `generic` and `generic-dark` switch to plain values by hand; the other built-in palettes keep strong. The navbar contrast check drops the paper texture layers.
12. **Docs header.** `DocsHeader` renders `Navbar` with `brandLabel`, the section links as `items`, and the version badge, theme menu, source link and Build a theme button in `end`. Below `md` the sections move into the navbar's own menu toggle.

## Risks / Trade-offs

- **Every consumer's look changes on upgrade.** Mitigations:
  - a minor bump, with a changeset that says what changes;
  - screenshots in the PR;
  - the web-projects Budget E2E run before the consumer bump.
- **App errors that relied on the solid default turn soft.** The icon and the role tint keep them readable. Apps that need loud inline errors pass `emphasis="high"`. The changeset and the Alert page say so.
- **Lower-contrast card and popover edges in some palettes.** Acceptable, because hairlines are not required boundaries. Verified with `theme-palette-review` and `component-states-gallery`.
- **Inter's x-height is larger than Karla's, so text wraps differently.** Checked with `docs-site-audit` at 375px and 1280px.
- **Apps on `generic` get a plain navbar.** Called out in the changeset; an app that wants the dark bar generates a palette with `navbar: "strong"` or overrides `--navbar-bg` and `--navbar-content`.
- **A filled `Hero` (`bg-base-200`) now stands out on the flat canvas.** It stays as an opt-in band. The Hero page says `plain` is the usual choice.
