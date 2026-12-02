# Tasks

## 1. ColorWheel component

- [ ] 1.1 Add `src/forms/ColorWheel.tsx` with the props in design.md: canvas slice with the gamut edge, handles, link lines, pointer dragging and nearest-handle press; verify `src/forms/ColorWheel.spec.tsx` covers drag maths (hue and chroma to hex at fixed lightness), controlled updates and gamut clamping
- [ ] 1.2 Add keyboard and ARIA: `role="slider"`, label, `aria-valuetext`, arrow and Shift steps, disabled; verify spec tests for each key and that `onChange` is not called when disabled
- [ ] 1.3 Export `ColorWheel` and its types from `src/forms/index.ts` and add a minor changeset; verify `pnpm build` lists it in `dist/forms/index.d.ts` and the `forms` chunk size is recorded in the PR
- [ ] 1.4 Add `docs/src/content/components/color-wheel.mdx` with basic, harmony (linked handles) and disabled examples in `docs/src/examples/color-wheel/`; verify `pnpm docs:test` (coverage) passes and the page works in every palette, light and dark, and at 375 px
- [ ] 1.5 Add `ColorWheel` under `forms` in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes
- [ ] 1.6 Keyboard and screen reader check of the component page: Tab to each handle, arrows move it, VoiceOver or NVDA announce label, hue and chroma; record the result in the PR

## 2. Workbench layout

- [ ] 2.1 Add `layout: wide` to guide frontmatter and make `DocsArticle` skip the contents column for it; verify a `GuideView` test and that other guides keep their contents list
- [ ] 2.2 Add `Workbench.tsx` and `PreviewStage.tsx`: two columns with a sticky preview at `lg`, a sticky strip capped at 50 dvh below it, the Light/Dark/Both switch and the contrast status line; verify at 1440 px and 375 px that changing a control shows in the preview without scrolling
- [ ] 2.3 Replace `PreviewPane` with a sample app (navbar, heading, buttons for every purpose, field, table with status badges, alert) built from package components; verify the site theme is unchanged while the preview uses the generated tokens, in light and dark

## 3. Tabs and colour controls

- [ ] 3.1 Group controls in `Tabs` (Colours, Shape, Contrast, Export); move `ShapeControls` and the export actions plus the "Use it in an app" text into their tabs; verify switching tabs keeps the config and the share link round trip still passes
- [ ] 3.2 Make `ContrastReport` list every required pair per scheme with ratio, threshold and a pass or fail label in text (today it lists failures only); verify a test that a passing config shows every pair as passing
- [ ] 3.3 Add `ColoursTab.tsx`: wheel with primary as main and secondary/accent as linked or free, harmony select, lightness `Range`, base hex field, role list with "From harmony"/"Pinned" and reset, status colours in a `Disclosure`; verify `generatorConfig` tests for drag-to-pin and reset, and that exports contain only pinned seeds
- [ ] 3.4 Save the draft on pointer up and debounced for keys; verify a test that a drag writes storage once
- [ ] 3.5 Update `docs/src/content/guides/theme-generator.mdx` copy for the wheel and the new layout; verify the page renders and its links work
- [ ] 3.6 Keyboard and screen reader pass over the whole generator: tab order controls → preview switch → contrast link, every control named; check every palette, light and dark, at 1440 px and 375 px, with screenshots in the PR

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`, then install the archive in a clean consumer and render `ColorWheel` from `@ksojecki/purpose-ui/forms`; verify all pass

## Workflow follow-up

- Archive the change in the implementation PR, after review.
