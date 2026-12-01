## Why

The docs sidebar is a daisyUI `menu` with `MenuTitle` rows. On desktop the section titles and links do not line up, the links are small and the current page is a heavy filled pill. Below `lg` the whole list (about 90 links) is repeated after the page content, so a phone reader has to scroll past the page to reach it. Consumer apps with settings or docs pages would hit the same problem, and the library has no component for section navigation in a sidebar.

## What Changes

- Add `SideNav`, `SideNavSection` and `SideNavLink` to the `navigation` export group (`@ksojecki/purpose-ui/navigation`).
- From `lg` up, `SideNav` renders its sections inline for a sidebar. Below `lg` it renders a button that opens the sections in a modal drawer from the start edge, which closes on Escape, the backdrop, the close button or a route change.
- `SideNavSection` names its list by its title; `SideNavLink` is a router link with `aria-current="page"` and a primary marker on the section rail when active.
- The docs sidebar uses `SideNav`; on narrow screens a Browse docs button above the page replaces the list after the content.
- Add a docs page with an example.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ui-navigation`: adds the side navigation requirements.
- `ui-docs`: adds the docs sidebar requirement.

## Impact

- `src/navigation/SideNav.tsx`, `src/navigation/SideNav.spec.tsx`, `src/navigation/index.ts`.
- `docs/src/app/layout/DocsNav.tsx`, `docs/src/app/layout/DocsShell.tsx`, `docs/src/content/components/side-nav.mdx`, `docs/src/examples/side-nav/basic.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
