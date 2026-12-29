# Design

## Context

See `proposal.md` for motivation and scope. `DataTable` in `src/data/DataTable.tsx` currently wraps `Table` (`src/data/Table.tsx`), delegates tree flattening to `src/data/DataTable/treeRows.tsx`, and uses `.data-table-frame` and `.table` rules in `theme.css`. The published package has only one runtime dependency (`culori`) and enforces tree-shaking and bundle cleanliness via `pnpm test:tree-shaking`.

## Goals / Non-Goals

**Goals:**

- Keep existing `DataTable` and `Table` call sites source- and behavior-compatible.
- Stay zero-dependency for virtualisation, column reordering, locale resolution, and sorting.
- Keep `DataTable` modular with focused private modules under `src/data/DataTable/` and readable branches.
- Work in Default and Tactile styles, light and dark themes, and narrow (375px) viewports using semantic tokens only.

**Non-Goals:**

- Variable-height virtual rows or dynamic row measurement (fixed height per `tableSize` in this change).
- Column resizing, cell editing, or built-in persistence (`localStorage`); apps own persistence through controlled props.
- Adding an i18n dependency.

## Decisions

### 1. Internal `TableShell` to keep `TableProps` unchanged

`DataTable` needs a `ref`, `style` (`maxHeight`), and `onScroll` handler on the scrolling wrapper `<div>` when `scroll="vertical"`. Adding wrapper event/ref props directly to `TableProps` would widen `Table`'s public API and leak them into `DataTableProps` (which extends `Omit<TableProps, 'children'>`). Instead, extract a small internal `src/data/tableShell.tsx` shared by `Table` and `DataTable`. `TableProps` stays unchanged.

### 2. Zero-dependency fixed-height row virtualisation (`src/data/DataTable/virtualRows.ts`)

Alternative considered: adding `@tanstack/react-virtual`. Rejected because fixed-height windowing with top/bottom spacer rows takes under 100 lines, adds zero dependencies or bundle weight, and avoids scroll-container measurement quirks in jsdom.

- Fixed row heights per `tableSize`: `xs: 28`, `sm: 36`, `md: 48`, `lg: 60` (matching daisyUI `.table-*` padding and font sizes).
- Overscan: 6 rows above and below the viewport.
- Store only `[startIndex, endIndex]` in state so scroll events that do not change the visible window trigger zero React re-renders.
- Measure the scroll wrapper with `ResizeObserver`, falling back to parsing numeric `maxHeight` or `384`px when `clientHeight === 0` (SSR / jsdom).
- Spacer rows use `aria-hidden="true"`, `data-table-spacer` class (no border, no hover tint, `padding: 0`), and a `colSpan` cell. When `zebra` is enabled and `topSpacerHeight > 0`, insert a second 0px `aria-hidden="true"` spacer row whenever `startIndex` is even so `:nth-child(2n)` zebra striping never flips as the window slides.
- Set `aria-rowcount={totalRows + 1}` on `<table>`, `aria-rowindex={1}` on the header `<tr>`, and `aria-rowindex={rowIndex + 2}` on each rendered body `<tr>`.

### 3. Sticky header in Default and Tactile, light and dark

In `scroll="vertical"` mode, apply daisyUI's `.table-pin-rows` class to `<table>` and add `overflow-y-auto` + `maxHeight` to the wrapper. In `theme.css`, ensure `.table-pin-rows :where(thead th)` paints `background-color: var(--color-base-100)` and a subtle bottom hairline (`box-shadow: inset 0 -1px 0 var(--hairline)`) so scrolled body content never bleeds behind headers in Default or Tactile, light or dark. No Default visual changes outside `scroll="vertical"` mode; Tactile's `.data-table-frame` keeps `var(--panel-shadow, revert-layer)`.

### 4. Multi-row column inference and locale formatting (`src/data/DataTable/columns.ts`)

- When `columns` is omitted, scan `rows` once inside `useMemo` to collect keys in first-seen order and classify each key (`allNumbers`, `allDates`, `hasNested`, `hasValue`).
- Skip keys where any non-empty value is a plain object or array (`typeof v === 'object' && !(v instanceof Date)`), avoiding `[object Object]` output.
- Inferred numeric columns get `kind: 'number'` and format via a memoised `Intl.NumberFormat(resolvedLocale)`. Inferred `Date` columns format via a memoised `Intl.DateTimeFormat(resolvedLocale)`.
- Resolve `resolvedLocale` as `locale ?? ancestorLang`, reading `closest('[lang]')?.getAttribute('lang')` on mount via callback ref (matching `Amount.tsx`).

### 5. Uncontrolled sorting opt-in (`src/data/DataTable/sorting.ts`)

- Controlled mode: `onSortChange` is set -> parent owns `sort` and `rows` order.
- Uncontrolled client mode: `onSortChange` is omitted AND (`sortMode === 'client'` OR `defaultSort !== undefined`) -> `DataTable` manages internal `sort` state and memoises sorted rows before virtualisation (and before tree flattening, recursively sorting children at each level when `getSubRows` is set).
- Read-only default: when none of `onSortChange`, `defaultSort`, or `sortMode="client"` is set, `sortable` columns render plain headers (preserving the existing "Read-only table" spec).
- Built-in comparison constructs one `Intl.Collator(resolvedLocale, { numeric: true, sensitivity: 'base' })` per sort pass, compares numbers numerically, `Date`s by timestamp, and places empty values (`null`, `undefined`, `''`, `NaN`) last in both ascending and descending order.

### 6. Accessible column reordering (`src/data/DataTable/columnOrder.ts`)

- Pointer: native HTML5 drag-and-drop on reorderable `<th>` elements (`draggable`, `onDragStart`, `onDragOver`, `onDrop`, `onDragEnd`) with a semantic `--color-primary` drop edge indicator.
- Keyboard: compact `chevronLeft` / `chevronRight` icon buttons inside each reorderable `<th>` (`aria-label` from `labels.moveColumnLeft` / `labels.moveColumnRight`), revealed on header hover or `focus-within` so headers stay uncluttered at rest while remaining directly reachable by Tab and screen readers.
- Moving a column skips pinned (`reorderable: false`) boundaries: a reorderable column cannot swap with or drop onto a pinned column.
- Announce every pointer or keyboard move via a polite `aria-live="polite"` `sr-only` region formatted by `labels.columnMoved(name, position, total)`.

## Risks / Trade-offs

- [Fixed row heights clip or misalign multi-line cells in virtualised mode] → Document fixed row heights per `tableSize` as the v1 constraint; cells in virtualised tables stay single-line or bounded, with variable heights left for a follow-up.
- [Scanning 100,000 rows for column inference when `columns` is omitted] → Single linear pass with primitive checks and `useMemo` on `rows` keeps inference fast (tens of milliseconds) and avoids repeating on scroll or sort.
- [Changing sort button accessible name to `labels.sortBy` (`"Sort by {column}"`)] → Explicitly requested in issue #200; updates the `ui-data` spec and `DataTable.spec.tsx`.
