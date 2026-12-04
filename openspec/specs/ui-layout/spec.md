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
