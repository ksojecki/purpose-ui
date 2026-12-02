# Design

## Context

`docs/src/app/generator/ThemeGenerator.tsx` renders, top to bottom: name and `ThemeSettings`, eight `ColorInput`s (`SeedControls`), `ShapeControls`, the preview panes, the contrast report and the export actions, all inside `DocsArticle`, which reserves a 12rem contents column at `xl`. The preview starts about 1,800 px below the base colour at 1440 px. It shows buttons, an input, badges and an alert, but not the table and navbar the `ui-docs` spec asks for, and narrow screens get both panes stacked rather than a switch. Colour maths (`oklchOf`, `hexOf` with chroma gamut mapping, `harmonySeeds`) already live in `src/internal/theme-generator/`. A clickable mockup of the target layout is attached to the proposal PR.

## Goals / Non-Goals

**Goals:**

- Every control change visible in the preview without scrolling, at 1440 px and 375 px.
- A reusable `ColorWheel` that apps can use outside the generator.
- No change to the theme config, the CLI, share links or stored drafts.

**Non-Goals:**

- Using `ColorWheel` inside `ThemeSettings`; apps keep the current form. A later change can add it.
- Editing lightness on the wheel itself, or a 3D gamut view.
- Status colours on the wheel; they keep their `ColorInput`s, folded behind a disclosure.

## Decisions

### Workbench layout

The page keeps the guide intro, then renders the generator as a two-column grid at `lg`: controls `minmax(20rem, 26rem)`, preview `1fr` with `position: sticky; top` and `max-height: calc(100dvh - …)`. Below `lg` the preview comes first, sticky at the top, capped at `50dvh` with its own scroll, showing one scheme behind a `SegmentedControl` (Light/Dark); at `lg` a third option, Both, stacks the light and dark panes in the scrolling preview column. Light is the default. The docs shell caps the page at `max-w-6xl`, so the preview column is too narrow for two panes side by side.

Guide frontmatter gains `layout: wide`; `GuideView` passes it to `DocsArticle`, which then skips the contents column. Alternative considered: a dedicated route outside the guides. Rejected; the page would lose the guide nav entry, prerender and search wiring for little gain.

### Tabs for the controls

Controls use the existing `Tabs` from `@ksojecki/purpose-ui/navigation`: Colours, Shape, Contrast, Export. Tab state is local and not in the share link. Alternative considered: one long column beside the sticky preview. It works on wide screens but still buries Export below 1,500 px of controls, and on narrow screens the sticky strip leaves even less room.

### `ColorWheel` API

```ts
type ColorWheelHandleKind = 'main' | 'linked' | 'free';

interface ColorWheelHandle {
  id: string;
  label: string; // accessible and tooltip name, e.g. "Accent"
  value: string; // hex
  kind?: ColorWheelHandleKind; // default 'free'
}

interface ColorWheelProps {
  label: string;
  handles: ColorWheelHandle[];
  onChange: (id: string, value: string) => void;
  lightness?: number; // OKLCH L of the drawn slice; defaults to the main handle's
  maxChroma?: number; // rim chroma, default 0.2
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  hint?: string;
  className?: string;
}
```

The wheel is controlled and knows nothing about harmonies: the generator maps seeds to handles (primary `main`, secondary/accent `linked` unless pinned, then `free`; neutral is not drawn, it sits near the centre and would add noise) and on `onChange` either sets `harmony.base` (main) or pins the seed. This keeps harmony rules in one place (`harmonySeeds`) and keeps the component useful for, e.g., category colours in web-projects.

Rendering: a `<canvas>` draws the hue × chroma slice once per lightness change (ImageData, about 60k pixels at `lg`, under 5 ms), with out-of-sRGB pixels drawn at reduced opacity over a neutral fill, so the gamut edge is visible in both schemes. Handles and link lines are absolutely positioned elements and an SVG on top, so focus rings, hover and dashed outlines use theme tokens (`--color-base-100` border, `--color-base-content` outline) and not fixed colours. Alternative considered: CSS `conic-gradient(in oklch …)` with a radial overlay. It is cheap but cannot show the gamut edge, and the overlay greys the hue non-perceptually.

Input: pointer events with `setPointerCapture` on the wheel; a press on the wheel background moves the nearest handle, so hitting a small handle is not required. Each handle is a native `<input type="range">` (role `slider`, value the hue) with `aria-valuetext` "hue 210°, chroma 0.12", and the key map from the spec; Home/End are not used. The hex fields in the role list remain the text alternative.

Colour maths: `ColorWheel` imports `oklchOf` and `hexOf` from `src/internal/theme-generator/color.ts`; out-of-gamut drops use the same chroma reduction `hexOf` already does. That pulls `culori` into the `forms` chunk; it is already a hard dependency, and the forms entry gains about 10 kB min+gz only for apps that import `ColorWheel`, since the build keeps components tree-shakeable.

### Generator structure

`ThemeGenerator.tsx` keeps config state, restore and draft saving. New pieces in `docs/src/app/generator/`: `Workbench.tsx` (grid and sticky preview), `ColoursTab.tsx` (wheel, harmony select, lightness `Range`, hex field, `RoleList`, status disclosure), `PreviewStage.tsx` (scheme switch, contrast status, `PreviewApp` panes), `ExportTab.tsx` (current `GeneratorActions` plus the "Use it in an app" text). `ShapeControls` moves into its tab as it is. `ContrastReport` moves into the Contrast tab and changes from listing failures only to listing every pair with a pass or fail label, as the `ui-docs` contrast requirement already asks. Each file stays under the lint limits (300 lines, 80-line functions). The lightness control sets the base colour's OKLCH L and is in the config only through `harmony.base`.

Dragging updates state on every pointer move; the generator already runs `generated(config)` synchronously, about 2 ms per call, so no throttling is planned. Draft saving to localStorage is deferred to pointer up (and debounced for keyboard) to avoid a write per frame.

## Risks / Trade-offs

- [A 2D control is hard for screen-reader users] → Hue and chroma both have keys and spoken values, and every seed keeps a hex field.
- [Sticky preview on short landscape phones leaves little room] → The strip is capped at 50 dvh and scrolls inside; below 500 px height it stops being sticky.
- [Canvas is not prerendered] → The server render shows the wheel's frame and handles; the canvas paints after hydration, as the generator does today.
- [`culori` in `forms`] → Measure the `forms` chunk before and after in `pnpm build`; if it grows for apps not using the wheel, move `ColorWheel` to its own subpath before release.
