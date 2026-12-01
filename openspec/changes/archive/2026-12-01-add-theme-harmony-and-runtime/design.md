# Design

## Context

- `add-theme-generator` shipped the generator core in `0.4.0`:
  - `parseThemeConfig`, which rejects unknown fields.
  - `generateTheme`, which returns light and dark `ThemeTokens` plus a contrast report.
  - `themeCss`, which writes `@plugin "daisyui/theme"` blocks that need a Tailwind build.
  - The `purpose-ui-theme` CLI.

  It lives in `src/internal/theme-generator/` and is exported from `@ksojecki/purpose-ui/theme-generator`, a plain-TypeScript entry with no DOM or React. Its docs page (`add-theme-generator` group 4) is not built yet. It belongs in this repo's `docs/` package, which now hosts the docs again.

- `theme.css` reads tokens through `var()`. It derives `--focus-ring-color` and `--overlay-backdrop` on `:root` from `--color-primary`, `--color-base-content` and `--overlay-scrim`.
- daisyUI themes select on `[data-theme=<name>]`, and components read only tokens. So a rule that sets the tokens under a new `data-theme` value restyles every component, with no Tailwind involved.
- Docs: `public/theme-init.js` applies the stored palette and scheme (`ui-docs-theme`) before hydration. `ThemeMenu` lists the four palettes and the two schemes.
- `libs/web-platform` in web-projects already has `ColorScheme = 'light' | 'dark' | 'system'`, `readStoredScheme`, `storeScheme` and `applyScheme`. Its AGENTS.md notes that inline no-flash scripts break under CSP, so it ships them as static files.

## Goals / Non-Goals

**Goals:**

- One generator and one stored-theme format, shared by the docs site and apps.
- One place to restyle: a single stylesheet and the `data-theme` attribute.

**Non-Goals:**

- Typography, spacing or density in the theme. Only colours, radius, border and contrast, as the config already covers.
- Server-side persistence of a user's theme. Apps can sync the stored config to their backend later; this change only covers the browser.
- Changing `theme.css`, built-in palettes, or the tokens components read.
- Adopting the API in budget. That is a later web-projects change.

## Decisions

### Harmony in the config, resolved by the parser

- New `src/internal/theme-generator/harmony.ts` exports `HARMONY_SCHEMES` and `harmonySeeds(base, scheme): Record<SeedRole, string>`. A new exported type `ThemeConfigInput` describes the document as written: with `harmony`, `colors` and each seed are optional. `parseThemeConfig` accepts `harmony` and fills in each seed missing from `colors` from `harmonySeeds`. It returns a `ThemeConfig` whose `colors` is always complete and which keeps `harmony`. Editors keep the input, not the parsed result: `ThemeSettings`, the stored entry and the docs page hold a `ThemeConfigInput`, so a seed present in `colors` is pinned and an absent one follows the harmony. Parsing is only the step before generation. `generateTheme`, `themeCss` and the CLI do not change, and the `ThemeConfig.colors` type stays as it is, so the change is not breaking.
- The maths runs in OKLCH, with the base's lightness and chroma:

  | Scheme              | Secondary hue | Accent hue | Notes                                          |
  | ------------------- | ------------- | ---------- | ---------------------------------------------- |
  | monochromatic       | +0°           | +0°        | lightness steps, see below                     |
  | analogous           | +30°          | −30°       |                                                |
  | complementary       | +0°           | +180°      | secondary C ×0.5, a muted primary              |
  | split-complementary | +150°         | +210°      |                                                |
  | triadic             | +120°         | +240°      |                                                |
  | tetradic            | +90°          | +180°      | the fourth hue (+270°) is not used by any role |
  - Monochromatic lightness: secondary at L +0.12 and C ×0.6, accent at L −0.12. When a step would leave 0.15–0.9, it goes the other way at twice the size, so both stay at least 0.1 from primary and from each other. A white base gives two darker greys, and a black base two lighter ones.
  - Neutral: the base hue at L 0.3 and C `min(0.02, base C)`, so an achromatic base gives an achromatic neutral. A typical base lands close to `generic`'s `#2f3742`.
  - Lightness is clamped to 0.15–0.9 before gamut mapping. The generator moves lightness for contrast afterwards anyway.

