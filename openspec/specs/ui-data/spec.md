# ui-data Specification

## Purpose

Defines the display components in the `@ksojecki/purpose-ui/data` export group and how they present people and values to sighted and assistive-technology users.

## Requirements

### Requirement: Avatar shows the person's image

`Avatar` SHALL render the image at `src` inside a round frame and crop it to cover the frame without distortion.

#### Scenario: Image loads

- **WHEN** `Avatar` gets `name="Kamil Sojecki"` and a `src` that loads
- **THEN** it shows the image in a circle, and no initials are visible

### Requirement: Avatar falls back to initials

When `src` is missing or fails to load, `Avatar` SHALL show up to two initials, one character each, taken from the first letters of the first and last words of `name` and uppercased when the uppercase form is a single character. It SHALL show a person icon instead when `name` has no letters.

#### Scenario: No image

- **WHEN** `Avatar` gets `name="Kamil Sojecki"` and no `src`
- **THEN** it shows `KS`

#### Scenario: Image fails to load

- **WHEN** `Avatar` gets `name="Kamil Sojecki"` and a `src` that returns an error
- **THEN** it shows `KS` and no broken-image marker

#### Scenario: Single word and extra words

- **WHEN** `name` is `"kamil"` or `"Anna Maria Nowak"`
- **THEN** it shows `K` or `AN`

#### Scenario: Letter with a multi-character uppercase form

- **WHEN** `name` is `"ßara Głowacka"`
- **THEN** it shows `ßG`

#### Scenario: Name with no letters

- **WHEN** `name` is empty or only whitespace
- **THEN** it shows a person icon

#### Scenario: Source changes after a failure

- **WHEN** `src` failed to load and the consumer passes a different `src` that loads
- **THEN** it shows the new image

### Requirement: Avatar sizes

`Avatar` SHALL support the sizes `xs` (24px), `sm` (32px), `md` (40px, the default), `lg` (64px) and `xl` (96px), and SHALL scale its initials and icon with the size.

#### Scenario: Default size

- **WHEN** `Avatar` gets no `size`
- **THEN** it renders 40px wide and 40px high

#### Scenario: Large size

- **WHEN** `Avatar` gets `size="xl"`
- **THEN** it renders 96px wide and 96px high, with larger initials

### Requirement: Avatar uses theme tokens

The initials fallback SHALL use theme tokens for its background and text, never fixed colours, and SHALL keep the WCAG AA text contrast ratio of 4.5:1 in every shipped palette, light and dark.

#### Scenario: Dark theme

- **WHEN** a page with an initials `Avatar` switches between a light and a dark palette
- **THEN** the fallback colours follow the theme and the initials stay readable

### Requirement: Avatar has an accessible name

By default `Avatar` SHALL expose one image to assistive technology, named by `name`, for both the image and the initials. With `decorative`, or when `name` is blank, `Avatar` SHALL be hidden from assistive technology.

#### Scenario: Screen reader reads an avatar

- **WHEN** a screen reader reaches `<Avatar name="Kamil Sojecki" />` with or without an image
- **THEN** it announces one image named "Kamil Sojecki" and does not read the initials as text

#### Scenario: Name already shown next to it

- **WHEN** `Avatar` gets `decorative` and sits next to visible text "Kamil Sojecki"
- **THEN** a screen reader announces only the text

#### Scenario: Blank name

- **WHEN** `Avatar` gets `name=""` and shows the person icon
- **THEN** a screen reader skips it instead of announcing an unnamed image

#### Scenario: Name without letters

- **WHEN** `Avatar` gets `name="42"` and no `src`
- **THEN** it shows the person icon, and a screen reader announces an image named "42"

#### Scenario: Not focusable

- **WHEN** a keyboard user tabs through a page with an `Avatar`
- **THEN** focus never stops on the avatar itself

### Requirement: Legend lists labelled series

`Legend` SHALL render a list with one item per entry in `items`, named by `label` when it is set. Each item SHALL show its `label`, then `value` when set. Each item SHALL show `swatch` when set, otherwise a dot in `color`. Swatches SHALL be hidden from screen readers.

#### Scenario: Named list

- **WHEN** `label` is "Spending by category" and there are three items
- **THEN** a list named "Spending by category" has three list items

#### Scenario: Custom swatch

- **WHEN** an item has a `swatch`
- **THEN** the item shows the swatch and no dot

### Requirement: Legend shows shares

An item with `share` SHALL show the share as text, formatted by `formatShare` (default: rounded, with a percent sign), and a decorative bar whose width is the share clamped to 0–100 percent, in the item's `color`.

#### Scenario: Default format

- **WHEN** an item has `share` 42.4
- **THEN** it shows "42%" and a bar 42.4% wide

#### Scenario: Out of range

- **WHEN** an item has `share` 120
- **THEN** its bar is 100% wide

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

### Requirement: DataTable expands tree rows

When `getSubRows` is set, `DataTable` SHALL flatten visible nested rows in depth-first order and set `aria-level` on each row starting at `1`. Rows with non-empty sub-rows SHALL render a toggle button with `aria-expanded` in the first visible column, named by `labels.expandRow` and `labels.collapseRow` (defaulting to `"Expand row"` and `"Collapse row"`). Expansion SHALL be uncontrolled via `defaultExpanded` (`"none"`, `"all"`, or a set of row keys) or controlled via `expanded` and `onExpandedChange`.

#### Scenario: Toggle a branch

- **WHEN** `getSubRows` returns child rows for a row and `defaultExpanded` is omitted
- **THEN** child rows are hidden initially
- **AND** activating the row's expand button reveals its direct children and sets `aria-expanded="true"`

