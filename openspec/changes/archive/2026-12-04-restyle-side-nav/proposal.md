# Proposal

## Why

The docs sidebar read as generated: small uppercase tinted section titles, a pink filled current link, and a separate rail per section that left gaps in the line. About 70 component links sat in nine flat groups, so long sections had no second level.

## What Changes

- Restyle `SideNav`: section titles use the heading colour in sentence case, the section rails are removed, and the current link shows a short gutter marker with primary text and no fill.
- Add `SideNavGroup`, a labelled nested list for sections that need a second level.
- Docs sidebar: rename "Get started" to "Guides", move "All components" and "Changelog" under "More", and split Forms into Text entry, Choice, Pickers and Structure through a `subgroup` frontmatter field.
- Release: **minor**. The visual change touches every consumer of `SideNav`, and `SideNavGroup` is new API.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-navigation`: `SideNav` sections can hold labelled groups, and the current link is marked without a fill.

## Impact

- `src/navigation/SideNav.tsx`, `src/internal/layoutInk.ts` (`NAV_TITLE_INK_TEXT` and `NAV_MARKER_BORDER` removed, `NAV_MARKER_BACKGROUND` added).
- `docs/src/app/layout/DocsNav.tsx`, `docs/src/app/content/groups.ts`, `manifest.ts` and the Forms component pages.
- `skills/purpose-ui/SKILL.md` and the SideNav docs page.
