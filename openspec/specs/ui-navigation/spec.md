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

### Requirement: Breadcrumbs show the path to the current page

`Breadcrumbs` SHALL render a `<nav>` named by `label` (default "Breadcrumb") holding an ordered list of `items`. Each item except the last SHALL render as a router link when it has `to` and as text otherwise. The last item SHALL render as text with `aria-current="page"`.

#### Scenario: Trail with links

- **WHEN** `items` is Home (`/`), Categories (`/categories`), Food
- **THEN** Home and Categories are links to `/` and `/categories`, and Food is text marked as the current page

#### Scenario: Translated landmark

- **WHEN** `label` is "Ścieżka"
- **THEN** the navigation landmark is named "Ścieżka"

### Requirement: Tabs switch between panels

`Tabs` SHALL render a tab list named by `label` with one tab per entry in `items`, and one tab panel per entry labelled by its tab. The tab whose `id` equals `value` SHALL have `aria-selected="true"`, and only its panel SHALL be visible; the other panels SHALL stay mounted and `hidden`. Activating a tab SHALL call `onValueChange` with its `id`. A tab with `disabled` SHALL not be selectable.

#### Scenario: Named tab list

- **WHEN** `label` is "Report" and there are three items
- **THEN** a tab list named "Report" has three tabs and the selected tab's panel is visible

#### Scenario: Select with a click

- **WHEN** the user clicks the "Categories" tab
- **THEN** `onValueChange` receives that tab's `id`

#### Scenario: Hidden panels stay mounted

- **WHEN** `value` changes from the first tab to the second
- **THEN** the first panel is still in the document with `hidden`

### Requirement: Tabs follow the tabs keyboard pattern

Only the selected tab SHALL be in the Tab order. ArrowRight and ArrowLeft SHALL move focus to the next or previous enabled tab, wrapping at the ends, and select it. Home and End SHALL move focus to the first or last enabled tab and select it.

#### Scenario: Arrow keys wrap and skip disabled tabs

- **WHEN** the last tab is selected and the first tab is disabled
- **AND** the user presses ArrowRight on the selected tab
- **THEN** `onValueChange` receives the second tab's `id` and that tab has focus

#### Scenario: One tab in the Tab order

- **WHEN** the second tab is selected
- **THEN** it has `tabIndex` 0 and the other tabs have `tabIndex` -1

### Requirement: SideNav groups links into named sections

`SideNav` SHALL render a navigation landmark named by `label`. Each `SideNavSection` with a `title` SHALL render a list named by that title. A `SideNavLink` whose route matches SHALL have `aria-current="page"`; the other links SHALL not.

#### Scenario: Named sections

- **WHEN** `label` is "Documentation" and a section has the title "Guides" with two links
- **THEN** a navigation named "Documentation" contains a list named "Guides" with two links

#### Scenario: Current page

- **WHEN** the route is the "Theming" link's path
- **THEN** only the "Theming" link has `aria-current="page"`

### Requirement: SideNav opens as a drawer on narrow screens

Below the `lg` breakpoint, `SideNav` SHALL show only a button labelled `openLabel` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` the drawer. Activating it SHALL open the sections in a modal dialog named by `label`. The dialog SHALL close on Escape, on its close button labelled `closeLabel`, on the backdrop and when the router location changes. From `lg` up, the sections SHALL render inline and the button SHALL be hidden.

#### Scenario: Open the drawer

- **WHEN** the reader activates the "Browse docs" button
- **THEN** the drawer is open and the button has `aria-expanded="true"`

#### Scenario: Close after navigation

- **WHEN** the drawer is open and the route changes
- **THEN** the drawer is closed and the button has `aria-expanded="false"`

### Requirement: Dock is a bottom navigation bar

`Dock` SHALL render a `<nav>` named by `label` fixed to the bottom of its container, holding `items` as links with an icon and a text label. The item whose `to` matches the current route SHALL have `aria-current="page"`. Items SHALL stay at least 44px high.

#### Scenario: Current page

- **WHEN** the route is `/map` and an item has `to="/map"`
- **THEN** that item has `aria-current="page"`

#### Scenario: Named landmark

- **WHEN** `label` is "Main"
- **THEN** a navigation landmark named "Main" is present

### Requirement: Text links use the primary link ink

`Link` without `asButton` SHALL render its text in `--color-primary-ink` whatever `purpose` it receives. Its `tone` prop SHALL keep working and SHALL be marked deprecated.

#### Scenario: Plain link

- **WHEN** `<Link to="/transactions">All transactions</Link>` renders on base-100
- **THEN** its text colour is `--color-primary-ink`

### Requirement: Button links follow the action purpose model

`Link asButton` SHALL accept every `ActionPurpose` and `emphasis` and SHALL render the same tone and variant as `Button` with the same props.

#### Scenario: Back link

- **WHEN** `<Link asButton purpose="back" to="/">Back</Link>` renders
- **THEN** it has the default tone, like `<Button purpose="back">`

### Requirement: BackLink links to the parent page

`BackLink` SHALL render a `Link asButton` with the `back` purpose, a back arrow before its text, and `to` required. Its text SHALL default to "Back".

#### Scenario: Back to the recipe list

- **WHEN** `<BackLink to="/recipes" />` renders inside a router
- **THEN** a link named "Back" points to `/recipes`
