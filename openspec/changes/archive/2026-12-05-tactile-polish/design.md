# Design

## Context

Tactile switches shapes with tokens that Default leaves unset; `range-knob` set the pattern: each value is derived from the token with no fallback and read with a `revert-layer` fallback, so an unset token gives daisyUI's own declaration.

## Decisions

### `choice-cap` token

A new depth token, reset on every `[data-theme]` scope, set to `1` by Tactile. The Switch and SegmentedControl rules derive colours as `color-mix(in oklab, <cap> calc(100% × k), <daisyUI value>)` and read them with `revert-layer` fallbacks. The Range knob face uses `choice-cap` too, so a theme that turns caps off but keeps the `range-knob` shape keeps a `base-100` knob.

Alternative: reuse `range-knob` for all three. Its name says Range, and a theme may want one without the other.

### Cap colour

`--choice-cap-face: light-dark(var(--color-base-100), color-mix(in oklab, var(--color-base-content) 82%, var(--color-base-100)))`, declared on the three controls rather than in the derived role tints, which the generator mirrors. daisyUI themes set `color-scheme`, which `light-dark()` follows. A dark `base-100` knob was tried and almost disappears on a dark track.

### Switch

Off: track `base-200` (daisyUI: transparent). On: track the role colour (`--input-color`), which is already the role ink that reaches 3:1 on the page. The knob face is the cap with a `--control-border` ring, the top highlight and an even 1.5px shadow. The track's recess is a top inner shadow without the light lower lip of `--recessed-shadow`: with that lip and a downward knob shadow, the knob looked lower than the track's centre. Disabled switches keep daisyUI's look.

### SegmentedControl

The option radius goes into the component as `rounded-[max(0px,calc(var(--radius-field)-3px))]`, in both styles. The selected option holds a label, so it does not take the knob cap: it stays `base-100` in light and lifts 12% toward `base-content` in dark, where the label keeps its contrast. It sets `--btn-bg` to that and adds `--action-gradient`; its `--control-border` border stays for the 3:1 rule.

### Overlay sheen

`paper-overlay` and `.modal-box` use `linear-gradient(color-mix(in srgb, var(--surface-highlight) 45%, transparent), transparent 2.5rem)` and add `inset 0 1px 0 var(--surface-highlight)` to their shadow. Default sets `--surface-highlight` to transparent, so it is unchanged.

### Focus ring

`[tabindex]:focus-visible` becomes `[tabindex]:not([tabindex='-1']):focus-visible`, and `[tabindex='-1']:focus` sets `outline: none` so the browser's own ring does not take over. Safari counts script focus after a tap as `:focus-visible`, which drew the ring around the docs page container. Drawer panels and skip-link targets lose a ring that only outlined the whole panel; focus inside them keeps its ring.

## Risks / Trade-offs

- [A light knob on a light on-track in dark] → The knob keeps a `--control-border` ring; the state is carried by the track fill against the page and by the knob position.
- [`light-dark()` in old browsers] → Supported in current Chromium, Firefox and Safari; where it is missing the declaration is dropped and the property reverts to daisyUI.
