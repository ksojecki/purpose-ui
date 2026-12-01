## Why

The theme generator (`add-theme-generator`) asks for four seed colours chosen by hand, and its output only reaches an app as CSS compiled at build time. The owner wants two things on top of it: a generator that builds a palette from one colour with colour-theory rules, and a custom theme that is saved in the browser and restyles every component from one place. That works on sojecki.pl/ui and in apps such as budget, where each user can pick their own theme in settings.

## What Changes

- **Colour harmony in the theme config.** The config gets an optional `harmony` field: `{ "base": "#hex", "scheme": "<scheme>" }`. The schemes are `monochromatic`, `analogous`, `complementary`, `split-complementary`, `triadic` and `tetradic`. When `harmony` is present, `colors` becomes optional. Any seed missing from `colors` comes from the base colour by rotating the OKLCH hue, and seeds listed in `colors` still win. The generator exports `harmonySeeds(base, scheme)`, the JSON Schema documents the field, and the CLI builds such configs unchanged.
- **Runtime theming entry `@ksojecki/purpose-ui/theming`**, which needs no build-time CSS compile:
  - `themeStyleText(theme)` writes plain `[data-theme]` CSS rules from generated tokens, so the browser can apply them without Tailwind.
  - `applyTheme(theme)` and `removeTheme()` put that CSS in one constructed stylesheet (allowed under a strict `style-src` CSP), so every component on the page restyles from one place.
  - `readStoredTheme`, `storeTheme` and `clearStoredTheme` keep the config, the light, dark or system choice, and the generated CSS in `localStorage` under a key the app chooses.
  - `useStoredTheme({ storageKey })` is a React hook. It reads the stored theme, applies it, sets `data-theme`, follows the system scheme, syncs across tabs, and exposes setters for a settings screen.
  - `ThemeSettings` is a controlled form with base colour, harmony scheme, corner radius and contrast target. It shows swatches of the derived roles, and apps pass in all of its text.
- **No-flash script.** The package ships `theme-init.js` as a static file (the export `@ksojecki/purpose-ui/theme-init.js`). It applies a stored theme before first paint. It is a file rather than inline code, so it also works under a strict CSP (`script-src 'self'; style-src 'self'`).
- **Docs.** The theme generator page gets a harmony picker above the seed controls. A seed the reader changes by hand is pinned and can be reset back to the harmony. "Use on this site" saves the theme in the browser, and the header Theme menu gets a "Custom" palette that restyles the whole site, every component page included, until the reader picks another palette or removes the custom theme. New docs pages cover the `theming` API and `ThemeSettings`.
- **Public API and semver.** This adds a new export subpath, a new static file export, a new component and a new optional config field. Existing exports keep their behaviour, so the release is a minor bump (`0.5.0`). A config that uses `harmony` fails to parse on `0.4.x` generators, and the changeset says so.

## Capabilities

### New Capabilities

- `ui-theming`: applying a generated theme at runtime, persisting it in the browser, the no-flash script, the `useStoredTheme` hook and the `ThemeSettings` component.

### Modified Capabilities

- `ui-themes`: the theme config gains `harmony`, and seeds can be derived from one base colour. This capability is introduced by `add-theme-generator`, which must archive first.
- `ui-docs`: the theme generator page gains the harmony picker and "Use on this site", and the Theme menu gains the Custom palette. This capability is introduced by `add-theme-generator`, which must archive first.

## Impact

- **`src/internal/theme-generator/`:** a new `harmony.ts`. `config.ts` adds the `harmony` field and resolves seeds from it. `theme-config.schema.json` and its `docs/public/` copy gain the field.
- **New `src/theming/index.ts` entry and `src/internal/theming/` implementation:** style text, apply, storage and hook. Also `ThemeSettings.tsx`, the static `theme-init.js` at the package root, and the `vite.config.mts` entry. In `package.json`, `exports` gets `./theming` and `./theme-init.js`, and `files` gets the new file. `culori` stays confined to the `theme-generator` and `theming` chunks.
- **`docs/`:**
  - Theme generator page (built in `add-theme-generator` group 4).
  - `ThemeMenu`, `themeChoice.ts` and `public/theme-init.js`.
  - The theming guide, plus new `theming` and `ThemeSettings` pages.
- **Dependency:** `add-theme-generator` group 4 (the docs page) is implemented first; this change extends that page.
- **Other repos:** web-projects needs nothing now. Budget can adopt `useStoredTheme` and `ThemeSettings` in a later change, alongside `libs/web-platform`'s `ThemeOptions`.
