---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

Theme configs take an optional `harmony` (`{ base, scheme }`): monochromatic, analogous, complementary, split-complementary, triadic or tetradic. It derives every seed missing from `colors`, so a config can name one base colour; `harmonySeeds` is exported from `theme-generator`. A config with `harmony` needs 0.5.0 or later.

New `@ksojecki/purpose-ui/theming` entry for themes users keep in the browser: `applyTheme`/`removeTheme` (one constructed stylesheet, CSP-safe), `themeStyleText`, `storeTheme`/`readStoredTheme`/`clearStoredTheme`, the `useStoredTheme` hook (system scheme, cross-tab sync) and the `ThemeSettings` form. `theme-init.js` applies a stored theme before first paint. `ColorInput` takes `pickerLabel` to name its swatch in the app's language.

The docs get a theme generator page with a harmony picker, pinned seeds, previews, a contrast report and export, and a Custom palette in the Theme menu. `RADIUS_PRESET_VALUES` gives the rem radii of each `shape.radius` preset.