#### Scenario: Expand all levels

- **WHEN** `defaultExpanded="all"` is passed with multi-level sub-rows
- **THEN** every nested level renders with `aria-level` matching its depth

#### Scenario: Visually hidden header

- **WHEN** `hideHeader` is `true`
- **THEN** the `<thead>` has `sr-only` so column headers stay available to screen readers while hidden visually

### Requirement: DescriptionList pairs terms with descriptions

`DescriptionList` SHALL render a `<dl>` with one `<dt>` and one `<dd>` per entry in `items`, in order, each pair wrapped in a `<div>`. Native props such as `aria-label` and `className` SHALL go to the `<dl>`.

#### Scenario: Terms and descriptions

- **WHEN** `items` has "Timetables" with "GTFS feeds" and "Addresses" with "OpenStreetMap"
- **THEN** the list has the terms "Timetables" and "Addresses", each followed by its description

### Requirement: DescriptionList layouts

`layout="columns"`, the default, SHALL show terms in a column beside their descriptions from the `sm` breakpoint and stack them below it. `layout="stacked"` SHALL always show each description under its term.

#### Scenario: Stacked layout

- **WHEN** `layout` is "stacked"
- **THEN** the `<dl>` has no column template

### Requirement: Timeline lists events in order

`Timeline` SHALL render an ordered list (`role="list"`) of `items`, each with a `title`, an optional `time`, `description` and `icon`, and a connector to the next item. `orientation` SHALL be `vertical` (default) or `horizontal`. A `time` SHALL render in a `<time>` element when `dateTime` is given.

#### Scenario: Ordered events

- **WHEN** `items` has three entries
- **THEN** three list items render in the given order with connectors between them

#### Scenario: Last item

- **WHEN** an item is the last
- **THEN** it has no connector after it

### Requirement: Timeline items can carry a purpose

An item's `purpose` SHALL color its marker with the matching theme token. The state SHALL also be available as text, so color is not the only signal.

#### Scenario: Success item

- **WHEN** an item has `purpose="success"` and `status="Done"`
- **THEN** the marker uses the success token and "Done" is in the item's text

### Requirement: Amount formats money

`Amount` SHALL format `value` with `Intl.NumberFormat` for `currency` and `locale`. Without `locale`, it SHALL use the `lang` of the nearest ancestor element, then the browser locale. It SHALL render tabular figures.

#### Scenario: Polish zloty

- **WHEN** `<Amount value={-1234.5} currency="PLN" locale="pl-PL" />` renders
- **THEN** the text is "-1234,50 zł" as `Intl.NumberFormat` formats it for that locale

### Requirement: Amount colours by sign

With `signed`, `Amount` SHALL show a plus sign on positive values, use `--color-success-ink` for positive, `--color-error-ink` for negative and the inherited text colour for zero. Without `signed`, it SHALL use the inherited text colour. The sign SHALL always be in the text, so the meaning does not depend on colour.

#### Scenario: Income

- **WHEN** `<Amount signed value={250} currency="EUR" locale="en-GB" />` renders
- **THEN** the text is "+€250.00" in `--color-success-ink`

### Requirement: Delta shows a change

`Delta` SHALL show the change from `previous` to `value` as a percentage, or as an absolute value with `format="absolute"`, with an up or down arrow. With `higherIsBetter` (default true), a rise SHALL use the success ink and a fall the error ink; with `higherIsBetter={false}` the colours swap. No change SHALL use the inherited colour. Its accessible text SHALL say the direction in words.

#### Scenario: Spending fell

- **WHEN** `<Delta value={800} previous={1000} higherIsBetter={false} />` renders
- **THEN** it shows a down arrow and "20%" in `--color-success-ink`, and its accessible text includes "down"

### Requirement: Metric shows a delta and ink text

`Metric` SHALL accept `delta`, rendered under the value. Its `tone` SHALL colour the value with `--color-<role>-ink` instead of the role fill.

#### Scenario: Warning value on a pale palette

- **WHEN** `<Metric tone="warning" label="Overdue" value="3" />` renders with a pale yellow warning colour
- **THEN** the value uses `--color-warning-ink`, which meets the text contrast target on base-100

### Requirement: CopyField shows a labelled value to copy

`CopyField` SHALL render a visible `label`, the full `value` in a monospace face and a copy button. The value SHALL wrap onto more lines when it does not fit, so no part of it is hidden, and SHALL be selectable as one unit with a single click. The value and the button SHALL sit inside a group named by the label, and an optional `hint` SHALL describe that group.

#### Scenario: Long token in a narrow dialog

- **WHEN** an app renders `<CopyField label="Access token" value={token} />` with a 60-character token in a 400px wide dialog
- **THEN** every character of the token is visible on two or more lines, and no horizontal scrollbar appears

#### Scenario: Screen reader reaches the button

- **WHEN** a screen reader user tabs to the copy button
- **THEN** the button is announced inside a group named "Access token", and the hint, when given, is its description

### Requirement: CopyField copies the value and announces the result

The copy button SHALL write `value` to the clipboard and announce the result in a polite live region, as `CopyButton` does. `copyLabel` SHALL set the button's text (default "Copy"), and `copiedLabel`, `failedLabel` and `onCopyResult` SHALL behave as on `CopyButton`. The value itself SHALL NOT be placed in a live region.

#### Scenario: Copy with the keyboard

- **WHEN** a keyboard user focuses the copy button and presses Enter
- **THEN** the clipboard holds the value and the copied message is announced

#### Scenario: Value is not read on mount

- **WHEN** a `CopyField` mounts
- **THEN** no live region contains the value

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
