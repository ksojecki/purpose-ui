# Proposal

## Why

In Tactile the Range thumb looks flat: daisyUI draws the filled part as a bar as tall as the thumb, so the thumb merges into it and the slider looks like a progress bar. Default should keep that look; Tactile should show a knob that sits on a groove, like the Switch.

## What Changes

- In Tactile, Range draws a narrow recessed groove that holds the purpose-coloured fill, and a round `base-100` knob with the Tactile highlight, a `--control-border` ring and a short shadow. The knob stands above the groove.
- Default Range looks the same as before.
- A new Tactile theme token, `range-knob`, switches the shape: Tactile sets it to `1`, Default leaves it unset. An override of `0` keeps the Default shape in a Tactile theme.
- `Range` adds a `purpose-range` class and sets `--range-ratio` (value position from 0 to 1) inline, so the groove can draw the fill.

Public API: no props or exports change. The theme config accepts the new `range-knob` override token, so the release is **minor**. Generated Default CSS stays byte for byte the same.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: Tactile Range shape, the `range-knob` token.

## Impact

- `theme.css`, `src/forms/Range.tsx`, `src/internal/theme-generator/tokens.ts` and `tactileTokens.ts`, both copies of `theme-config.schema.json`, `docs/src/tactile-palettes.css`.
- Docs: the Range page and the theming guide.
- Apps that write a raw daisyUI `.range` keep daisyUI's look in both styles, since the rules only target `purpose-range`.
