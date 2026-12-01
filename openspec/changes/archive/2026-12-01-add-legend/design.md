## Context

Chart and map colours come from data, such as a category colour picked by the user, so they are not theme tokens. The legend has to accept any CSS colour and apply it with an inline style. Consumer apps cannot do that, because `check:ui` rejects inline colours there.

## Decisions

- **`color` is a CSS colour string.** Callers can pass theme variables (`var(--color-primary)`) or data colours. Without `color` the dot uses `bg-base-content/40`.
- **`swatch` replaces the dot.** Transport draws line and stop markers. A node covers them without the library knowing about route types.
- **The share bar is decorative.** The percentage is in the row as text, so the bar is `aria-hidden` and adds nothing for screen readers.
- **`share` is clamped to 0–100 for the bar width.** The text shows the formatted value as given.
- **A list, not a table.** Rows are a label with one or two figures. `<ul>` reads in order and wraps on narrow screens, and `DataTable` stays the choice for more columns.

## Non-Goals

- Computing shares from values. Callers already have totals and round as they like.
- Interactive legends that toggle chart series.
