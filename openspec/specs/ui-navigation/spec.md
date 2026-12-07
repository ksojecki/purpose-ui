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

`SideNav` SHALL render a navigation landmark named by `label`. Each `SideNavSection` with a `title` SHALL render a list named by that title, and a `SideNavGroup` inside it SHALL render a nested list named by its `title`. A `SideNavLink` whose route matches SHALL have `aria-current="page"`; the other links SHALL not.

#### Scenario: Named sections

- **WHEN** `label` is "Documentation" and a section has the title "Guides" with two links
- **THEN** a navigation named "Documentation" contains a list named "Guides" with two links

#### Scenario: Current page

- **WHEN** the route is the "Theming" link's path
- **THEN** only the "Theming" link has `aria-current="page"`

#### Scenario: Group in a section

- **WHEN** a section holds a `SideNavGroup` titled "Text entry" with one link
- **THEN** the section's list contains a nested list named "Text entry" with one link

#### Scenario: Current link marker

- **WHEN** a link's route matches
- **THEN** it has primary text and a marker and no background fill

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

`Link` without `asButton` SHALL render its text in `--color-primary-ink` whatever `purpose` it receives.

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

### Requirement: PeriodNavigator steps between periods

`PeriodNavigator` SHALL render a previous button, the current `label` and a next button. The buttons SHALL be named by `previousLabel` and `nextLabel`, call `onPrevious` and `onNext`, and be disabled by `previousDisabled` and `nextDisabled`. The label SHALL be in a polite live region so a screen reader hears the new period.

#### Scenario: Next month

- **WHEN** the label is "March 2026" and the user activates the next button
- **THEN** `onNext` is called, and when the label becomes "April 2026" it is announced

#### Scenario: Last period

- **WHEN** `nextDisabled` is true
- **THEN** the next button is disabled

### Requirement: SkipLink jumps to the main content

`SkipLink` SHALL render a link to `#<targetId>` (default `main`) with text `label` (default "Skip to content"). It SHALL be visually hidden until it receives focus and SHALL be the first focusable element when placed first in the layout. `PublicLayout` SHALL render one.

#### Scenario: Keyboard user

- **WHEN** the user presses Tab once on a page with `PublicLayout`
- **THEN** the skip link is visible and focused, and Enter moves focus to the main region

### Requirement: ExternalLink opens another site safely

`ExternalLink` SHALL render an anchor with `target="_blank"` and `rel="noopener noreferrer"`, a new-tab icon after its text, and visually hidden text `newTabLabel` (default "opens in a new tab") in its accessible name. It SHALL use the primary link ink.

#### Scenario: Accessible name

- **WHEN** `<ExternalLink href="https://example.com">Docs</ExternalLink>` renders
- **THEN** its accessible name is "Docs opens in a new tab"

### Requirement: LanguageSwitcher offers the caller's languages

`LanguageSwitcher` SHALL list the languages the caller passes, each with its display name and `lang`, mark the current one as active and pressed, and call `onSelect` with the chosen code. It SHALL NOT change the app's language or store the choice. Added by the `ksojecki` store change `move-transport-heat-map`.

#### Scenario: Choose a language

- **WHEN** an app passes English and Polski with current language `en` and the visitor picks Polski
- **THEN** `onSelect` is called once with `pl`, and Polski becomes pressed only after the app passes `pl` as `value`

### Requirement: LanguageSwitcher fits the navbar in three forms

`LanguageSwitcher` SHALL render as a dropdown whose trigger shows the current code, as a megamenu item, or as a titled column for a parent `NavMenuItem`. The dropdown trigger's accessible name SHALL be the label followed by the visible code; the other forms SHALL use the label as their title.

#### Scenario: Dropdown form

- **WHEN** the switcher renders as a dropdown with `value` `pl` and the label `Language`
- **THEN** the trigger shows `PL`, its accessible name is `Language: PL`, and choosing an entry closes the dropdown

### Requirement: Link has no tone

`Link` SHALL NOT accept `tone`. Text links SHALL use the primary link ink, and `Link asButton` SHALL take its colour from `purpose` and `emphasis`.

#### Scenario: Tone is rejected

- **WHEN** a consumer writes `<Link tone="primary" to="/">`
- **THEN** TypeScript reports that `tone` does not exist on the props

### Requirement: Dropdown trigger has no tone

`Dropdown` SHALL NOT accept `triggerTone`. The trigger's colour SHALL come from `triggerPurpose`, which defaults to `neutral`.

#### Scenario: Ghost trigger

- **WHEN** an app renders `<Dropdown trigger="Menu" triggerPurpose="dismiss">`
- **THEN** the trigger has the ghost style

#### Scenario: Trigger tone is rejected

- **WHEN** a consumer writes `<Dropdown trigger="Menu" triggerTone="ghost">`
- **THEN** TypeScript reports that `triggerTone` does not exist on the props
