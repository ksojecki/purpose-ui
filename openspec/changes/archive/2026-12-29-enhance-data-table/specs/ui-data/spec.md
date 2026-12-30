# Spec Delta

## MODIFIED Requirements

### Requirement: DataTable sorts by column header

When `onSortChange` is set, a `sortable` column SHALL render a header button named by `labels.sortBy` (default `"Sort by {column}"`) that calls `onSortChange` with the column id and next direction while keeping `rows` in the caller's order. Without `onSortChange`, `sortMode="client"` or `defaultSort` SHALL enable client-side sorting using `compare`, `sortValue`, or locale-aware comparison with empty values last. The sorted header SHALL set `aria-sort`; others SHALL omit it.

#### Scenario: Sort a column

- **WHEN** the "Price" column is `sortable` and `onSortChange` is set with no active sort
- **AND** the user activates the "Sort by Price" header button
- **THEN** `onSortChange` receives `{ column: 'price', direction: 'ascending' }`

#### Scenario: Reverse the sorted column

- **WHEN** `sort` is `{ column: 'price', direction: 'ascending' }` and `onSortChange` is set
- **AND** the user activates the "Sort by Price" header button
- **THEN** `onSortChange` receives `{ column: 'price', direction: 'descending' }`

#### Scenario: Announce the sorted column

- **WHEN** `sort` is `{ column: 'price', direction: 'descending' }`
- **THEN** the "Price" column header has `aria-sort="descending"` and the other headers have no `aria-sort`

#### Scenario: Read-only table

- **WHEN** a column is `sortable` and `onSortChange`, `defaultSort`, and `sortMode="client"` are all omitted
- **THEN** its header has no sort button

#### Scenario: Uncontrolled client-side sorting

- **WHEN** `sortMode="client"` is set on a table with `sortable` numeric and text columns and no `onSortChange`
- **AND** the user activates the "Sort by Price" button once and then a second time
- **THEN** rows render in ascending numeric order on the first activation, descending numeric order on the second, empty values stay last in both directions, and `aria-sort` updates on the Price header

#### Scenario: Initial uncontrolled sort with defaultSort

- **WHEN** `defaultSort={{ column: 'name', direction: 'ascending' }}` is set without `onSortChange`
- **THEN** rows render initially sorted by `name` ascending using locale collation and the Name header has `aria-sort="ascending"`

## ADDED Requirements

### Requirement: DataTable infers columns across all rows

When `columns` is omitted, `DataTable` SHALL collect keys across all rows in first-seen order, skip keys whose non-empty values include plain objects or arrays, infer `kind: 'number'` with `Intl.NumberFormat` for all-number columns, and format all-`Date` columns with `Intl.DateTimeFormat`. Explicit `columns` SHALL disable inference.

#### Scenario: Sparse rows and numeric alignment

- **WHEN** `columns` is omitted and row 1 has `{ name: 'Alpha', price: 1200 }` while row 2 has `{ name: 'Beta', price: 50, note: 'New', meta: { tag: 1 } }`
- **THEN** the table renders headers `Name`, `Price`, and `Note` in that order, skips `meta`, and right-aligns the `Price` column

#### Scenario: Explicit columns disable inference

- **WHEN** `columns` is passed with one column `{ key: 'name' }` and rows have extra numeric keys
- **THEN** only the `name` column renders and no automatic inference runs

### Requirement: DataTable translates headers, labels, and locale formats through props

`DataTable` SHALL resolve each column header from `column.header`, then `getHeader(column)`, then the humanised `column.key`. Built-in strings SHALL read from `labels` with English defaults (`empty`, `sortBy`, `moveColumnLeft`, `moveColumnRight`, `columnMoved`). Inferred formatting and client-side sorting SHALL use `locale`, falling back to the nearest ancestor `lang` attribute.

#### Scenario: Translated headers and labels

- **WHEN** `getHeader` maps keys to translated strings and `labels` overrides `sortBy` and `empty`
- **THEN** column headers use `getHeader` unless `column.header` is set, sort buttons use the custom `sortBy` name, and an empty table without `empty` shows `labels.empty`

#### Scenario: Locale fallback from ancestor lang

- **WHEN** `DataTable` renders inside `<div lang="pl-PL">` without an explicit `locale` prop and with inferred numeric and `Date` columns
- **THEN** inferred numbers and dates format using `pl-PL`

### Requirement: DataTable scrolls vertically and virtualises large row sets

When `scroll="vertical"` is set, `DataTable` SHALL cap wrapper height (`maxHeight`, default `24rem`), pin the header to the top, keep the wrapper's `label` region focusable, and virtualise body rows with fixed heights per `tableSize` and spacer rows. The table SHALL set `aria-rowcount` to total rows plus one and `aria-rowindex` on rendered rows. When `scroll="none"`, all rows render normally.

#### Scenario: Virtualised 100,000-row table

- **WHEN** `scroll="vertical"` and `maxHeight={400}` are set with 100,000 rows
- **THEN** only the visible window plus overscan body rows mount in the DOM, `<table>` has `aria-rowcount="100001"`, and each rendered body row has a matching 1-based `aria-rowindex`

#### Scenario: Default non-scrolling mode

- **WHEN** `scroll` is omitted or `"none"`
- **THEN** every row renders in the DOM without a vertical scroll cap or sticky header class

### Requirement: DataTable reorders columns with pointer and keyboard

When `onColumnOrderChange` is set, `DataTable` SHALL order columns by `columnOrder`, support pointer drag-and-drop and keyboard move-left/move-right buttons on reorderable headers, and announce moves in a polite live region via `labels.columnMoved`. Columns with `reorderable: false` SHALL stay pinned. Without `onColumnOrderChange`, reordering SHALL be inactive.

#### Scenario: Keyboard column reorder and live announcement

- **WHEN** `onColumnOrderChange` is set with columns `['name', 'price', 'stock']`
- **AND** a keyboard user activates the "Move Price left" button
- **THEN** `onColumnOrderChange` receives `['price', 'name', 'stock']` and the polite live region announces `"Price moved to position 1 of 3"`

#### Scenario: Pinned column cannot move

- **WHEN** `onColumnOrderChange` is set and the first column has `reorderable: false`
- **THEN** the pinned column renders no move buttons, is not draggable, and adjacent columns cannot move across it
