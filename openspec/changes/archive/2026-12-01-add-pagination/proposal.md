## Why

Budget's transaction list builds its own pagination footer from `ButtonGroup`, `IconButton` and two chevrons: a record count, "page X of Y", and previous and next buttons that turn off at either end. Every paged list in web-projects would copy it, so the library should own it.

## What Changes

- Add `Pagination` to the `navigation` export group (`@ksojecki/purpose-ui/navigation`). It takes a 1-based `page`, a `pageCount` and `onPageChange`, and renders a `<nav>` with a page status and previous and next icon buttons.
- The previous button is disabled on the first page and the next button on the last. With one page or fewer, the buttons and the page status are hidden and only the optional `summary` stays.
- All visible and accessible text can be replaced (`label`, `previousLabel`, `nextLabel`, `pageText`), so apps can translate it.
- Add a docs page with examples.
- Public API: additive only (a new export). Release: minor bump.

## Capabilities

### New Capabilities

- `ui-navigation`: navigation components in the `navigation` export group. This change adds the pagination requirements.

### Modified Capabilities

None.

## Impact

- `src/navigation/Pagination.tsx`, `src/navigation/Pagination.spec.tsx`, `src/navigation/index.ts`.
- `docs/src/content/components/pagination.mdx`, `docs/src/examples/pagination/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: Budget's `PaginationFooter` in `TransactionListPanel.tsx` can switch to it once a `next` build carries it.
