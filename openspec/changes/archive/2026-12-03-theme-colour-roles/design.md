# Design

## Context

- Built-in palettes in `themes/*.css` are hand-written, 81 custom properties per scheme. Generated themes must define the same set (`ui-themes`, token parity), checked in `css.spec.ts` against `themes/generic.css`.
- `theme.css` already derives some values at runtime with `color-mix` (focus ring, control borders), so CSS-side derivation is an existing pattern.
- The generator's role derivation (`derive.ts`) walks lightness until a fill and its content reach the target. Seeds come from `harmony.ts`. Surfaces come from neutral with hard chroma caps.
- Purposes map to daisyUI tones in `src/internal/purpose.ts`. Components set daisyUI classes (`btn-primary`, `toggle`, `progress-neutral`, `tab-active` and so on). `pnpm run check:ui` in web-projects forbids hand-written daisyUI classes in apps, so the role mapping has to live in purpose-ui components and `theme.css`.
- The docs generator lives in `docs/src/app/generator/`. The library also exports a compact `ThemeSettings` editor with base, scheme, radius, contrast and swatches.
- The mockup that the UI follows was published as the "Theme Generator Mockup" artifact; its JavaScript reproduces the proposed derivation and was used to tune the constants below.

## Goals / Non-Goals

**Goals:**

- One place decides each derived token: CSS for mixes, the generator for anything that needs a contrast search.
- Built-in palettes and generated themes go through the same ink and chart code, so their values meet the same checks.
- Component colour changes stay inside purpose-ui; consumers change nothing.

**Non-Goals:**

- No new seed roles (tertiary and so on). Six chart colours come from the existing three hues plus gap filling.
- No change to the config `version`. `tint` is optional and old configs parse unchanged.
- `ThemeSettings` gets the Tint control only; it does not adopt the wheel or the new rail.
- No per-chart-colour overrides in the generator UI; `overrides` covers that for advanced users.

## Decisions

### Soft and highlight are CSS mixes; ink and chart are generated values

`theme.css` defines `--color-<role>-soft: color-mix(in oklab, var(--color-<role>) var(--role-soft-share), var(--color-base-100))` and `--color-highlight` with `var(--highlight-share)`. The two shares are per-scheme literals (16% and 28% light, 22% and 34% dark), like the existing `--soft-ink-share`, so a dark palette applied without `data-theme` still gets dark values. Ink and chart tokens need a lightness search against backgrounds, which CSS can't do, so the generator emits them and the built-in palettes carry them as literal values.

Alternative: emit every token as a literal. Rejected: a palette override of `--color-accent` would leave `--color-accent-soft` stale, and the soft values would be 16 more literals per scheme to keep in sync by hand.

Consequence: the token-parity test compares the literal set (ink, chart, chart content and the two shares), and a second test checks that `theme.css` defines soft and highlight for every role. The generator computes the same oklab mix with culori when it checks ink on soft.

### Built-in palettes are refreshed by a script, not by hand

Add `scripts/palette-tokens.ts` that reads each built-in palette's role colours and base colours from `themes/*.css`, runs the generator's ink and chart functions, and rewrites only the ink and chart lines between `/* derived:start */` and `/* derived:end */` markers. A test runs it in check mode and fails on drift.

Alternative: regenerate whole built-in palettes from configs. Rejected: the built-ins were tuned by hand and would shift in ways this change doesn't intend.

### Seed character constants

Secondary: chroma ×0.7 (×0.5 for complementary, as today), lightness +0.06. Accent: chroma ×1.25, capped at 0.3 and at the gamut. These came from the mockup across all six schemes with bases at L 0.35–0.7: secondary reads calmer without going grey, accent stays the loudest role, and every role still passes AA after the contrast search. Monochromatic keeps its ±0.12 lightness steps.

Alternative: expose per-role chroma and lightness multipliers in the config. Rejected for now: more fields for the same result as pinning a seed.

### Dark start lightness

`start = min(0.85, 0.62 + 0.25 × seed.l)`. For seeds between L 0.35 and 0.7 this spans 0.71–0.80 instead of a flat 0.75, which keeps the light-mode ordering of roles visible in dark. Dark chroma share goes from 0.85 to 0.9 so dark fills don't look washed out next to the more chromatic accent.

### Tint

Base chroma is `min(neutral.c × tint / 50, 0.045 × tint / 100)`; base-200 ×1.15 and base-300 ×1.3; paper ×1.4 capped at 0.06. All use neutral's hue. One formula covers linked and pinned neutrals: a near-grey neutral stays near-grey, and the cap keeps a vivid pinned neutral at today's level by default. Neutral's dark fill keeps the fixed 0.75 start, because its seed is dark on purpose. Default `tint: 25` gives 0.011, about today's 0.012 cap, so configs without `tint` barely move. Text tokens already search lightness against the surfaces, so contrast holds at any tint.

