# Design

## Context

- A palette is a `themes/<name>.css` file with two `@plugin "daisyui/theme"` blocks: `<name>` and `<name>-dark`. Each block has 20 daisyUI colour tokens, 8 shape tokens and 12 shared tokens that `theme.css` and components read: `--paper-dark`, `--paper-border`, `--ink-muted`, `--navbar-bg`, `--navbar-content`, `--control-border`, `--soft-ink-share`, `--paper-shadow`, `--elevation-1` to `-3` and `--surface-highlight`. Dark blocks also set `--overlay-scrim`. `styles/<name>.css` is the one-line entry for each palette.
- Values are hex. `theme.css` derives `--focus-ring-color` (70% primary) and `--overlay-backdrop` from these tokens with `color-mix`.
- The package builds with Vite library mode, one entry per export group, all browser ESM. There is no Node entry or `bin` yet. Runtime dependencies are `cally` and `react-icons`.
- The docs site (`docs/`, Astro with React islands) imports the library from source through aliases for its export groups, and switches the site theme with `data-theme` on `<html>`. sojecki.pl publishes `docs/dist` from `main` at `/ui/`.

## Goals / Non-Goals

**Goals:**

- One generator implementation shared by the docs page and the CLI, so the CSS a reader downloads equals what `build` writes.
- The config is small enough to edit by hand and review in a diff: seeds rather than 40 tokens.

**Non-Goals:**

- Moving the built-in palettes to JSON (the owner chose to keep them hand-written).
- More than one light and one dark theme per config, and high-contrast themes (`prefers-contrast`).
- Changing `theme.css`, or the tokens components read.
- Typography or spacing in the config.
- A hosted API. The generator runs entirely on the reader's machine.

## Decisions

### Config format

```json
{
  "$schema": "https://sojecki.pl/ui/theme-config.schema.json",
  "version": 1,
  "name": "acme",
  "colors": {
    "primary": "#2f6b7a",
    "secondary": "#5a5f9a",
    "accent": "#a65f33",
    "neutral": "#2f3742",
    "warning": "#9c6a12"
  },
  "contrast": "AA",
  "shape": { "radius": "soft", "border": 1 },
  "overrides": { "light": { "navbar-bg": "#1e3a45" }, "dark": {} }
}
```

- `colors` hold seeds, not final values. The generator moves their lightness and chroma, so a brand colour can be entered as is.
- `colors.neutral` sets the hue and tint of the base and surface ramp, and of `neutral`.
- Missing status colours default to the `generic` palette's hues (info 250°, success 150°, warning 75°, error 25°), held at the seeds' average chroma.
- `shape.radius` is `sharp`, `soft` (default, the current `generic` values) or `round`, or an object with explicit `selector`, `field` and `box` rem values. `shape.border` is `1` or `2` px.
- `overrides` is the escape hatch for exact brand values. It is applied after derivation and is never adjusted (see specs/ui-themes).
- `version` lets the format change later; the generator refuses versions it does not know.

Alternative: the config lists every token, and the tool only edits and checks it. Rejected: it is as verbose as the CSS, and a seed change would not propagate. Alternative: YAML or TOML. Rejected: JSON needs no parser and editors validate it with `$schema`.

### Derivation in OKLCH

The generator works in OKLCH, with `culori` (4.0.2, pinned) for conversion, CSS Color 4 gamut mapping to sRGB, and WCAG contrast. Output is hex, matching the built-in palettes.

- **Role fills** (primary, secondary, accent, neutral and the status roles) keep the seed's hue.
  - Light: start at the seed's lightness and chroma, capped at L 0.62.
  - Dark: L 0.78, with chroma scaled to 0.8 of the seed's.
  - Content colour: a near-white (L 0.99) or near-black (L 0.18) tint of the same hue, whichever gives more contrast. It must meet the target.
  - If the pair fails, lightness moves away from the content colour in 0.005 steps until it passes. The binary search ends at the lightness bounds 0.1 and 0.95, and any pair that still fails is reported.
