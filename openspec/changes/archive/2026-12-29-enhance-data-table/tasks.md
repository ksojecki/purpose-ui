# Tasks

## 1. Column Inference, Translations, and Locale

- [x] 1.1 Add `src/data/DataTable/columns.ts` for multi-row column inference (sparse keys in first-seen order, skipping nested objects and arrays, inferring `kind: 'number'` and `Intl` number/date formatting) and header resolution (`column.header`, `getHeader`, humanised key); verify with unit tests in `src/data/DataTable.spec.tsx`.
- [x] 1.2 Extend `DataTableLabels` and `DataTableProps` with `getHeader`, `locale` (with nearest ancestor `lang` fallback), and default English labels (`empty`, `sortBy`, `moveColumnLeft`, `moveColumnRight`, `columnMoved`); verify translated headers, empty state, sort button names, and `lang` fallback in `src/data/DataTable.spec.tsx`.

## 2. Uncontrolled Sorting

- [x] 2.1 Add `src/data/DataTable/sorting.ts` supporting `sortMode` (`'controlled' | 'client'`), `defaultSort`, per-column `compare` and `sortValue`, memoised locale-aware comparison with empty values last in both directions, and recursive sorting for tree rows; verify controlled, uncontrolled, read-only, and `aria-sort` behavior in `src/data/DataTable.spec.tsx`.

## 3. Vertical Scrolling, Sticky Header, and Row Virtualisation

- [x] 3.1 Extract internal `src/data/tableShell.tsx` shared by `Table` and `DataTable` so `TableProps` stays unchanged while `DataTable` controls wrapper ref, `maxHeight`, and `onScroll`; verify `src/data/Table.spec.tsx` stays green.
- [x] 3.2 Add `src/data/DataTable/virtualRows.ts` implementing fixed-height row windowing per `tableSize`, spacer rows with zebra parity, `aria-rowcount`, and `aria-rowindex`, and add sticky header + spacer row rules to `theme.css`; verify 100,000-row virtualisation and CSS rules with tests in `src/data/DataTable.spec.tsx` and CSS tests.

## 4. Column Reordering

- [x] 4.1 Add `src/data/DataTable/columnOrder.ts` and header controls supporting `columnOrder`, `onColumnOrderChange`, per-column `reorderable: false`, HTML5 pointer drag-and-drop, keyboard move-left/move-right buttons, and polite live-region announcements; verify pointer, keyboard, pinned columns, and screen reader announcements in `src/data/DataTable.spec.tsx`.

## 5. Documentation, Skills, Changeset, and Visual Verification

- [x] 5.1 Update `docs/src/content/components/data-table.mdx`, add examples under `docs/src/examples/data-table/`, update `skills/purpose-ui/SKILL.md`, and add a minor changeset under `.changeset/`; verify with `pnpm build` and `pnpm docs:test`.
- [x] 5.2 Inspect the updated `DataTable` docs page in Default and Tactile styles, light and dark modes, and 375px width, and commit screenshots under `docs/screenshots/data-table/`.

## 6. Final Verification

- [x] 6.1 Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins`, `pnpm test:tree-shaking`, and `pnpm docs:test`, verifying all pass.

## Workflow follow-up

- Archive the `enhance-data-table` OpenSpec change in the same pull request after implementation and checks pass.
