# Tasks

## 1. Setup

- [x] 1.1 Add a minor changeset for `@ksojecki/purpose-ui` describing the `maxChroma` default and the press behaviour; verify `.changeset/` holds it and `pnpm changeset status` lists a minor bump

## 2. Gamut edge (ColorWheel)

- [x] 2.1 Move the per-hue edge computation to `src/forms/ColorWheel/gamutEdge.ts`, memoised per lightness and rim, with a spec checking a known hue's limit at L 0.49 and the cache hit; verify `pnpm test src/forms/ColorWheel`
- [x] 2.2 Make `WheelCanvas` leave out-of-gamut pixels transparent and draw the edge as an SVG path stroked with `stroke-base-content`; add a `ColorWheel.spec.tsx` case asserting no out-of-gamut pixel has alpha and the outline path exists; verify in the docs at 390 px, light and dark, that no straight seams remain (screenshot)

## 3. Rim fitting (ColorWheel)

- [x] 3.1 Add `rimChroma.ts` with `fitRim` (×1.5, floor 0.08, cap at gamut max, rounded up to 0.01) and unit tests for the floor, the cap and the 0.07 → handles-at-two-thirds case
- [x] 3.2 Widen `maxChroma` to `number | 'auto'` with default `'auto'`; freeze the rim in `useWheelDrag` from pointer down to release, and for keyboard until the focused handle would pass it or focus leaves; tests for "rim holds during a drag" and "fixed rim" scenarios; verify `pnpm test src/forms/ColorWheel`

## 4. Pointer targets and stacked handles (ColorWheel)

- [x] 4.1 Rewrite the press logic in `useWheelDrag` to use 22 px CSS-pixel targets, main-first, and move the main handle on an empty press; grow dots to 24 / 28 px; tests for the three "picks the handle under the pointer" scenarios
- [x] 4.2 Add `spreadHandles` to `wheelGeometry.ts` and use display positions for drawing, link lines and hit tests; test two handles with the same hue and chroma are both visible, focusable and draggable, and `onChange` reports true colours

## 5. Fluid size (ColorWheel)

- [x] 5.1 Add `size="fluid"` (`w-full max-w-88 aspect-square`, `ResizeObserver`, backing pixels capped at 2×, fallback without the observer); test the canvas width follows a mocked resize from 343 to 240 px
- [x] 5.2 Update `docs/src/content/components/color-wheel.mdx` and `docs/src/examples/color-wheel/*`: document `maxChroma="auto"`, `size="fluid"`, the press rules and the gamut outline; add a fluid example; verify `pnpm docs:test` and the page renders at 375 and 1280 px
- [x] 5.3 Keyboard and screen reader check of the wheel: Tab to each handle, arrows and Shift+arrows still step as specified, the announced hue and chroma are true colours for spread handles; record the result in the PR

## 6. Generator linking (docs)

- [x] 6.1 Add `turnHarmony` to `docs/src/app/generator/colourRoles.ts` with `colourRoles.spec.ts` cases for a 20° turn, a chroma ×1.25 drag, the near-zero chroma fallback and monochromatic; verify `pnpm docs:test`
- [x] 6.2 Route wheel changes by handle kind in `ColoursTab.tsx` (`main` → base, `linked` → `turnHarmony`, `free` → pin) and pass `size="fluid"` (it covers below `lg`; wider screens cap at 352 px); verify by dragging the accent at 390 px that nothing is pinned and all handles turn
- [x] 6.3 Add the link toggle (`aria-pressed`, Tabler link / unlink icon, name "Link <Role> to harmony") for secondary, accent and neutral, replacing their per-row Reset; tests for unlink, link again and typed colour unlinks
- [x] 6.4 Add the inline Undo notice in a `role="status"` region, closing after 6 s, on close or on the next unrelated change; tests for Undo restoring the config and for no notice after a toggle
- [x] 6.5 Update `docs/src/content/guides/theme-generator.mdx` text on linking, unlinking and Undo; keyboard and screen reader check of the toggle and the notice (Space toggles, pressed state announced, notice read once)

## 7. Integration

- [ ] 7.1 Headless check of `/theme-generator/` at 390 × 844 (2×) and 1280 × 900, light and dark: wheel fills the tab on the phone, handles spread, a press 15 px off primary moves only primary; attach screenshots of the changed states to the PR
- [x] 7.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, plus `pnpm docs:test` and `pnpm docs:typecheck`; all pass

## Workflow follow-up

- Archive the change after review and merge.
- Plan the separate docs change for the live site-wide preview on phones.
