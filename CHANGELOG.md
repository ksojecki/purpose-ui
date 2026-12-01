# @ksojecki/purpose-ui

## 0.4.0

### Minor Changes

- c7893ef: Redesign `FileInput` as a drop zone: drag files onto it or click it to open the picker, see the selected files with their sizes, and clear them with a remove button. Dropped files are checked against `accept`. New optional props `dropText`, `browseText`, `removeLabel`, `rejectText` and `onReject`. It is still a native file input with the same props and `onChange` event; `xs` and `sm` render a compact one-row zone.
- c7893ef: Add `PublicLayout`, `Navbar` and `Footer` to `@ksojecki/purpose-ui/layout`: the public application shell (navbar, routed content and footer) that web-platform's `PublicLayout` provided, now usable without i18n setup.
- c7893ef: Add the theme generator: a JSON theme config (`purpose-ui.theme.json`, schema at `@ksojecki/purpose-ui/theme-config.schema.json`), `@ksojecki/purpose-ui/theme-generator` (`parseThemeConfig`, `generateTheme`, `themeCss`) that derives light and dark daisyUI themes with WCAG contrast checks, the `purpose-ui-theme` CLI (`init`, `build`, `check`) and a `ColorInput` form control.

### Patch Changes

- c7893ef: The contrast check fails a `var()` alias whose fallback contains square brackets or an uppercase `VAR()`, instead of measuring the token.
- c7893ef: `FileInput` with `fullWidth={false}` sizes to its content without setting a width, so a width class passed in `className` always applies.
- c7893ef: `purpose-ui-theme build` refuses an output path that resolves to the config through a symlink, and the contrast check follows `var(--token, fallback)` aliases to the token when the theme defines it.

## 0.3.2

### Patch Changes

- b935643: Document prop defaults with `@default` JSDoc tags, so editors and generated docs show them from the published type declarations.

## 0.3.1

### Patch Changes

- 4bcd116: Add `homepage`, `bugs` and `keywords` to the package metadata, so the npm page links to the documentation and issue tracker.

## 0.3.0

### Minor Changes

- 5c1ce9c: Add Avatar to @ksojecki/purpose-ui/data with image, initials, and person-icon fallbacks.

## 0.2.1

### Patch Changes

- 355ad82: Keep the package README to installation, usage and documentation links; development builds and the release process move to CONTRIBUTING.md.

## 0.2.0

### Minor Changes

- 7fc22d1: Rename the package from `@ksojecki/ui` to `@ksojecki/purpose-ui` and publish stable releases to npmjs. Update imports (`@ksojecki/ui/forms` → `@ksojecki/purpose-ui/forms`); exports, components and props are unchanged.
