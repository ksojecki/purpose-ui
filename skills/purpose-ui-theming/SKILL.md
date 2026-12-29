---
name: purpose-ui-theming
description: Set up @ksojecki/purpose-ui styles, pick a palette, handle dark mode and theme tokens, and build a custom palette with purpose-ui-theme. Use when editing stylesheets, colours or themes in a project that depends on @ksojecki/purpose-ui.
---

# purpose-ui theming

## Import contract

In the app's main stylesheet, import Tailwind and exactly one palette entry:

```css
@import 'tailwindcss';
@import '@ksojecki/purpose-ui/styles/generic.css';
```

The entry loads daisyUI with its built-in themes off, the shared rules from `theme.css` (Inter font, motion utilities), one palette, and a Tailwind `@source` for the built components.

To compose the pieces yourself: `@plugin "daisyui" { themes: false; }`, then `@import '@ksojecki/purpose-ui/theme.css'`, then one `@ksojecki/purpose-ui/themes/<palette>.css`, and `@source '../node_modules/@ksojecki/purpose-ui/dist';`.

## Palettes and dark mode

- Palettes: `generic`, `ocean`, `forest`, `ember` are examples; the library does not limit palettes to these four. Each defines `<name>` (light) and `<name>-dark`.
- With no `data-theme` on `<html>`, the OS colour scheme decides. `data-theme="<name>"` or `"<name>-dark"` forces one.
- To let visitors choose light, dark or system, pass `colorScheme={{ palette: '<name>', storageKey: '<key>' }}` to `PurposeUIProvider` and render `ColorSchemeOptions` or your own control with `useColorScheme`. Add `<script src="/theme-init.js" data-storage-key="<key>" data-palette="<name>"></script>` to `<head>` with the same values, or a stored dark choice flashes light on load.
- Check every UI change in light and dark.

## Tokens, not colours

- Use semantic daisyUI colours (`bg-base-100`, `text-base-content`, `text-error`) and the theme tokens: `--hairline` (separating edges), `--paper-border`, `--paper-shadow`, `--ink-muted`, `--surface-highlight`, `--control-border`, `--navbar-bg`, `--navbar-content` (a `plain` navbar, the default, uses the page colours), `--elevation-1` to `--elevation-3`, `--overlay-scrim`, `--focus-ring-color`.
- Focus rings extend 5px outside the control (`3px` width + `2px` offset). Scrolling containers need room around their children (`p-1.5 -m-1.5 scroll-p-1.5`) so outer rings are not clipped; full-bleed `overflow-hidden` widgets (maps, canvases, split panes) should draw an inset ring instead (`focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-(--focus-ring-color)`).
- Never use hex values, `rgb()` literals or Tailwind palette classes (`bg-red-500`).
- An app-local token that changes in dark mode needs an override under both `[data-theme='<palette>-dark']` and `:root:not([data-theme])` inside `@media (prefers-color-scheme: dark)`.
- Motion: `animate-fade-in`, `animate-slide-up`, `animate-scale-in`, `animate-pop-in`, `animate-toast-out`, and `--motion-fast`, `--motion-base`, `--motion-slow` with `--motion-ease` for entries and `--motion-ease-exit` for exits. They switch off under `prefers-reduced-motion`. Components already animate their own entries and exits; add these only to your own elements.

## Custom palette

Keep a `purpose-ui.theme.json` in the repository (schema: `@ksojecki/purpose-ui/theme-config.schema.json`) and generate the CSS:

```sh
npx purpose-ui-theme init                                  # starter config
npx purpose-ui-theme build purpose-ui.theme.json -o src/<name>.theme.css
npx purpose-ui-theme check purpose-ui.theme.json -o src/<name>.theme.css   # in CI
```

`build` fails when a required contrast pair fails (`--allow-contrast-failures` writes anyway); `check` fails when the CSS is stale. The [theme generator](https://sojecki.pl/ui/theme-generator/) previews a config. Import the generated file in place of `themes/<palette>.css`, using the composed setup above (not a `styles/*.css` entry).

A config can name one colour and a harmony instead of every seed: `"harmony": { "base": "#2f6b7a", "scheme": "triadic" }` (monochromatic, analogous, complementary, split-complementary, triadic, tetradic). Seeds set in `colors` stay as written. Needs `>=0.5.0`.

Set `"style": "tactile"` to use raised actions, recessed fields and stronger panel shadows in both schemes. Omitted style selects Default. Each style accepts the same per-scheme overrides, including the action, panel and navbar shadow tokens. `range-knob` (`1` in Tactile) picks the knob-on-a-groove Range; override it with `0` to keep the Default slider. `choice-cap` (`1` in Tactile) makes the Switch and Range knobs light caps and fills the Switch track; `0` keeps the Default colours.

## Themes users pick

For a per-user theme in app settings, use `@ksojecki/purpose-ui/theming` instead of a build step:

- `useStoredTheme({ storageKey })` returns the stored `config` and `scheme`, applies the CSS and sets `data-theme`. `config` is `null` until the first save, so render `ThemeSettings` with `value={theme.config ?? starter}` (a starter such as `{ version: 1, name: 'app', harmony: { base, scheme } }`), `onChange={theme.setConfig}` and every label from `labels` in the app's language.
- Add `<script src="/theme-init.js" data-storage-key="<key>" data-apply-theme></script>` (copy of `@ksojecki/purpose-ui/theme-init.js`) to `<head>` to apply the stored theme before first paint; it needs no `'unsafe-inline'`. Still mount the hook so CSS from an older package version is regenerated.
- Leave `colorScheme` off `PurposeUIProvider` when you use `useStoredTheme`; both set `data-theme`.
- Built-in palette names (`generic`, `ocean`, `forest`, `ember`) are refused as theme names.
