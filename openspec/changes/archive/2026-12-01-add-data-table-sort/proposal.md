## Why

`DataTable` has no way to sort by a column. Budget's transaction list and the other tables in web-projects build their own headers when they need ordering, and nothing sets `aria-sort`, so screen reader users cannot tell which column a table is sorted by.

## What Changes

- Add `sortable` to `DataTableColumn`.
- Add a controlled `sort` (`{ column, direction }`) and `onSortChange` to `DataTable`. A sortable column's header becomes a button; the sorted column's header gets `aria-sort`.
- `DataTable` does not reorder `rows`. The caller sorts them, in memory or on the server, so sorting works with server-side pagination.
- Pagination stays a separate component: put `Pagination` under the table. The docs page shows the pairing.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ui-data`: `DataTable` gains sortable column headers.

## Impact

- `src/data/DataTable.tsx`, its tests, the DataTable docs page and examples, `skills/purpose-ui/SKILL.md`.
- Minor release of `@ksojecki/purpose-ui`; the change is additive.
