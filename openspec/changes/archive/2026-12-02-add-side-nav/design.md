## Context

`Menu` and `MenuNavLink` wrap daisyUI `menu`, which is built for compact boxed menus. daisyUI 5 has `modal modal-start` for a drawer from the start edge, and `NativeDialog` already uses `<dialog>` with `showModal`.

## Goals / Non-Goals

**Goals:** one component for sidebar section navigation that works on desktop and phones, theme-token styling, and the modal dialog behaviour (focus moved in and returned, inert page, Escape) from the platform.

**Non-Goals:** collapsible sections, nested levels, a configurable breakpoint, an uncontrolled `href` link variant, persistent off-canvas sidebars.

## Decisions

- **Composition.** `SideNav` > `SideNavSection` > `SideNavLink`, like `Menu` > `MenuNavLink`, so the docs can map groups to sections.
- **Rail and marker.** Each section list has a 1px `border-base-300` rail; the active link has a 2px `border-primary` marker and `font-semibold text-base-content`. Text keeps body contrast in every palette instead of relying on `text-primary` over a tint. Idle links use `text-base-content/75`; titles are `text-xs` uppercase `text-base-content/70`, aligned with the link text.
- **Drawer.** Below `lg` the sections render in a `<dialog class="modal modal-start">` opened with `showModal()`. The toggle has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. The close button submits a `method="dialog"` form; the backdrop form is `aria-hidden` because Escape and the close button cover keyboard and screen reader users. Opening scrolls the current link into view.
- **Closing on navigation.** The drawer closes when the router location key changes, so it also closes after keyboard activation and when the same page is followed again.
- **Rendered twice.** The children render once in the drawer and once in an `lg:block` container. Only one is displayed at any width, so screen readers see one list. This keeps SSR output complete for the desktop sidebar without JavaScript.

## Risks / Trade-offs

- The links are in the HTML twice; about 90 extra anchors for the docs, which is small.
- The breakpoint is fixed at `lg`; a consumer with a different layout breakpoint would need a prop later.
