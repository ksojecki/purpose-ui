## Context

daisyUI 5 styles `tabs` with `tab` and `tab-active` classes but leaves roles and keyboard handling to the markup. `SegmentedControl` and `Pagination` are controlled components.

## Goals / Non-Goals

**Goals:** the APG tabs pattern with automatic activation, theme-token styling through daisyUI `tabs-border`, and panels that keep their state.

**Non-Goals:** uncontrolled mode, manual activation, vertical tabs, tabs that are links to routes (use `NavMenu` or `Menu` for page navigation), closable or reorderable tabs.

## Decisions

- **Controlled.** `value` and `onValueChange` match `SegmentedControl` and `Pagination`.
- **Automatic activation.** Arrow keys move focus and select the tab in one step, the APG default when panels render without delay. ArrowLeft/ArrowRight wrap and skip disabled tabs; Home and End go to the first and last enabled tab.
- **Roving tabindex.** The selected tab has `tabIndex=0` and the others `-1`, so Tab goes from the selected tab straight into its panel.
- **Panels.** Every panel renders with `role="tabpanel"`, `aria-labelledby` its tab and `tabIndex=0`; inactive panels get `hidden`. Keeping them mounted keeps inputs and scroll position.
- **Ids.** Tab and panel ids come from `useId` plus the item `id`, so two `Tabs` on a page do not collide.

## Risks / Trade-offs

- Mounted hidden panels cost render time when panels are heavy. Callers can render `content` lazily from `value` if needed.
- Arrow keys follow visual left and right in LTR only; RTL layouts swap the visual order without swapping the keys. No consumer uses RTL today.
