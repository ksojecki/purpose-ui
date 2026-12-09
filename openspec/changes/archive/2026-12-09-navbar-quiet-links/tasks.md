# Tasks

## 1. Navbar

- [x] 1.1 Move inline and grouped links next to the brand with a 32px gap, keep `end` at the right (`src/layout/Navbar.tsx`)
- [x] 1.2 Brand link weight 500, mobile menu icon 20px
- [x] 1.3 Update `src/layout/Navbar.spec.tsx` for the new classes and keyboard order

## 2. Theme

- [x] 2.1 Mock the `theme.css` change with `compare.mjs --inject` in Default and Tactile, light and dark, and show the user
- [x] 2.2 Muted link color, current link at an 8% tint with no border, in `.paper-navbar` rules
- [x] 2.3 Run `theme-palette-review` for muted links on plain, light and strong navbars; raise the mix if a pair fails

## 3. Docs

- [x] 3.1 Give the PublicLayout navbar example distinct paths so one link is current
- [x] 3.2 Note the new alignment on the PublicLayout page

## 4. Release

- [x] 4.1 Add a minor changeset describing the layout shift
- [x] 4.2 Run lint, format:check, typecheck, test, build, pack, test:bins, docs build, docs:test and `test:geometry`
- [x] 4.3 Add before and after screenshots to the PR under `docs/screenshots/navbar-quiet-links/`
