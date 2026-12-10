## Context

`Navbar` and `PublicLayout` align page chrome to `PageContainer` (`standard`, `wide`, or `full`) with `px-4 md:px-6` horizontal padding. `Footer` previously used daisyUI `footer footer-center` with no width container, 16px `text-base-content` copy, primary underlined `<Link>` elements, and a `dismiss` `<Button>` for actions.

## Goals / Non-Goals

**Goals:**

- Align footer content with `Navbar` and `<main>` via `PageContainer` and an optional `width` prop.
- Keep footer copy, links, and actions quiet at `text-sm` in `--ink-muted`, brightening to `base-content` with an underline on hover.
- Keep `border-t border-(--hairline) bg-base-100` (unboxed, no `shadow-inner`, `data-print="hide"`).
- Support single-row simple footers and multi-column sectioned footers cleanly on desktop and 375px viewports.

**Non-Goals:**

- Changing the `FooterLink`, `FooterAction`, or `FooterSection` types.
- Adding background fills or card frames to the footer.

## Decisions

- **Alignment via `PageContainer`:** Wrap footer content in `PageContainer` using a new `width?: PageContainerWidth` prop (default `'standard'`, matching `Navbar` and `PublicLayout`). `PublicLayout` passes its `width` through; the docs `SiteLayout` passes `width="wide"`.
- **Quiet link and action styling:** Render links with `Link` overridden to `no-underline text-(--ink-muted) hover:text-base-content hover:underline underline-offset-4` and actions as native `<button type="button">` with matching quiet text styling and visible focus ring, so links and actions sit on the same baseline without primary colour noise.
- **Sectioned layout:** When `sections` is non-empty, render a responsive grid of left-aligned columns (`ul` with `role="list"` so Safari keeps list semantics) with `text-xs font-semibold tracking-wider uppercase text-(--ink-muted)` titles, followed by a hairline-separated bottom bar when `text` or `actions` are present.
