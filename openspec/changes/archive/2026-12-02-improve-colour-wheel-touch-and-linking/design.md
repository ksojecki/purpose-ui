# Design

## Context

`ColorWheel` (`src/forms/ColorWheel/`) draws an OKLCH hue × chroma slice on a canvas at one lightness. `WheelCanvas.tsx` computes the in-gamut chroma for each whole hue (`gamutEdge`) and paints points past it with the clamped colour at alpha 150. `useWheelDrag.ts` moves the handle nearest to the press. Handles are `<input type="range">` with `pointer-events: none`, 20 px (main 24 px), placed by `pointPosition` against a fixed `maxChroma` (0.2). Sizes are fixed classes (`size-40/56/72`) with matching canvas pixel counts.

The generator (`docs/src/app/generator/`) builds handles in `colourRoles.ts`: primary is `main` while a harmony exists, secondary and accent are `linked` until pinned, then `free`. `setRoleColor` moves the harmony base for primary and pins every other role.

Measured at 390 px wide with the starter config: handles 20–33 px apart; a press 18 px from primary towards secondary grabs secondary and pins it. The sRGB slice at L ≈ 0.49 is close to a hexagon, so the faded clamped area shows as straight seams.

## Goals / Non-Goals

**Goals:**

- Behaviour in `specs/ui-forms/spec.md` and `specs/ui-docs/spec.md`.
- Keep the `onChange(id, hex)` contract: the wheel stays unaware of harmonies; the generator decides what a linked drag means.
- Colours on the wheel chrome come from theme tokens only, in light and dark.

**Non-Goals:**

- Applying the draft theme to the whole docs site (separate change).
- Changing the harmony maths in `src/internal/theme-generator/harmony.ts` or the config format.
- A lock or link glyph drawn on the wheel itself; the dashed outline stays the wheel's marker for a free handle, and the link state lives in the seed list.

## Decisions

### Gamut: transparent outside, SVG outline on the edge

The canvas skips pixels past the edge (alpha 0), so the wheel's `bg-base-200` shows through. The edge is an SVG `<path>` over the canvas, built from the same 360 per-hue limits, stroked with `stroke-base-content` at reduced opacity and `vector-effect: non-scaling-stroke`. The edge limits move to `gamutEdge.ts` in the `ColorWheel` folder, shared by the canvas, the outline and the rim fit, and memoised per (lightness, rim).

Alternative: a relative-chroma wheel where the rim is the gamut edge for every hue. Rejected: turning a harmony would change each handle's distance from the centre, the shape would no longer read as a rotation, and equal radii would no longer mean equal chroma.

Alternative: a hatch pattern outside the edge. Rejected for now: a flat surface plus outline is enough to read as "not available" and costs nothing per pixel.

### Rim fitting: `maxChroma: number | 'auto'`, default `'auto'`

`rimChroma.ts` exports `fitRim(chromas, gamutMax)`: `clamp(max(chromas) × 1.5, 0.08, gamutMax)`, rounded up to 0.01 so small moves do not repaint the canvas. `gamutMax` is the largest in-gamut chroma at the drawn lightness or at any handle's own lightness (review fix), so a vivid handle lighter or darker than the slice stays inside the rim.

The rim is frozen during interaction so a handle does not slide under the pointer:

- Pointer: `useWheelDrag` captures the rim on `pointerdown` and the wheel uses it until `pointerup` or lost capture, then refits.
- Keyboard: the rim refits only when the focused handle's chroma would pass the frozen rim, or when focus leaves the wheel. Up may raise a handle's chroma to the gamut at that handle's own lightness.

Alternative: zoom buttons. Rejected: one more control on a phone, and the wheel can choose well on its own.

### Hit testing in CSS pixels

