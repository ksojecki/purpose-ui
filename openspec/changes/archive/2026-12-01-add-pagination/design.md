## Context

Budget's `PaginationFooter` takes the page, the total and a callback. It shows "N records · page X of Y" on the left and two chevron icon buttons on the right. The server pages the data, so the component never holds the list itself.

## Goals / Non-Goals

**Goals:**

- One controlled component for previous/next paging of a server or client list.
- Translatable text, with English defaults.

**Non-Goals:**

- Numbered page buttons or a page-size picker. No app needs them yet; they can be added as props later without breaking this API.
- Paging inside `DataTable`. That is a separate change.

## Decisions

- **Controlled `page`, 1-based.** It matches Budget's API and how pages read to users. `onPageChange` gets the target page; the component never goes below 1 or above `pageCount`.
- **`<nav>` landmark with a label.** The default label is "Pagination"; `label` replaces it when a page has more than one pager.
- **Page status in a polite live region.** The buttons keep focus after a click, so the "Page 2 of 5" text is announced through `aria-live="polite"`.
- **Icon buttons in a `ButtonGroup`.** It reuses `IconButton` (accessible name and tooltip from the label) and the existing joined look.
- **`summary` slot.** Budget shows the record count next to the page status. A `ReactNode` slot keeps the count format with the app.

## Risks / Trade-offs

- With many pages, previous/next alone is slow to reach a page far away. Numbered pages can come later.
