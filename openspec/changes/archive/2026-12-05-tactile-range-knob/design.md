# Design

## Context

daisyUI draws Range with a thumb that has a `--range-p` border in the purpose colour and paints the fill as a large `box-shadow` on the thumb, clipped by `overflow: hidden` on the input. The fill is as tall as the thumb. CSS has no "is this Tactile" condition, and Default must stay as it is.

## Decisions

### A numeric switch token

`range-knob` joins the depth tokens and is reset to `initial` on every `[data-theme]` scope. Tactile sets `1`. `.purpose-range` derives each value from `var(--range-knob)` with no fallback, and each property reads it as `var(--range-knob-…, revert-layer)`. With the token unset the derived value is invalid and the property reverts to daisyUI's own, so Default keeps whatever slider the installed daisyUI version draws (5.6 and 5.7 paint the Firefox fill and thumb centre with thumb shadows; 5.8 does not). With `k = 1`:

- `--range-fill: calc(1 - k)` turns off the thumb-shadow fill.
- Track height goes from half the thumb to 0.5rem, the height of a Progress bar, at every Range size.
- Thumb border width is `--range-p × (1 - k)`, and the input grows by `0.375rem × k` so the knob shadow is not clipped by daisyUI's `overflow: hidden`.
- The thumb box shadow is `inset 0 0 0 (k × 1px) var(--control-border)` and `--choice-shadow`, plus the thumb-shadow fill layer in Chromium.
- In forced colours, where shadows and gradients are dropped, the knob keeps a 1px real border.

Alternatives: a set of separate tokens for each property (more config surface for one switch), or a container style query on a style token (not in Firefox), or daisyUI's `--depth` (changes every daisyUI component).

### Fill drawn by the groove

The groove draws the fill as a hard-stop gradient up to `(thumb / 2 + (100% - thumb) × ratio) × k`. At `k = 0` the stop is at 0 and the groove shows daisyUI's background. `Range` sets `--range-ratio` inline from `value`, `min` and `max`, clamped to 0..1, with 0 when `max <= min`. In right-to-left the gradient runs to the left. The selector is `[dir='rtl']`, like daisyUI's own: the build rewrites `:dir(rtl)` into a `:lang()` list, which misses a `dir` attribute. Firefox uses the same groove rule on `::-moz-range-track`; daisyUI's `::-moz-range-progress` already follows `--range-fill`.

### Scope

The rules target `.purpose-range`, a class the component adds, so a raw daisyUI `.range` elsewhere keeps its look.

## Risks / Trade-offs

- [The knob ring and shadow depend on `--control-border` and `--choice-shadow` being set in Tactile] → Both come from the generator for every Tactile theme; the spec test checks it.
- [Browser differences in range pseudo-elements] → Chromium is checked by screenshot; Firefox follows the same declarations on its own pseudo-elements and is listed as not checked by hand if no Firefox is available.
