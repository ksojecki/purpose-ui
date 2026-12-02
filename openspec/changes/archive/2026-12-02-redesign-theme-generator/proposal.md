# Proposal

## Why

The theme generator page stacks every control above the preview, so a colour change shows about 1,800 px further down the page (and further still at 375 px). Readers edit blind and scroll back and forth. The harmony is also hard to see: the base colour is a hex field and a select, and nothing shows how the scheme places secondary and accent around the hue circle.

## What Changes

- Add `ColorWheel` to `@ksojecki/purpose-ui/forms`: an OKLCH hue and chroma wheel with one or more labelled handles. Dragging a handle, or moving it with the keyboard, changes its hue and chroma and calls `onChange` with a hex value. Handles can be drawn as linked to a main handle, so a harmony reads as one shape.
- Rebuild the generator page as a workbench: controls on the left, a sticky live preview on the right that stays in view while any control changes. On narrow screens the preview sits above the controls as a sticky strip with a light/dark switch.
- Group the controls in tabs: Colours (wheel, harmony, lightness, role list, status colours), Shape, Contrast and Export. "Use it in an app" moves into Export.
- Replace the eight stacked `ColorInput`s with the wheel plus a role list (swatch, hex, "From harmony" or "Pinned" with a reset). Dragging a secondary or accent handle pins that seed.
- Show the contrast result next to the preview as a one-line status that links to the Contrast tab, which lists every pair as the spec already requires.
- Make the preview a small sample app: navbar, heading, buttons for every purpose, a field, a table with status badges and an alert, in both schemes.
- Drop the contents list on this page so the workbench can use the full content width.

Public API: adds `ColorWheel` and its prop types to `@ksojecki/purpose-ui/forms`; nothing is removed or renamed. The release needs a **minor** bump. The docs changes ship in `@ksojecki/purpose-ui-docs`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-forms`: adds the `ColorWheel` requirements (handles, pointer and keyboard editing, gamut, labels).
- `ui-docs`: the theme generator keeps the preview in view while editing, edits the harmony on a colour wheel, groups controls in tabs, and shows a contrast status beside the preview; the preview requirement gains a narrow-screen scenario.

## Impact

- Library: new `src/forms/ColorWheel.tsx` (+ spec), export from `src/forms/index.ts`; colour maths reuse `src/internal/theme-generator/color.ts` (`culori` is already a dependency).
- Docs: `docs/src/app/generator/*` rebuilt into a workbench layout; `docs/src/content/guides/theme-generator.mdx`; the guide layout gains a full-width option without the contents list; new `docs/src/content/components/color-wheel.mdx` and examples.
- No change to the theme config format, the CLI, share links or stored drafts.