- Status colours keep their fixed semantic hues (info 250°, success 150°, warning 75°, error 25°) and do not follow the harmony, so `error` still reads as an error.
- Alternative: harmony only as a docs-page helper that writes four seeds. Rejected: the config would lose the intent, and the CLI and apps could not rebuild from one base colour.
- Alternative: HSL hue rotation. Rejected for the same reason as in `add-theme-generator`: equal HSL hue steps are not equal perceived steps.

### `@ksojecki/purpose-ui/theming` entry

The entry is a new `src/theming/index.ts`, with the implementation in `src/internal/theming/`:

- `styleText.ts` has `themeStyleText(theme: GeneratedTheme): string`. For each scheme it emits a rule `[data-theme="<name>"]` or `[data-theme="<name>-dark"]` with `color-scheme` and every token as `--<token>: <value>;`, in `THEME_TOKENS` order. Each rule also redeclares the tokens `theme.css` derives on `:root` (`--focus-ring-color` and `--overlay-backdrop`, with the same formulas), so a theme scoped to a nested element gets its own focus ring and backdrop.
- `applyTheme.ts`:
  - `applyTheme(theme, { document } = {})` keeps one constructed `CSSStyleSheet` per document (`replaceSync`) in `document.adoptedStyleSheets`, after the compiled CSS. A constructed sheet is CSSOM, not an inline `<style>`, so it works under `style-src 'self'` without `'unsafe-inline'` or a nonce. It throws for the built-in palette names.
  - `removeTheme()` takes the sheet out of `adoptedStyleSheets`.
- `storedTheme.ts`:
  - `StoredTheme = { version: 1, generator: string, config: ThemeConfigInput, scheme: ColorScheme, css: string }`, where `ColorScheme` is `'light' | 'dark' | 'system'`, the same union as web-platform.
  - `readStoredTheme(key)` parses the entry with `parseThemeConfig`. It returns `null` for a missing, invalid or unreadable entry, and regenerates `css` in memory when `generator` is not the current package version. It never writes back: the stable and next docs share an origin and run different versions, so a rewrite on read would make their tabs overwrite each other through `storage` events. Only `storeTheme` writes.
  - `storeTheme(key, config, scheme)` writes the entry, swallowing storage errors.
  - `clearStoredTheme(key)` removes it.
  - `css` is stored so `theme-init.js` can apply it without bundling the generator. It is about 3 KB.
- `themeName(config, scheme, prefersDark)` returns `<name>` or `<name>-dark`.
- `useStoredTheme({ storageKey, root?, setDataTheme = true })` is built on `useSyncExternalStore`, over storage plus the `storage` event, and returns `{ config, scheme, setConfig, setScheme, clear }`. An effect applies the CSS (regenerated by `readStoredTheme` when stale) and, unless `setDataTheme` is `false`, sets `data-theme`. An app that lets users pick between the custom theme and other palettes passes `false` and sets `data-theme` itself. With `system` it listens to `matchMedia('(prefers-color-scheme: dark)')`.
- `ThemeSettings.tsx` is a controlled `{ value: ThemeConfigInput, onChange, labels }` form built from library controls:
  - `FormField` with `ColorInput` for the base colour.
  - `Select` for the harmony scheme.
  - `SegmentedControl` for radius (`sharp`, `soft`, `round`) and contrast (`AA`, `AAA`).
  - A swatch row: four small framed swatches with role names in text. The frame carries meaning, since each one is a colour sample.

  It is unboxed and lays out in one column on narrow screens. `labels` holds every string, including scheme option names, so apps own their wording and translations.

- `culori` is reached only through the generator, so only the `theme-generator` and `theming` chunks import it. A build check keeps it out of the component chunks.
- Alternative: put all of this in `theme-generator`. Rejected: that entry is specified as DOM- and React-free so the CLI can use it in Node.
- Alternative: inline custom properties on `<html>`. Rejected: they would beat every `[data-theme]` rule, including scoped previews, and could not hold a light and a dark variant at once.

