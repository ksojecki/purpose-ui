# Proposal

## Why

The theme generator asks for four seeds, but a theme only shows two of them. No component reads `--color-accent`, and `--color-secondary` is reachable only through an explicit `Link tone="secondary"`. Harmony seeds copy primary's lightness and chroma and only turn the hue. Dark mode resets every role to lightness 0.75, and surfaces cap neutral chroma at 0.012, so a theme reads as primary plus grey whatever the reader picks. The generator also spends a lot of text on hints and tabs for what is mostly a colour choice. The redesign mockup (theme generator mockup artifact, December 2026) shows the target.

## What Changes

- Harmony keeps the roles apart: secondary is calmer (chroma ×0.7, lightness +0.06), accent is louder (chroma ×1.25, capped). Monochromatic keeps its current lightness steps.
- Dark role fills follow the seed's lightness (`0.62 + 0.25 × seed L`, contrast walk still applies) instead of starting every role at 0.75.
- New top-level config field `tint` (0–100, default 25): how strongly base surfaces take neutral's hue. Today's cap of 0.012 chroma becomes the value at `tint: 25`.
- The navbar takes neutral's hue instead of primary's.
- New derived tokens in every theme, generated and built-in: `--color-<role>-soft` and `--color-<role>-ink` for the 8 roles, `--chart-1` … `--chart-6` and `--color-highlight`.
- Components use the seeds they were missing:
  - secondary: `purpose="create"` (soft), the active tab indicator, category tags (new `Badge purpose="tag"`).
  - accent: checked `Checkbox`, `Switch` and `Radio`, `Progress` without a status purpose, the active `StepList` step, the selected `DatePicker` day, `::selection` and `<mark>` via `--color-highlight`.
  - primary: the active `SideNav` and `Menu` item as soft fill with ink text; links switch from `--color-primary` to `--color-primary-ink`.
  - chart tokens: `Legend` default series colours and the `Avatar` initials fallback.
- `ButtonTone` gains `accent`. `BadgePurpose` gains `tag` (secondary) and `highlight` (accent, for "New"-style marks).
- The generator page drops its four tabs for one control rail: wheel, harmony diagrams, Lightness, Vividness and Tint sliders, four seed swatches with link toggles, status dots and corner icons. Contrast becomes a status pill that opens the failing pairs. Export moves to toolbar buttons. The preview adds a Workspace screen and a Tokens sheet that show every role, and labels each element with the token that paints it.
- The generator UI drops: the Undo notice for typed colours (the link toggle already restores the harmony colour), the per-corner radius fields, the override textareas and the "Use it in an app" prose. Configs keep `shape.radius` objects and `overrides`; a loaded file with them keeps them and the rail says so.

Public API: additive (new tokens, `tint` config field, `accent` button tone, `tag` and `highlight` badge purposes). Visible output changes for every theme: `create` buttons, checked controls, progress, links and generated colours. Built-in palettes get new token values. `purpose-ui-theme check` reports existing generated CSS as stale until it is rebuilt. The package is 0.x, so this ships as a **minor** bump (0.8.0) with a changeset that calls out the visual change.

## Capabilities

### New Capabilities

- `ui-colour-roles`: which component state each colour role paints, and the derived role tokens (soft, ink, chart, highlight) every palette defines.

### Modified Capabilities

- `ui-themes`: harmony seed derivation, dark fill lightness, the new `tint` field, navbar hue, and token parity covering the new tokens.
- `ui-docs`: the generator layout (one rail instead of tabs, contrast pill, toolbar export), the preview screens and role labels, and the removed Undo notice, radius fields and override fields.
- `ui-actions`: `Button` gains the `accent` tone, and `purpose="create"` maps to the secondary tone.
- `ui-theming`: `ThemeSettings` shows a Tint slider when the app passes a `tint` label.

## Impact

- `src/internal/theme-generator/` (`harmony.ts`, `derive.ts`, `tokens.ts`, `config.ts`, `contrast.ts`), `theme-config.schema.json`, `themes/*.css`, `theme.css`.
- Components: `Button`, `Badge`, `Link`, `Checkbox`, `Switch`, `Radio`, `Range`, `Progress`, `Tabs`, `SideNav`, `Menu`, `StepList`, `DatePicker`, `Legend`, `Avatar`, `ThemeSettings` (Tint control), `src/internal/purpose.ts`.
- Docs: `docs/src/app/generator/*`, the theming guide and component pages that show colours.
- Consumers: web-projects apps (Budget E2E screenshots and visual checks will move) and sojecki.pl (`/ui/` docs via the pinned docs package). No consumer code change is required.