`useWheelDrag` converts handle positions to CSS px with the wheel box. Targets are circles of radius 22 px. A press on a drawn dot (radius 12 px, main 14 px) grabs that handle, so a spread handle 24 px from main stays reachable. Otherwise, among candidates inside a target the `main` one wins, else the closest. A grabbed handle keeps its offset from the press and moves with the pointer instead of jumping to it. No candidate: the `main` handle moves to the point, else the nearest. The visible dots grow to 24 px (main 28 px). The inputs keep `pointer-events: none`. Each handle also gets a transparent 44 px `<span>` child of the wheel (review fix), so a press on the part of a rim handle outside the disc still reaches the wheel's handlers; which handle a press grabs is still decided by the distance rules above, so overlapping spans need no stacking rules.

### Stacked handles

`spreadHandles` in `wheelGeometry.ts` takes the true positions and returns display positions: handles closer than one dot width (24 px) are grouped; the main handle (or the first in a group) keeps its true point; the others sit on a small ring around it (radius one dot width), in handle order. Hit testing, link lines and focus rings use display positions; `aria-valuetext` and `onChange` use true colours.

### `size="fluid"`

Class `w-full max-w-88 aspect-square` (352 px). The generator uses it at every width; on wide screens the controls column is wider than 352 px, so the wheel stops at its cap. A `ResizeObserver` on the wheel sets the CSS width; the canvas gets `width × min(devicePixelRatio, 2)` backing pixels, redrawn on the next animation frame. Fixed sizes keep their current classes and pixel counts.

### Generator: linked drag turns the harmony

`colourRoles.ts` gains `turnHarmony(config, seeds, role, value)`. It compares the dragged colour with the role's current colour: the hue difference is added to the base hue; the chroma ratio scales the base chroma (when the current chroma is below 0.005, the base takes the chroma difference instead). Base lightness is kept; the result goes through `toGamut`. `ColoursTab` picks the handler by handle kind: `main` → `setRoleColor`, `linked` → `turnHarmony`, `free` → `pinRole`.

Monochromatic offsets are 0°, so a linked drag there turns the base directly, as expected.

### Generator: link toggle and Undo notice

In `RoleRows`, secondary, accent and neutral get a `Button` (`size="sm"`, `variant="ghost"`) with `aria-pressed`, the Tabler link / unlink icon and the accessible name "Link <Role> to harmony". Pressed means linked. Off → `pinRole(current value)`; on → `resetRole`. It replaces the per-row "Reset" for these seeds; status colours keep "Reset", and "Reset to harmony" stays.

Typing into a linked seed's `ColorInput` keeps calling `setRoleColor` (which pins). `useUnlinkNotice` in `SeedColours.tsx` stores `{ role, before: config }` for the first change that turns a linked seed into a pinned one, and shows an inline `Alert` (`purpose="info"`, `variant="soft"`) under the seed list inside an `<output>` element (implicit `status` role) that stays mounted: "<Role> is no longer linked to the harmony." with an Undo button and a close button. Undo calls `onChange(before)`. The notice clears after 6 s, on close, or on the next unrelated change. An inline alert rather than a toast keeps it next to the field that caused it and needs no provider in the docs app.

## Risks / Trade-offs

- [Default rim change moves handles in existing apps] → Called out as a behaviour break in the proposal and changeset; `maxChroma={0.2}` restores it; docs example shows both.
- [Rim refit on release makes the wheel jump] → Refit only after release and only when the rounded rim changes; the outline and handles move together, so relative positions stay readable.
- [Chroma ratio is noisy near the gamut edge, where harmony seeds are clamped] → Clamp the new base chroma to the gamut at its own hue; tests cover a mid-gamut case, and the hex field stays the precise control.
- [Spread handles sit a few px from their true colour] → Only when they would otherwise hide each other; the true colour stays in `aria-valuetext` and the seed list.
- [`ResizeObserver` missing in the test environment] → Guard it; fall back to the `lg` pixel count.

## Migration Plan

Minor changeset for `@ksojecki/purpose-ui` noting the `maxChroma` default and the press behaviour; docs consume the new version through the workspace. Rollback is a revert; no stored data changes.