- **Base ramp** comes from the neutral hue, with chroma capped at 0.012. For readability, the lightness values are:

  | Token          | Light L | Dark L |
  | -------------- | ------- | ------ |
  | `base-100`     | 0.99    | 0.24   |
  | `base-200`     | 0.955   | 0.205  |
  | `base-300`     | 0.89    | 0.31   |
  | `base-content` | 0.24    | 0.93   |

  These are close to the `generic` palette, so a config with `generic`'s seeds looks like `generic`.

- **Shared tokens:**
  - `--ink-muted`: the tint closest to the base colours that passes on both `base-100` and `base-200`. It is solved against whichever of the two gives less contrast: `base-200` in light, `base-100` in dark, where `base-100` is the lighter one.
  - `--control-border`: 3:1 on `base-100`.
  - `--paper-border`, `--paper-dark`: neutral steps between `base-200` and `base-300`.
  - `--navbar-bg`, `--navbar-content`: primary hue at L 0.3 (light) or 0.17 (dark), with content at L 0.97 or 0.93.
  - Shadows, `--surface-highlight` and `--overlay-scrim`: copied from `generic`, with shadow colour tinted by the neutral hue.
  - `--soft-ink-share`: `85%` light, `100%` dark, as in every built-in palette.
- **Focus ring:** primary is solved as one search over its lightness, with two constraints:
  - The primary and content pair meets the text target.
  - 70% primary over `base-100` reaches 3:1.

  The content colour is re-chosen at every step, so moving primary for the ring cannot leave its text pair failing. Primary is adjusted rather than the ring, because `theme.css` owns the ring formula. If no lightness satisfies both, the generator reports the failing pair.

Alternative: HSL. Rejected: equal HSL lightness steps are not equal perceived steps, and holding HSL hue across lightness shifts perceived hue. Alternative: hand-written colour maths instead of `culori`. Rejected: gamut mapping and conversion are easy to get subtly wrong. `culori` is a mature, dependency-free, tree-shakeable package, and only the theme-generator entry imports it.

### Package layout and entries

- `src/theme-generator/index.ts` is the public entry `@ksojecki/purpose-ui/theme-generator`. It exports:
  - `parseThemeConfig(input: unknown): ThemeConfig`, which throws `ThemeConfigError` with `issues: { path, message }[]`.
  - `generateTheme(config): { light: ThemeTokens; dark: ThemeTokens; report: ContrastPair[] }`.
  - `themeCss(result, meta): string`.
  - `defaultThemeConfig`.
  - The types.
- The implementation goes in `src/internal/theme-generator/` (`config.ts`, `derive.ts`, `contrast.ts`, `css.ts`), following AGENTS.md. The entry only re-exports from there, and no folders are named `utils`.
- `src/theme-generator/cli.ts` uses `node:fs`, `node:path` and `node:util` `parseArgs`, so it needs no CLI dependency. Vite builds it as entry `theme-generator/cli` with `node:*` external, and `package.json` gets `"bin": { "purpose-ui-theme": "./dist/theme-generator/cli.js" }` (with a shebang banner).
- `theme-config.schema.json` (draft 2020-12) is hand-written at the root, exported as `./theme-config.schema.json` and added to `files`. A test checks that the schema and `parseThemeConfig` agree on a table of valid and invalid fixtures. Parsing does not use the schema at runtime, which avoids a validator dependency.
- The CSS writer emits the token order and comment style of `themes/*.css`. The header says `Generated by purpose-ui-theme <version> from <name> config; edit the config and run build, not this file.` It contains no timestamp, which keeps output deterministic.

### CLI output and exit codes

- `build` validates, generates and prints a compact report (failures first). It writes to a temporary file and renames it over the target only on success.
- Exit codes:

  | Code | Meaning                       |
  | ---- | ----------------------------- |
  | 0    | Success                       |
  | 1    | Contrast failure              |
  | 2    | Invalid config or usage error |
  | 3    | `check` found stale output    |

- `check` runs the same pipeline and compares the result with the file on disk.

