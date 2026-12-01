# ui-navigation Specification

## Purpose

Defines the navigation components in the `@ksojecki/purpose-ui/navigation` export group and how keyboard, pointer and assistive-technology users move between pages and views.

## Requirements

### Requirement: Pagination moves between pages

`Pagination` SHALL render a `<nav>` landmark named by `label` (default "Pagination") with previous and next buttons named by `previousLabel` and `nextLabel`. Activating a button SHALL call `onPageChange` with `page - 1` or `page + 1`. The previous button SHALL be disabled when `page` is 1 or less, and the next button when `page` is `pageCount` or more.

#### Scenario: Go to the next page

- **WHEN** `Pagination` has `page={2}` and `pageCount={5}` and the user activates "Next page"
- **THEN** `onPageChange` is called with `3`

#### Scenario: First page

- **WHEN** `Pagination` has `page={1}` and `pageCount={5}`
- **THEN** "Previous page" is disabled and "Next page" is enabled

### Requirement: Pagination shows the page status

`Pagination` SHALL show `pageText(page, pageCount)` (default "Page X of Y") in a polite live region, so a change of page is announced while focus stays on the button. It SHALL show `summary` before the status when given. When `pageCount` is 1 or less, it SHALL hide the buttons and the page status and show only `summary`.

#### Scenario: Status after a page change

- **WHEN** `page` changes from 2 to 3 with `pageCount={5}`
- **THEN** the live region reads "Page 3 of 5"

#### Scenario: Single page

- **WHEN** `Pagination` has `pageCount={1}` and `summary="3 records"`
- **THEN** it shows "3 records" and no buttons
  ||||||| 4fc37d9

### Requirement: Breadcrumbs show the path to the current page

`Breadcrumbs` SHALL render a `<nav>` named by `label` (default "Breadcrumb") holding an ordered list of `items`. Each item except the last SHALL render as a router link when it has `to` and as text otherwise. The last item SHALL render as text with `aria-current="page"`.

#### Scenario: Trail with links

- **WHEN** `items` is Home (`/`), Categories (`/categories`), Food
- **THEN** Home and Categories are links to `/` and `/categories`, and Food is text marked as the current page

#### Scenario: Translated landmark

- **WHEN** `label` is "Ścieżka"
- **THEN** the navigation landmark is named "Ścieżka"
