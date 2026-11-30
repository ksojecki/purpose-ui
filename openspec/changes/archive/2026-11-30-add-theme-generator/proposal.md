## Why

The four palettes in `themes/*.css` are 103 hand-written lines each, and making a new one means copying a file and tuning about 40 hex values for light and dark by eye, with no contrast check. Apps that want their own colours have no supported way to make a palette. The owner wants a colour scheme generator on sojecki.pl/ui whose setup is kept as a JSON file, so an app can keep that file in its repository and rebuild the CSS from it.

## What Changes

- Add a theme config format: one JSON file (`purpose-ui.theme.json`) holding the theme name, seed colours (`primary`, `secondary`, `accent`, `neutral`, plus optional `info`, `success`, `warning`, `error`), a contrast target (`AA` or `AAA`), shape (corner radius and border width) and optional per-scheme token overrides. The package ships a JSON Schema for it, which is also served at `https://sojecki.pl/ui/theme-config.schema.json`.
- Add a generator, exported at `@ksojecki/purpose-ui/theme-generator`. It turns a config into the full token set for a light theme `<name>` and a dark theme `<name>-dark`, the same tokens `themes/*.css` defines. It checks WCAG contrast for every text and boundary pair and outputs a daisyUI theme CSS file plus a contrast report. It is plain TypeScript with no DOM or React, so it runs in the browser and in Node.
- Add a CLI, `purpose-ui-theme` (package `bin`):
  - `init` writes a starter config.
  - `build <config> -o <file.css>` writes the CSS.
  - `check <config> -o <file.css>` fails when the CSS is out of date or a required contrast pair fails, for use in CI.
- Add a `ColorInput` form control to `@ksojecki/purpose-ui/forms`: a colour swatch picker paired with a hex text field.
- Add a "Theme generator" page to the docs at `/ui/theme-generator/`:
  - Controls for every config field.
  - A live preview of real components in light and dark.
  - The contrast report.
  - Ways to keep the setup: download or upload the JSON, a share link (the config in the URL), the last setup saved in the browser, download CSS, and the CLI command.
- Built-in palettes stay hand-written in `themes/*.css`; this change does not move them to JSON.
- Semver: new exports, a new `bin` and a new component, with no changes to existing APIs. That is a minor bump (`0.4.0`).

## Capabilities

### New Capabilities

- `ui-themes`: the theme config format, how a config becomes light and dark daisyUI themes, the contrast guarantees, and the `purpose-ui-theme` CLI.
- `ui-forms`: form controls in `@ksojecki/purpose-ui/forms`; this change adds only the `ColorInput` requirements.
- `ui-docs`: pages of the published docs site; this change adds only the theme generator page.

### Modified Capabilities

None.

## Impact

- `ksojecki/purpose-ui`:
  - New `src/theme-generator/` (config parsing, colour maths, token derivation, CSS output, contrast report) and `src/theme-generator/cli.ts`.
  - New `src/forms/ColorInput.tsx`.
  - `theme-config.schema.json` at the package root.
  - `package.json`: `exports` gets `./theme-generator` and `./theme-config.schema.json`, plus `bin`, `files` and the new dependency.
  - `vite.config.mts`: two entries; `node:*` is kept external.
  - `docs/`: page, React island, `public/theme-config.schema.json` copy, `ColorInput` component page, theming guide section and nav entry.
  - `README.md` (one usage line) and a changeset.
- New runtime dependency: `culori` (OKLCH conversion, CSS Color 4 gamut mapping, WCAG contrast). It is used only by the theme-generator entry; component entries do not import it.
- sojecki.pl: no code change. `/ui/theme-generator/` and the schema URL go live when the change reaches `main`, because `build-ui.sh` builds the docs from `main`.
- web-projects: none required. Apps can adopt the CLI later.
