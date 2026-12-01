## Context

daisyUI's `breadcrumbs` class styles a `ul` of `li` items and draws the separators with CSS, so they are not read out. `Link`, `NavMenu` and `Menu` already need a router.

## Goals / Non-Goals

**Goals:**

- A breadcrumb trail for `PageFrame`'s slot with the WAI-ARIA breadcrumb pattern: a named `nav` and `aria-current="page"` on the last item.

**Non-Goals:**

- Collapsing long trails into a menu. daisyUI scrolls the trail sideways when it does not fit.

## Decisions

- **Data `items` prop over child components.** A trail is a flat list; `items={[{ label, to }]}` keeps call sites short and lets the component own the `ul`/`li` markup.
- **The last item is always the current page.** It renders as text even when it has `to`, since a link to the current page does nothing.
- **Router links.** Items use `react-router`'s `Link` without the `link` class, so daisyUI's breadcrumb styling (underline on hover) applies.