### Docs page

- The route is `docs/src/pages/theme-generator.astro`. It uses `DocsLayout`, with one React island `ThemeGenerator.tsx` (`client:only="react"`, since it reads URL and storage). `nav.ts` gets a "Tools" section after "Get started".
- Layout follows the unboxed rule:
  - On wide screens, controls sit in a narrow column on the left and the previews on the right; on narrow screens, controls sit above the preview.
  - The previews are framed, because each one is a sample of a different theme that must stand apart from the site.
  - The contrast report and Export section come below, as plain sections with dividers.
- Controls come from the library:
  - `FormField` with `ColorInput` for each seed, plus an "Add" toggle per optional status colour.
  - `SegmentedControl` for contrast target and radius.
  - `Input` for the name.
  - `Disclosure` for overrides. Each override is a token `Select` plus an editor that fits the token: `ColorInput` for opaque colour tokens (`color-*`, `paper-dark`, `paper-border`, `ink-muted`, `navbar-*`, `control-border`), `Input` for alpha colours, shadows, sizes and percentages such as `radius-box` or `paper-shadow`. A loaded config with any valid override therefore stays editable.
- Preview scoping: each preview wrapper gets the generated tokens as inline custom properties, and `color-scheme` light or dark. daisyUI component classes read `var(--color-*)`, so the preview renders in the generated theme while `<html data-theme>` keeps the site theme. Custom properties defined on `:root` from other tokens are computed there and inherit the site's values, so the wrapper also redeclares the derived ones with the same formulas as `theme.css`: `--focus-ring-color` and `--overlay-backdrop`. It also always sets `--overlay-scrim`, to the generated dark value or, in light, to the `theme.css` fallback (`base-content` at 25%), so a dark site scrim cannot leak into a light preview. This avoids injecting global `@plugin` CSS at runtime, which Tailwind cannot compile in the browser.
- Persistence:
  - Share links use `#config=<base64url(JSON)>`; a typical config is about 300 characters.
  - Browser storage uses key `ui-docs-theme-generator`.
  - Restore order: hash, then storage, then `defaultThemeConfig`.
  - The hash is not rewritten on every edit, only by "Copy share link", so the browser history stays clean.
- Downloads are Blob URLs. Load file uses a `FileInput`, passes the content through `parseThemeConfig` and shows issues in an `Alert`.
- `docs/public/theme-config.schema.json` is copied from the root by a small prebuild step in `docs/package.json`. A test checks the two files are equal.
- The theming guide gets a "Your own palette" section: the config, CLI, imports and a link to the page.

### ColorInput

`ColorInput` is a controlled component (`value`, `onChange(hex)`) built from a native `<input type="color">` swatch and the library's `Input` styling for the hex text. It takes the `Field` context for id and label, like `Input`. It lives in `forms` because the generator's override editor and apps (such as category colours in budget) can both use it. It gets a docs page and examples, as `tests/docs-coverage.spec.ts` requires.

## Risks / Trade-offs

- [Derived colours drift from a brand colour] → Seeds keep their hue, and `overrides` pins exact values. The report shows when a pinned value fails.
- [Algorithm tweaks change every app's CSS on upgrade] → Output changes only in minor releases, with a changeset that says so. `check` in CI catches the drift, and `build` regenerates.
- [Inline custom properties in the preview miss rules keyed on `[data-theme]`] → `theme.css` and components read tokens through `var()`, which inherit. Derived `:root` tokens are redeclared on the wrapper. A docs test renders the preview and checks the computed `background-color` of a primary `Button` and the computed `outline-color` of a focused control against the generated primary.
- [`culori` grows the package] → It is imported only by `theme-generator`. Component entries do not change, and `pnpm pack` is checked to keep it out of the component chunks.
- [Long share links in some chat tools] → The page also offers the JSON download, and the link stays well under 2 KB.

## Migration Plan

Additive. It ships in `0.4.0` through the normal `next` → `main` train. Rollback is a patch release removing the exports; no existing consumer depends on them.
