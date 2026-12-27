# ui-layout Specification

## Purpose

Defines the page layout components in the `@ksojecki/purpose-ui/layout` export group that place, scroll or introduce content without carrying app behaviour.

## Requirements

### Requirement: Indicator pins a badge to a corner

`Indicator` SHALL render its children with `content` pinned to the corner named by `placement` (default top end). When `label` is set, the content SHALL be exposed with that accessible name; without `label` it SHALL be hidden from assistive technology. When `hidden` is true, the content SHALL not render.

#### Scenario: Count on an icon button

- **WHEN** `Indicator` has `content="3"` and `label="3 unread"` around a button
- **THEN** the button is unchanged and "3 unread" is available to a screen reader

#### Scenario: Hidden indicator

- **WHEN** `hidden` is true
- **THEN** only the children render

### Requirement: Carousel scrolls items with snapping

`Carousel` SHALL render a region named by `label` with `aria-roledescription="carousel"` holding its items in a horizontally scrolling list that snaps to each item. It SHALL show previous and next buttons that scroll by one item, disabled at the first and last item. Arrow buttons SHALL be reachable by keyboard, and scrolling SHALL not animate when the user prefers reduced motion.

#### Scenario: Next item

- **WHEN** the user activates "Next item" with three items and the first in view
- **THEN** the second item scrolls into view and "Previous item" becomes enabled

#### Scenario: Last item

- **WHEN** the last item is in view
- **THEN** "Next item" is disabled

### Requirement: Hero introduces a page

`Hero` SHALL render a `<section>` with `title` as a heading, `children` as supporting content and an optional `media` slot. It SHALL be unboxed by default (`appearance="plain"`). `appearance="filled"` SHALL add a theme-token background.

#### Scenario: Plain hero

- **WHEN** `Hero` has a title and no `appearance`
- **THEN** it renders the heading and content with no border or background

#### Scenario: Filled hero in dark mode

- **WHEN** `appearance="filled"` in a dark theme
- **THEN** the background and text use theme tokens and meet contrast

### Requirement: PageActions keeps one row of page actions

`PageActions` SHALL lay out its action children in one row. When the row is narrower than its content, it SHALL keep the actions marked `primary` (default: the first) visible and move the rest into a "More" menu button named by `moreLabel`. Moved actions SHALL keep their names and handlers.

#### Scenario: Phone width

- **WHEN** a header holds Save, Print, Export and Delete at 375 px wide
- **THEN** Save stays visible and the others are items in the More menu

#### Scenario: Wide screen

- **WHEN** the same header renders at 1280 px
- **THEN** all four actions are visible and no More button renders

### Requirement: PageActions warns about two solid primary actions

In development builds, `PageActions` SHALL log a console warning when more than one child renders a solid primary action.

#### Scenario: Two saves

- **WHEN** `PageActions` holds two `Button purpose="save"`
- **THEN** a development warning names the rule

### Requirement: Printed pages drop app chrome

When printing, `theme.css` SHALL hide `Navbar`, `SideNav`, `Footer`, `PageActions`, toasts and everything inside `ScreenOnly`, and SHALL show `PrintOnly` content, which is hidden on screen. Printed pages SHALL use black text on white whatever the palette.

#### Scenario: Print a recipe

- **WHEN** a page with `Navbar`, `PageHeader` with `PageActions`, and recipe content is printed in a dark palette
- **THEN** the print preview shows the title and recipe in black on white, without navbar or actions

### Requirement: Navbar places links after the brand

`Navbar` SHALL place its inline links 32px after the brand link and SHALL keep `end` at the far edge of the bar. The brand link SHALL be weight 500 and the mobile menu toggle icon SHALL be 20px.

#### Scenario: Links sit next to the brand

- **WHEN** a `Navbar` with a brand, two items and an `end` control renders at 1280px
- **THEN** the first link starts 32px after the brand link and the `end` control stays at the right edge

### Requirement: Navbar marks only the current link

Links that are not the current page SHALL use muted `--navbar-content` that still meets the contrast target on `--navbar-bg`. The current link SHALL use full `--navbar-content` on a tint of it, with no border, in both appearances and both styles.

#### Scenario: Only the current link is marked

- **WHEN** the current route matches the first of two items
- **THEN** the first link has `aria-current="page"` and the tint, and the second is muted with no tint

#### Scenario: Muted links stay readable

- **WHEN** a `strong` navbar renders in the dark scheme
- **THEN** a muted link's text meets the contrast target on `--navbar-bg`

### Requirement: Page works without a title

`Page` SHALL accept a `Page.Content` child alone. When `Page.Title` is given it SHALL render before the content. The `main` frame SHALL use the same classes, padding and gap with or without a title.

#### Scenario: Title-less page keeps the frame

- **WHEN** a `Page` renders only `Page.Content`
- **THEN** the `main` element has the same classes as a titled `Page` and no level-1 heading is rendered

### Requirement: Footer aligns quietly with page content

`Footer` SHALL render an unboxed `<footer>` with `data-print="hide"`, a hairline top border, and its content inside a `PageContainer` sized by `width` (default `'standard'`). Text, links, and actions SHALL render at `text-sm` in muted ink (`--ink-muted`), with links and actions shifting to `base-content` and underlining on hover while keeping keyboard focus visible. `PublicLayout` SHALL forward its `width` prop to `Footer`.

#### Scenario: Simple footer aligns in one row on desktop

- **WHEN** `Footer` renders with `text` and `links` on a desktop viewport
- **THEN** `text` sits at the start and `links` sit at the end inside `PageContainer`, using muted ink without resting primary underlines

#### Scenario: PublicLayout aligns its footer to the page width

- **WHEN** `PublicLayout` renders with `width="wide"` and `footerText`
- **THEN** the `Footer` inside `PublicLayout` uses `PageContainer` with `width="wide"`

### Requirement: Footer lays out sections as left-aligned columns

When `sections` is non-empty, `Footer` SHALL omit `links` and render left-aligned columns of `role="list"` link lists with muted uppercase headings. When `text` or `actions` are also present, `Footer` SHALL render them in a hairline-separated bottom bar below the columns.

#### Scenario: Sectioned footer renders columns above the bottom bar

- **WHEN** `Footer` renders with `sections`, `text`, and `actions`
- **THEN** each section renders a `role="list"` column of links, `links` is omitted, and `text` and `actions` render in the bottom bar

### Requirement: PublicLayout takes its page from a prop or the router

`PublicLayout` SHALL render `page` in its main region when `page` is given. Otherwise it SHALL render the matched child route under `ReactRouterProvider`, and an empty main region without the provider. `children` SHALL stay extra megamenu items.

#### Scenario: Without a router

- **WHEN** `PublicLayout` renders with `page={<Accounts />}` and no provider or router
- **THEN** the main region shows `Accounts`, and the navbar and footer links are plain anchors

#### Scenario: Route element

- **WHEN** `PublicLayout` is a route element under `ReactRouterProvider` and `page` is not set
- **THEN** the main region shows the matched child route

#### Scenario: Full screen

- **WHEN** `page` and `fullScreen` are set
- **THEN** the main region fills the viewport with `page` and the footer is hidden
