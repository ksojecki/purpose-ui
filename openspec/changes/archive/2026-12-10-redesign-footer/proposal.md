## Why

`Footer` currently centres stacked lines across the full viewport with 16px body-contrast text and primary underlined links. That makes the footer taller and louder than it should be, leaves it unaligned with `Navbar` and `PageContainer`, and mixes heavy button styling next to text links.

## What Changes

- Redesign `Footer` as a quiet, `PageContainer`-aligned bar separated from page content by a hairline top border.
- Add an optional `width` prop (`PageContainerWidth`, default `'standard'`) to `Footer`, forwarded from `PublicLayout` and set to `'wide'` in the docs `SiteLayout`.
- Render simple footers (`text`, `links`, `actions` without `sections`) as a single horizontal row on `sm` and wider screens (`text` on the left, `links` and `actions` on the right), stacking left-aligned on narrow screens.
- Style footer text, links, and actions at `text-sm` in muted ink (`--ink-muted`) with `text-base-content` and underline on hover, keeping keyboard focus visible.
- Render `sections` as left-aligned link columns (`role="list"`) with muted uppercase headings above a hairline bottom row for `text` and `actions`.

## Capabilities

### Modified Capabilities

- `ui-layout`: Define `Footer` width alignment, quiet link and action styling, responsive bar layout, and left-aligned section columns.

## Impact

- `src/layout/Footer.tsx`, `src/layout/Footer.spec.tsx`
- `src/layout/PublicLayout.tsx`, `src/layout/PublicLayout.spec.tsx`
- `docs/src/app/layout/SiteLayout.tsx`, `docs/src/content/components/public-layout.mdx`, `docs/src/examples/public-layout/footer.tsx`
