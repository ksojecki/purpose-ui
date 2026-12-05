# Proposal

## Why

On the live docs in dark Tactile the overlay sheen runs the full height of a menu, so a long menu has a visibly lighter top. The Switch has a grey knob that almost disappears on its dark track and paints the whole knob in the accent when on, which no longer matches the new Range. The SegmentedControl puts options with the track's corner radius 3px inside the track, so the corners are not concentric, and in dark the selected option is not lighter than its track. A page container that takes focus after an in-page link or a route change draws the 3px focus ring around the whole page.

## What Changes

- Overlays (`paper-overlay` and `.modal-box`) get a 1px top highlight and a short, fainter sheen at the top in place of the full-height gradient.
- A new Tactile token, `choice-cap`, turns the thumbs of choice controls into light caps. In Tactile:
  - The Switch track fills with the role colour when on and shows `base-200` when off, and the knob is a cap with a `--control-border` ring, the Tactile highlight and shadow.
  - The selected SegmentedControl option takes the Tactile highlight and, in dark, a slight lift above its track.
  - The Range knob (already a cap in light) uses the light cap in dark.
  - The cap is `base-100` in light and a light grey from `base-content` in dark, chosen with `light-dark()`.
- SegmentedControl options use the track's radius minus the 3px inset, in both styles.
- `theme.css` no longer draws the focus ring on `tabindex="-1"` elements, which take focus from scripts and skip links, not from Tab.

Public API: no props or exports change. The theme config accepts the new `choice-cap` override, so the release is **minor**. Generated Default CSS stays byte for byte the same. Default changes visibly only for the SegmentedControl corners and the focus ring on `tabindex="-1"` containers.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: overlay sheen, choice caps and the `choice-cap` token, focus ring on programmatic targets.
- `ui-forms`: SegmentedControl corners.

## Impact

- `theme.css`, `src/forms/SegmentedControl.tsx`, `src/internal/theme-generator/tokens.ts` and `tactileTokens.ts`, both schema copies, `docs/src/tactile-palettes.css`.
- Docs: Switch, SegmentedControl and Range pages, the theming guide.
