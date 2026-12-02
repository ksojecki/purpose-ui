# Proposal

## Why

On a phone, the theme generator's colour wheel is hard to use and looks broken. Outside the sRGB gamut the wheel paints faded, clamped colours, so the gamut edge shows as hard straight seams across the disc. The starter colour (chroma 0.07 against a 0.2 rim) puts all three handles within 20–33 px of each other near the centre. A press moves the nearest handle, so a finger that lands 18 px off primary grabs secondary and pins it with no notice. After that, secondary no longer follows the harmony and the only sign is a dashed outline.

## What Changes

- `ColorWheel` leaves the area outside the sRGB gamut neutral and outlines the gamut edge, instead of painting faded clamped colours.
- `ColorWheel` accepts `maxChroma="auto"` and uses it by default: the rim is fitted to the handles and the gamut at the current lightness, and it stays fixed while a drag is in progress. A number keeps today's fixed rim.
- `ColorWheel` handles get a touch target at least 44 px across. A press inside a target grabs that handle, preferring the main handle when targets overlap. A press elsewhere on the wheel moves the main handle (the nearest handle when there is no main one).
- `ColorWheel` handles that sit on the same point are drawn side by side so each stays visible and pressable (monochromatic harmonies).
- `ColorWheel` gains `size="fluid"`: the wheel fills its container's width up to 352 px and stays square.
- Theme generator: dragging a linked handle turns and scales the whole harmony instead of pinning the seed. The seed list gets a link toggle for secondary, accent and neutral. Typing a colour into a linked seed still unlinks it, and now shows a short notice with Undo.
- Theme generator: the wheel uses `size="fluid"` below the `lg` breakpoint.

**BREAKING** (behaviour only, no type removed): the default rim changes from a fixed 0.2 to `"auto"`, and a press away from every handle now moves the main handle rather than the nearest one. Apps that need the old rim pass `maxChroma={0.2}`.

Public API: `maxChroma` widens to `number | 'auto'` and `ColorWheelSize` adds `'fluid'`; nothing is removed or renamed. The package is pre-1.0, so the release needs a **minor** bump. The docs changes ship in `@ksojecki/purpose-ui-docs`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: `ColorWheel` changes how it marks the gamut, picks a handle on press, sizes the rim and the wheel, and draws handles that share a point.
- `ui-docs`: the generator's wheel turns the whole harmony from any linked handle, unlinks only on purpose (toggle or typed colour) with an Undo notice, and fills the width on narrow screens.

## Impact

- Library: `src/forms/ColorWheel/` (`ColorWheel.tsx`, `WheelCanvas.tsx`, `useWheelDrag.ts`, `wheelGeometry.ts`, spec), plus a new gamut outline and rim-fitting module in the same folder.
- Docs: `docs/src/app/generator/ColoursTab.tsx`, `colourRoles.ts` (+ spec); `docs/src/content/components/color-wheel.mdx` and `docs/src/examples/color-wheel/*`; `docs/src/content/guides/theme-generator.mdx` text on pinning.
- No change to the theme config format, the CLI, share links or stored drafts. A config with pinned seeds loads as before, with those seeds unlinked.
- Out of scope, planned as a separate docs change: applying the draft theme to the whole site as the live preview on phones.
