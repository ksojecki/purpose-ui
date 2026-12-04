# Spec Delta

## ADDED Requirements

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
