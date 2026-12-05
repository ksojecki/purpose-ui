---
name: tactile-style
description: Change how Purpose UI draws depth (shadows, highlights, recesses, knobs, overlays) in theme.css or the Tactile tokens, keeping Default unchanged, and compare the result in every palette, scheme and style with a before and after contact sheet. Use when a control or surface looks flat, inconsistent or off in Tactile, when adding a Tactile-only shape, or when reviewing a screenshot of the docs.
---

# Tactile style

Default and Tactile share one `theme.css`. Tactile is a set of tokens from `src/internal/theme-generator/tactileTokens.ts`; Default leaves them unset. Every rule below exists because one of these went wrong once.

## Rules

**Default stays as it is.** Generated Default CSS must stay byte for byte the same (`css.spec.ts`), and a Tactile change must not change how Default renders. Check both styles in every screenshot.

**Read a depth token with a fallback to the old value.** `box-shadow: var(--recessed-shadow, revert-layer)` keeps daisyUI's own declaration in Default. Do not copy daisyUI's declarations into `theme.css` as a fallback: the package accepts daisyUI `^5.6`, and 5.6 and 5.7 draw some controls differently from 5.8 (the Firefox range thumb painted its fill with shadows).

**A Tactile-only shape gets a switch token.** `range-knob` and `choice-cap` are numbers, `1` in Tactile and unset in Default. Derive each value from the switch **without a fallback**, and read it **with** `revert-layer`:

```css
.purpose-range {
  --range-knob-border: calc(var(--range-p) * (1 - var(--range-knob)));
}
.purpose-range::-webkit-slider-thumb {
  border-width: var(--range-knob-border, revert-layer);
}
```

Unset, `var(--range-knob)` makes `--range-knob-border` invalid and the property reverts to daisyUI. Set to `0`, the value must land on daisyUI's own value too, since `0` is the documented override for the Default look: mix a colour with daisyUI's variable for that control (`color-mix(in oklab, <cap> calc(100% * k), var(--range-thumb))`, or `var(--btn-bg)`), never with a fixed token such as `base-100`, and set the property that reads the variable rather than the variable itself. A gradient cannot be mixed, so scale its `background-size` by the token. Register a new switch like any depth token: `THEME_DEPTH_TOKENS` in `tokens.ts`, both copies of `theme-config.schema.json`, the `initial` reset on `[data-theme]` at the top of `theme.css`, `tactileTokens.ts`, and `docs/src/tactile-palettes.css` (`node docs/scripts/writeTactilePalettes.mts`). Scope the rules to a class the component adds (`purpose-range`), so a raw daisyUI class in an app keeps its look.

**One rule for selected and current states.** A knob on a track is raised (Switch, Radio dot, Range knob, selected SegmentedControl option, selected Calendar day). A current or pressed pill is recessed (current navbar link, active Menu row, pressed toggle button). A position marker stays flat (Tabs underline, SideNav marker).

**Knobs are light caps in both schemes.** A dark `base-100` knob disappears on a dark track. Use `light-dark(var(--color-base-100), color-mix(in oklab, var(--color-base-content) 82%, var(--color-base-100)))` and a `--control-border` ring. An element that holds a label (a selected segment) must not take the knob cap: lift it about 12% toward `base-content` in dark, so the label keeps its contrast.

**Keep a knob on a track even, in geometry and in shading.** Half-pixel paddings snap unevenly (daisyUI's switch padding is 2.5px at `toggle-sm`), so round them to whole pixels. A light lower lip on the track or a downward knob shadow makes a knob look low; a top-only recess or a darker knob bottom makes it look high. Use an even recess all round, an even blur on the knob and only a light top on its face, and check at 8× zoom (`compare.mjs --scale 8 --selector`). `pnpm test:geometry` checks the geometry in Chromium against the built docs and runs in CI.

**Same kind, same depth.** Framed panels share `.paper-panel` and `.card` (`--paper-shadow`); floating surfaces share the `paper-overlay` utility (1px top highlight, a sheen that fades out in 2.5rem, `--elevation-3`). `src/depthTokens.spec.ts` fails on Tailwind's fixed shadow scale (`shadow`, `shadow-lg`, `shadow-inner`…) in `src/`. Utilities in a component are layered; an unlayered rule in `theme.css` (`.btn`, `.card`) beats them, so a `shadow-lg` on a button never applied.

**Nested shapes are concentric.** An element inset inside a rounded track takes the track radius minus the inset: SegmentedControl options use `calc(var(--radius-field) - 3px)` for a 1px border and 2px padding.

**The build rewrites some selectors.** Lightning CSS turns `:dir(rtl)` into a `:lang()` list that misses a `dir` attribute, so write `[dir='rtl'] .x, .x[dir='rtl']` like daisyUI. It lowers `light-dark()` to `--lightningcss-light`/`-dark` variables, which work because the daisyUI themes set `color-scheme`. Check the built CSS in `docs/dist/client/assets/` when a selector or function seems to do nothing.

**Focus ring.** Elements with `tabindex="-1"` take focus from scripts and skip links and draw no ring; Safari treats focus after a tap as focus-visible.

**Guard new CSS functions with `@supports` on a real property.** A custom property accepts any token, so `--toggle-p: round(...)` is kept by a browser that cannot compute `round()`, and every property that reads it becomes invalid (the switch collapsed to its border in Chrome 124). Wrap such rules in `@supports (padding: round(nearest, 1em, 1px))` or similar, with mixed units so the build cannot fold the query. `light-dark()` and `color-mix()` are lowered by the build with their own fallbacks.

**Forced colours drop shadows and gradients.** A knob drawn only by `box-shadow` vanishes; keep a real 1px border under `@media (forced-colors: active)`.

## Compare before and after

1. Build and serve the docs (as in `docs-site-audit`): `pnpm build && pnpm docs:build`, then `pnpm --filter @ksojecki/purpose-ui-docs exec vite preview --outDir dist/client --port 4600`.
2. Try a change as a CSS file first, without touching `theme.css`, and capture it next to the current look:

   ```sh
   node .agents/skills/tactile-style/scripts/compare.mjs \
     --pages /components/switch/,/components/segmented-control/ \
     --palettes budget --schemes light,dark --styles default,tactile \
     --inject mockup.css --scale 4
   ```

   It sets the palette, scheme and style through the docs `ui-docs-theme` storage entry, captures the first `[data-example-preview]` of each page (`--selector`, `--count`), and writes `review-output/tactile-style/index.html`. Pass `--executable /usr/bin/google-chrome` when Playwright's Chromium is not installed.

3. Show the user the before and after for light and dark, both styles, and let them pick before writing the change. Mock-ups that only touch Tactile must show Default unchanged.
4. Implement in `theme.css` with the switch-token pattern, add a CSS test that each derived value has no fallback and each property reads it with `revert-layer` (see `src/forms/Range.spec.tsx` and `src/surfaces.spec.tsx`), then capture again without `--inject` for the PR screenshots under `docs/screenshots/<topic>/`.

To find what else needs work, capture many pages at once (`--pages` with a list, `--count 2`) in dark Tactile, where problems show first, and read the contact sheet.
