# Proposal

## Why

`Navbar` pushes its links to the right edge, so they crowd the end controls and leave the middle of the bar empty. Every link is drawn at full strength and the current one is a filled, bordered pill, so in dark palettes the bar reads as a row of buttons and the current page is hard to spot.

## What Changes

- Links follow the brand with a 32px gap; `end` stays at the right edge. This changes the layout of every app that uses `Navbar`.
- Links that are not current use muted navbar text. The current link uses full navbar text on a light tint of it, without a border.
- The brand link is weight 500.
- The mobile menu icon is 20px, the size of the usual end controls.
- The PublicLayout docs example uses distinct paths, so one link shows as current instead of both.

The public API does not change: no prop is added, removed or renamed. The layout and look change, so the release is a minor bump while the package is below 1.0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-layout`: adds a requirement for how `Navbar` places and marks its links.

## Impact

- `src/layout/Navbar.tsx`, `src/layout/Navbar.spec.tsx`
- `theme.css` (`.paper-navbar` menu rules, Default and Tactile)
- `docs/src/examples/public-layout/navbar.tsx`, `docs/src/content/components/public-layout.mdx`
- Apps with links in `Navbar`, including the docs header: links move left, next to the brand.