### Chart palette

Hues: primary, secondary and accent, dropping any within 12° of one already taken, then repeatedly split the widest gap until there are six. Chroma: the highest of the three seed chromas, clamped to 0.1–0.2, then fitted to the gamut. Lightness by slot: light `0.52, 0.66, 0.58, 0.44, 0.74, 0.50`, dark `0.72, 0.60, 0.80, 0.66, 0.56, 0.78`. Each `--chart-<n>-content` is the light or dark ink with the higher ratio. If neither reaches the target, the slot's lightness moves away from the middle until one does.

Alternative: fixed hue rotation (60° steps from primary). Rejected: it ignores the harmony, and charts would stop matching the theme.

### Component mapping

| Component                     | Change                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `purpose.ts`                  | `create` → `{ tone: 'secondary', variant: 'soft' }`                                                                      |
| `Button`                      | add `accent` tone (`btn-accent`); soft variants of every tone use `-soft` background and `-ink` text through `theme.css` |
| `Badge`                       | `purpose="tag"` → secondary soft/ink, `purpose="highlight"` → accent soft/ink                                            |
| `Link`                        | text uses `--color-<tone>-ink`                                                                                           |
| `Checkbox`, `Switch`, `Radio` | `checkbox-accent`, `toggle-accent`, `radio-accent`                                                                       |
| `Progress`                    | no purpose → `progress-accent` (status purposes unchanged)                                                               |
| `Tabs`                        | active indicator `--color-secondary` (border tabs)                                                                       |
| `SideNav`, `Menu`             | current item: primary-soft background, primary-ink text                                                                  |
| `StepList`                    | active marker accent ink; done keeps success                                                                             |
| `DatePicker`                  | selected day accent (the picker has no range mode); today stays primary                                                  |
| `Tooltip`                     | neutral fill and content                                                                                                 |
| `Legend`                      | items without `color` use `var(--chart-<n>)`                                                                             |
| `Avatar`                      | initials fallback: stable string hash of the name → chart slot and its content                                           |
| `theme.css`                   | `::selection` and `mark` use `--color-highlight`                                                                         |

Range keeps primary: it is an input the reader drags, so it matches the focus ring rather than the checked-state colour.

### Generator UI

`ThemeGenerator` keeps its state and `generatorConfig.ts`. `Workbench` takes a `toolbar` and a `rail` instead of `Tabs`. `SettingsTabs.tsx`, `ExportTab.tsx` and the override and radius fields in `ShapeControls.tsx` are deleted. `useUnlinkNotice` and `UnlinkStatus` are deleted; typing a colour pins the seed directly. The contrast report moves into a `ModalWindow` opened from the status. Export becomes a `Dropdown` with Download JSON, Download CSS, Load file, Use on this site and the CLI snippet. `HarmonySelect` becomes a `SegmentedControl`-style group of icon buttons. The preview gets `BudgetScreen`, `WorkspaceScreen` and `TokensScreen`, and role labels come from a `data-role` attribute styled in the docs CSS, with `aria-hidden` content.

## Risks / Trade-offs

- [Every consumer's colours shift on upgrade, and Budget E2E screenshots change] → Call out the visual change in the changeset, and run Budget E2E with the linked package (`pnpm ui:link`) before release, as web-projects AGENTS.md requires.
- [Generated CSS in consumer repos goes stale and `purpose-ui-theme check` fails CI] → Changeset tells consumers to run `purpose-ui-theme build`. No consumer in web-projects ships generated CSS today; confirm during apply.
- [Accent at ×1.25 chroma can be loud on very saturated bases] → The gamut cap and the 0.3 ceiling bound it, and pinning remains. Watch the docs-site audit across all built-in palettes.
- [color-mix soft tokens need a modern browser] → `theme.css` already relies on `color-mix` for the focus ring, so the support floor doesn't move.
- [Ink on soft is checked with culori's oklab mix while the browser mixes in CSS] → Both use oklab; a test compares culori's result with a computed-style read in the browser test for one palette.
- [Dropping override and radius fields from the UI hides features] → They stay in the config and the JSON Schema, a loaded file keeps them, and the theming guide documents them.

## Migration Plan

1. Land generator changes and the built-in palette script with tests; regenerate built-in ink and chart lines.
2. Land `theme.css` tokens and component mappings with their docs pages.
3. Land the generator UI.
4. One changeset (minor) covering all three; release; Dependabot bumps sojecki.pl; web-projects updates with `pnpm ui:use latest` and runs Budget E2E.

Rollback: pin the previous version (`pnpm ui:use 0.7.0` in web-projects, an exact pin in sojecki.pl). Configs with `tint` fail to parse on 0.7.0, so a rollback also drops `tint` from saved configs; the docs site's stored custom theme falls back to `generic` through the existing corrupt-entry path.