### No-flash script as a static file

`theme-init.js` sits at the package root, is hand-written ES2017 and is exported as `./theme-init.js`. It reads `document.currentScript.dataset.storageKey`, parses the entry, adopts a constructed stylesheet with `css` (the same sheet `applyTheme` later replaces, found through a `document` property), and sets `data-theme` only when the tag has `data-apply-theme`. Apps copy it into their public directory or serve it from the package. It never bundles the generator. A spec checks that its storage and markup contract matches `storedTheme.ts` and `applyTheme.ts`.

### Docs site

- The generator page (`add-theme-generator` group 4) gains a "Colour harmony" group at the top: base colour and scheme. The seed `ColorInput`s show harmony values. Editing one pins it, which shows a "Reset to harmony" button next to it. The page state holds `harmony` plus the pinned seeds only. Export, share link and storage write that raw state, and `parseThemeConfig` resolves the rest.
- "Use on this site" stores the theme under `ui-docs-custom-theme` under its config name (built-in names are refused), calls `applyTheme` so the stylesheet is installed at once, and then calls `applyThemeChoice({ palette: 'custom', scheme })`. `ThemeMenu`, which `SiteLayout` renders on every page, mounts `useStoredTheme` with `setDataTheme: false`, which keeps the stylesheet in step with storage (another tab, removal, an upgraded generator) and leaves the palette choice to `ThemeMenu`, so a reader who saved Custom and then picked Budget still gets Budget after a reload. When the entry disappears while Custom is selected (removed in another tab), `ThemeMenu` sees the hook's `config` turn `null` and switches the site to `generic`. "Remove custom theme" clears it and switches the site to `generic`.
- In `themeChoice.ts`, `Palette` gains `custom`. `ThemeMenu` lists "Custom" when the entry exists, and otherwise a "Create a custom theme" link to the generator page.
- `index.html` loads the package's `theme-init.js` (copied by the docs build) with `data-storage-key="ui-docs-custom-theme"` before the docs' own `theme-init.js`. The docs script accepts `custom` only when the package script has installed the custom stylesheet (the same `document` property `applyTheme` uses), and otherwise falls back to `generic`, so a rejected entry never leaves the site without a palette.
- New pages:
  - A `theming` guide section covering `applyTheme`, `useStoredTheme` and `theme-init.js`, with a CSP note.
  - The `ThemeSettings` component page, which the coverage spec requires.
- Colours on the page come only from theme tokens and the generated preview tokens. The swatches use generated values as data, not fixed design colours.

## Risks / Trade-offs

- [A harmony accent lands near the error or warning hue] → Status colours keep fixed hues, and pinning a seed overrides the harmony. The docs page shows the status colours next to the harmony swatches, so a clash is visible.
- [Stored CSS goes stale after an upgrade] → The stored `generator` version triggers regeneration in `readStoredTheme` and the hook. `theme-init.js` cannot regenerate, so it applies the stored CSS as is. The spec requires an app that loads it to also apply the stored theme at startup, with `useStoredTheme` or with `readStoredTheme` followed by `applyTheme`, which replaces the sheet with freshly generated CSS. Stale CSS lasts until hydration, on each load until the user saves the theme again.
- [The runtime style order loses to app CSS] → Adopted sheets come after every document stylesheet in the cascade, and rule names do not collide with built-in palettes, which applying a built-in name refuses.
- [Old generators reject `harmony` configs] → The changeset and theming guide say a `harmony` config needs `>=0.5.0`. The CLI reports the unknown field with its path.
- [`theming` pulls in `culori` (about 20 KB min)] → Only apps that import `theming` pay for it, and `theme-init.js` stays generator-free.

## Migration Plan

Additive. Ships as `0.5.0` through `next` → `main`. Existing configs, CSS and components are unchanged. Rollback is a patch that removes the `theming` exports and the `harmony` field, which no released consumer depends on yet.
