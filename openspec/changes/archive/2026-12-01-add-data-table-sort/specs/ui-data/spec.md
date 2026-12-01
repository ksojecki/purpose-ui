## ADDED Requirements

### Requirement: DataTable sorts by column header

When `onSortChange` is set, a column with `sortable` SHALL render its header content as a button. Activating the button SHALL call `onSortChange` with that column's id and `ascending`, or with `descending` when `sort` already has that column `ascending`. The header of the column named by `sort` SHALL have `aria-sort` set to the sort direction; other headers SHALL have no `aria-sort`. `DataTable` SHALL render `rows` in the given order.

#### Scenario: Sort a column

- **WHEN** the "Price" column is `sortable` and no column is sorted
- **AND** the user activates the "Price" header button
- **THEN** `onSortChange` receives `{ column: 'price', direction: 'ascending' }`

#### Scenario: Reverse the sorted column

- **WHEN** `sort` is `{ column: 'price', direction: 'ascending' }`
- **AND** the user activates the "Price" header button
- **THEN** `onSortChange` receives `{ column: 'price', direction: 'descending' }`

#### Scenario: Announce the sorted column

- **WHEN** `sort` is `{ column: 'price', direction: 'descending' }`
- **THEN** the "Price" column header has `aria-sort="descending"` and the other headers have no `aria-sort`

#### Scenario: Read-only table

- **WHEN** a column is `sortable` and `onSortChange` is not set
- **THEN** its header has no button
