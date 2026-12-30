# Proposal

## Why

`DataTable` only inspects the first row when inferring columns, renders every row in the DOM without vertical scrolling, supports controlled sorting only, and has no way to reorder columns or translate headers and built-in table strings. Extending `DataTable` lets apps feed large or sparse arrays of objects straight into the existing component without adding a second table or an i18n dependency.

## What Changes

- **Column inference across all rows**: When `columns` is omitted, collect keys across every row in first-seen order, skip keys whose non-empty values contain nested objects or arrays, mark all-number columns `kind: 'number'` so they right-align, and format inferred numbers and `Date` values with `Intl` in the table's locale. Explicit `columns` keep their current behavior and skip inference.
- **Translations and locale**: Add `getHeader?: (column) => ReactNode` as a fallback between `column.header` and the humanised key. Extend `labels?: Partial<DataTableLabels>` with English defaults for sort button names (`"Sort by {column}"`), the default empty state (`"No data"`), and column reorder controls and announcements. Add `locale?: string` falling back to the nearest ancestor `lang` attribute.
- **Vertical scrolling and row virtualisation**: Add `scroll?: 'none' | 'vertical'` (default `'none'`) and `maxHeight?: number | string`. In `'vertical'` mode, pin the header with a sticky background, virtualise body rows with fixed heights per `tableSize` and spacer rows so 100,000+ rows stay responsive, and set `aria-rowcount` and `aria-rowindex`.
- **Controlled column reordering**: Add `columnOrder?: readonly string[]`, `onColumnOrderChange?: (order: string[]) => void`, and per-column `reorderable?: boolean` (default `true`). Support pointer drag-and-drop, keyboard move buttons on each reorderable header, and a polite live region announcing each move.
- **Uncontrolled client-side sorting**: Keep controlled `sort` + `onSortChange` and the read-only default when neither `onSortChange`, `defaultSort`, nor `sortMode="client"` is set. Add `sortMode?: 'controlled' | 'client'` (default `'controlled'`), `defaultSort?: DataTableSort`, and per-column `compare` and `sortValue` for memoised locale-aware client-side sorting with empty values placed last in both directions.
- **Public API & semver**: Additive public prop and type changes on `DataTable`, `DataTableColumn`, and `DataTableLabels` in `@ksojecki/purpose-ui/data`. Requires a **minor** release bump. Existing `DataTable` usages stay source- and behavior-compatible.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ui-data`: Extend `DataTable` requirements for multi-row column inference, prop-based translations and locale formatting, vertical scrolling with sticky headers and row virtualisation, controlled column reordering with pointer and keyboard support, and uncontrolled client-side sorting.

## Impact

- `src/data/DataTable.tsx` and private modules under `src/data/DataTable/`
- `src/data/Table.tsx` (shared internal wrapper shell so `TableProps` stays unchanged)
- `theme.css` (sticky header surface and spacer row styling in Default and Tactile, light and dark)
- `src/data/DataTable.spec.tsx` (unit, keyboard, and screen reader tests)
- `docs/src/content/components/data-table.mdx`, `docs/src/examples/data-table/*`, `skills/purpose-ui/SKILL.md`, and a changeset
- No new runtime dependencies
