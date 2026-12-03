# Design

## Context

`Input`, `FormField`, `Pagination`, `Link`, `PageHeader` (with an `actions` slot), `Dropdown` and `PublicLayout` exist. `add-intent-actions` adds `ToggleButton` and `PrintButton`. `theme.css` holds base rules for every palette.

## Goals / Non-Goals

**Goals:**

- Cover the input and page patterns web-projects rebuilds today.
- Print without app-specific CSS.

**Non-Goals:**

- Date logic in `PeriodNavigator`. The app computes the label and the next period; the component is presentation and announcements.
- Printing one region (see `add-intent-actions` design).

## Decisions

- **`SearchInput` debounces inside** with a timer cleared on unmount; `debounceMs={0}` turns it off. A separate hook was considered; one prop is simpler for agents.
- **`PasswordInput` keeps caret** by storing `selectionStart`/`selectionEnd` before the type switch and restoring them in a layout effect.
- **`PageActions` overflow** uses a `ResizeObserver` on the row and measures child widths once; children carry a `data-primary` marker set by a `primary` prop on `PageActions.Item`. Measuring each render was considered and rejected for cost. The More menu reuses `Dropdown`.
- **The double-primary warning** reads the resolved style through `resolveButtonStyle` on child props, not the DOM, and runs only when `process.env.NODE_ENV !== 'production'`.
- **Print rules** live in an `@media print` block in `theme.css` keyed on `data-print` attributes that the components render (`data-print="hide"` on chrome, `data-print="only"` on `PrintOnly`). Apps can add `data-print="hide"` to their own elements. Colours force `--color-base-100: white` and `--color-base-content: black` inside the block, so any palette, light or dark, prints the same.
- **`SkipLink` in `PublicLayout`** targets the existing `<main>`; `PublicLayout` gives it `id="main"` when it has none.

## Risks / Trade-offs

- [Overflow measuring flickers on first paint] → Render all actions hidden-measured in the first layout effect before paint.
- [Forcing black on white loses brand colour in print] → Intentional; printers and toner. Apps can override inside their own `@media print`.
