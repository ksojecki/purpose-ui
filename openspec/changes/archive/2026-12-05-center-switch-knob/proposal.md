# Proposal

## Why

daisyUI pads the switch knob by 12.5% of its height, 2.5px at `toggle-sm`. Browsers snap the knob to whole pixels, so it sits 3px from the top and 2px from the bottom, in Default and in Tactile. After the fix, the Tactile knob still looked high, because its sheen darkened the bottom and the track's recess fell only from the top. jsdom has no layout, so no test could catch either.

## What Changes

- `theme.css` rounds `--toggle-p` to whole pixels, so the knob is centred in both styles. The rule sits in `@supports (padding: round(nearest, 1em, 1px))`: a browser without `round()` would keep the custom property and collapse the switch. The knob is 1px smaller and the switch 1px narrower at `toggle-sm`.
- Tactile: the switch recess is even all round, and the knob keeps only a light top that fades out by the middle.
- `pnpm test:geometry` (`scripts/controlGeometry.mjs`) checks in Chromium that Switch, Radio, Checkbox, Range and SegmentedControl have whole-pixel heights, paddings and borders and a centred switch knob, in every palette and both styles. CI runs it against the built docs.

No props or exports change. Release: part of the minor release of `tactile-polish`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: Switch knob centring.
- `ui-docs`: the control geometry check in CI.

## Impact

`theme.css`, `scripts/controlGeometry.mjs`, `package.json`, `.github/workflows/ci.yml`, the `tactile-style` skill.
