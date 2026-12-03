## MODIFIED Requirements

### Requirement: Secondary marks creation, tags and the active tab

`Button` and `Link asButton` with `purpose="create"` SHALL use the secondary tone with the soft variant. The active `Tabs` tab SHALL be marked with a secondary indicator. `Badge` SHALL accept `purpose="tag"`, rendered with `--color-secondary-soft` and `--color-secondary-ink`. The `Section` title, the `PageHeader` eyebrow, `SideNavSection` titles and the rail marker of the current `SideNavLink` SHALL use `--color-secondary-ink`.

#### Scenario: Create and save side by side

- **WHEN** `<Button purpose="save">` and `<Button purpose="create">` render together
- **THEN** save is a solid primary button and create is a soft secondary button

#### Scenario: Tag badge

- **WHEN** `<Badge purpose="tag">Home</Badge>` renders
- **THEN** its background is `--color-secondary-soft` and its text is `--color-secondary-ink`

#### Scenario: Section title

- **WHEN** `<Section title="Address">` renders
- **THEN** its heading text is `--color-secondary-ink`

### Requirement: Primary marks the main action, links and the current place

Solid primary SHALL stay on `save` and `confirm`, `Range` and the focus ring. Text links SHALL use `--color-primary-ink`. The current item in `SideNav` and `Menu` SHALL use `--color-primary-soft` with `--color-primary-ink` text.

#### Scenario: Link on a pale primary

- **WHEN** primary is `#7fc8d8` and a `Link` renders on base-100
- **THEN** the link text is `--color-primary-ink` and reaches 4.5:1

#### Scenario: Current side nav item

- **WHEN** `SideNav` renders with the Calendar link current
- **THEN** that item has a primary-soft background, primary-ink text and a secondary-ink rail marker, and keeps `aria-current="page"`

### Requirement: Neutral paints the navbar, edit actions and tooltips

The navbar SHALL use `--navbar-bg`, which follows neutral's hue unless a generated theme sets `navbarColor`. `purpose="edit"` SHALL stay a soft neutral button. `Tooltip` SHALL use the neutral fill with neutral content.

#### Scenario: Neutral pinned to a warm grey

- **WHEN** neutral is pinned to `#4a3f35`, primary is blue and `navbarColor` is not set
- **THEN** the navbar background has the neutral's hue, not primary's
