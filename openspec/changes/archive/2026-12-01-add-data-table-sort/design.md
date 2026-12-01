## Context

`DataTable` renders `rows` with `columns`. Consumers that paginate on the server (Budget's transaction list) cannot hand the table all rows, so the table cannot own the order.

## Goals / Non-Goals

**Goals:** sortable headers that keyboard and screen reader users can operate, and `aria-sort` on the sorted column.

**Non-Goals:** sorting rows inside `DataTable`, multi-column sorting, built-in pagination, an "unsorted" third click state.

## Decisions

- **Controlled sort, caller orders rows.** `sort` and `onSortChange` follow the controlled pattern used by `Pagination`. Sorting inside the table would break with server-side pages and would need per-column comparators.
- **Header button.** The header content goes in a `<button type="button">` inside the `<th>`, as in the WAI-ARIA sortable table example. The button's name is the header text, so no extra label is needed. Headers only turn into buttons when `onSortChange` is set, so a column marked `sortable` in a read-only table stays plain.
- **`aria-sort` only on the sorted column.** The other headers have no `aria-sort`, following the APG guidance to set it on one header at a time.
- **Click order.** Clicking a column that is not sorted reports `ascending`; clicking the column sorted `ascending` reports `descending`, and `descending` goes back to `ascending`.
- **Icons.** The sorted column shows an up or down arrow; other sortable columns show a faded double arrow. Icons are `aria-hidden`.

## Risks / Trade-offs

- Callers must keep `rows` in the order `sort` describes. The docs example shows `toSorted`.
