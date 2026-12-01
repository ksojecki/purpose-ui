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

The entry loads daisyUI with its built-in themes off, the shared rules from `theme.css` (Karla font, motion utilities), one palette, and a Tailwind `@source` for the built components.

To compose the pieces yourself: `@plugin "daisyui" { themes: false; }`, then `@import '@ksojecki/purpose-ui/theme.css'`, then one `@ksojecki/purpose-ui/themes/<palette>.css`, and `@source '../node_modules/@ksojecki/purpose-ui/dist';`.

## Palettes and dark mode

- Palettes: `generic`, `budget`, `traffic`, `roadsign`. Each defines `<name>` (light) and `<name>-dark`.
- With no `data-theme` on `<html>`, the OS colour scheme decides. `data-theme="<name>"` or `"<name>-dark"` forces one.
- Check every UI change in light and dark.

## Tokens, not colours

- Use semantic daisyUI colours (`bg-base-100`, `text-base-content`, `text-error`) and the theme tokens: `--paper-border`, `--paper-shadow`, `--ink-muted`, `--surface-highlight`, `--control-border`, `--navbar-bg`, `--navbar-content`, `--elevation-1` to `--elevation-3`, `--overlay-scrim`, `--focus-ring-color`.
- Never use hex values, `rgb()` literals or Tailwind palette classes (`bg-red-500`).
- An app-local token that changes in dark mode needs an override under both `[data-theme='<palette>-dark']` and `:root:not([data-theme])` inside `@media (prefers-color-scheme: dark)`.
- Motion: `animate-fade-in`, `animate-slide-up`, `animate-scale-in`, and `--motion-fast`, `--motion-base`, `--motion-slow` with `--motion-ease`. They switch off under `prefers-reduced-motion`.

## Custom palette

Keep a `purpose-ui.theme.json` in the repository (schema: `@ksojecki/purpose-ui/theme-config.schema.json`) and generate the CSS:

```sh
npx purpose-ui-theme init                                  # starter config
npx purpose-ui-theme build purpose-ui.theme.json -o src/<name>.theme.css
npx purpose-ui-theme check purpose-ui.theme.json -o src/<name>.theme.css   # in CI
```

`build` fails when a required contrast pair fails (`--allow-contrast-failures` writes anyway); `check` fails when the CSS is stale. The [theme generator](https://sojecki.pl/ui/theme-generator/) previews a config. Import the generated file in place of `themes/<palette>.css`, using the composed setup above (not a `styles/*.css` entry).
