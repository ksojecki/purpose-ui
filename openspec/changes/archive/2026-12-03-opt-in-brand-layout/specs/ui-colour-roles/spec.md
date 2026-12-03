## MODIFIED Requirements

### Requirement: Secondary marks creation, tags and the active tab

`Button` and `Link asButton` with `purpose="create"` SHALL use the secondary tone with the soft variant. The active `Tabs` tab SHALL be marked with a secondary indicator. `Badge` SHALL accept `purpose="tag"`, rendered with `--color-secondary-soft` and `--color-secondary-ink`.

#### Scenario: Create and save side by side

- **WHEN** `<Button purpose="save">` and `<Button purpose="create">` render together
- **THEN** save is a solid primary button and create is a soft secondary button

#### Scenario: Tag badge

- **WHEN** `<Badge purpose="tag">Home</Badge>` renders
- **THEN** its background is `--color-secondary-soft` and its text is `--color-secondary-ink`

#### Scenario: Section title

- **WHEN** `<Section title="Address">` renders in a generated theme with `headingColor: secondary`
- **THEN** its heading text is `--color-secondary-ink`

### Requirement: Primary marks the main action, links and the current place

Solid primary SHALL stay on `save` and `confirm`, `Range` and the focus ring. Text links SHALL use `--color-primary-ink`. The current item in `SideNav` and `Menu` SHALL use `--color-primary-soft` with `--color-primary-ink` text. The current `SideNav` item's rail marker SHALL be primary unless the theme sets `--nav-marker`.

#### Scenario: Link on a pale primary

- **WHEN** primary is `#7fc8d8` and a `Link` renders on base-100
- **THEN** the link text is `--color-primary-ink` and reaches 4.5:1

#### Scenario: Current side nav item

- **WHEN** `SideNav` renders with the Calendar link current
- **THEN** that item has a primary-soft background and primary-ink text, and keeps `aria-current="page"`

## ADDED Requirements

### Requirement: Themes can colour headings and the side nav marker

`Section` titles, `PageHeader` eyebrows and `SideNavSection` titles SHALL use `--heading-ink` when the theme sets it, and otherwise keep their own colours: inherited text, half-strength and 70% base content. The current `SideNavLink` marker SHALL use `--nav-marker` when set. Built-in palettes SHALL NOT set these tokens.

#### Scenario: Palette without the tokens

- **WHEN** the `budget` palette is active and `<Section title="Address">` renders
- **THEN** the title has the inherited text colour

#### Scenario: Generated theme with secondary headings

- **WHEN** a generated theme has `headingColor: secondary`
- **THEN** `Section` titles and the current side nav marker use `--color-secondary-ink`
