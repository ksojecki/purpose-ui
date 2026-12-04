# ui-colour-roles Specification

## Purpose

Defines which component states each colour role paints, and the derived role tokens (soft, ink, chart and highlight) that every palette, built-in or generated, defines.

## Requirements

### Requirement: Every palette defines soft and ink tokens for each role

For each of primary, secondary, accent, neutral, info, success, warning and error, every palette and scheme SHALL define `--color-<role>-soft` and `--color-<role>-ink`. Soft SHALL be the role mixed into `--color-base-100`. Ink SHALL keep the role's hue within 3 degrees.

#### Scenario: Built-in palette

- **WHEN** `themes/budget.css` is loaded with `data-theme="budget-dark"`
- **THEN** `--color-accent-soft` and `--color-accent-ink` resolve to colours

#### Scenario: Generated palette

- **WHEN** a config with only `harmony` is generated
- **THEN** both schemes define the soft and ink token for all eight roles

### Requirement: Ink tokens meet the contrast target as text

Each `--color-<role>-ink` SHALL reach the palette's text contrast target (4.5:1 for AA, 7:1 for AAA) on `--color-base-100`, `--color-base-200` and its own `--color-<role>-soft`. The generator contrast report SHALL list these pairs.

#### Scenario: Light seed

- **WHEN** `colors.accent` is `#f4d35e` and the target is AA
- **THEN** the light `--color-accent-ink` is darker than the accent fill and reaches 4.5:1 on base-100, base-200 and accent-soft

### Requirement: Every palette defines six chart colours

Every palette and scheme SHALL define `--chart-1` to `--chart-6`, each with a `--chart-<n>-content` that reaches the text contrast target on it. The first three SHALL keep the hues of primary, secondary and accent unless two of them are within 12 degrees, in which case the duplicate is replaced. The remaining slots SHALL take hues that split the widest gaps between the hues already chosen. At the AA target, neighbouring slots SHALL differ in OKLCH lightness by at least 0.06.

#### Scenario: Triadic harmony

- **WHEN** a triadic harmony is generated from `#2f6b7a`
- **THEN** `--chart-1` to `--chart-3` keep the hues of primary, secondary and accent, and `--chart-4` to `--chart-6` sit between them on the wheel

#### Scenario: Monochromatic harmony

- **WHEN** the harmony is monochromatic
- **THEN** the six chart colours still have six distinct hues

### Requirement: Every palette defines a highlight colour

Every palette and scheme SHALL define `--color-highlight`, the accent mixed into base-100, where `--color-base-content` keeps the text contrast target. `theme.css` SHALL use it for `::selection` and `<mark>`.

#### Scenario: Selected text

- **WHEN** the reader selects text on a page with the `generic` theme
- **THEN** the selection background is `--color-highlight` and the text stays `--color-base-content`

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

### Requirement: Accent marks checked, current and highlighted states

A checked `Checkbox`, `Progress` with no purpose, and the selected day in `DatePicker` SHALL use the accent fill with accent content. A checked `Switch` knob and `Radio` dot sit on base-100 and SHALL use `--color-accent-ink`, so a pale accent stays visible. The active `StepList` marker SHALL use `--color-accent-ink`. `Badge` SHALL accept `purpose="highlight"` in accent.

#### Scenario: Checked switch

- **WHEN** a `Switch` is on in a palette with a pale yellow accent
- **THEN** its knob and border are `--color-accent-ink`, which reaches the contrast target on base-100

#### Scenario: Active step

- **WHEN** the second of three `StepList` items is active
- **THEN** its marker uses the accent ink, and done steps keep the success colour

### Requirement: Primary marks the main action, links and the current place

Solid primary SHALL stay on `save` and `confirm`, `Range` and the focus ring. Text links SHALL use `--color-primary-ink`. The current item in `SideNav` and `Menu` SHALL use `--color-primary-soft` with `--color-primary-ink` text. The current `SideNav` item's rail marker SHALL be primary unless the theme sets `--nav-marker`.

#### Scenario: Link on a pale primary

- **WHEN** primary is `#7fc8d8` and a `Link` renders on base-100
- **THEN** the link text is `--color-primary-ink` and reaches 4.5:1

#### Scenario: Current side nav item

- **WHEN** `SideNav` renders with the Calendar link current
- **THEN** that item has a primary-soft background and primary-ink text, and keeps `aria-current="page"`

### Requirement: Neutral paints the navbar, edit actions and tooltips

The navbar SHALL use `--navbar-bg`, which follows neutral's hue unless a generated theme sets `navbarColor`. `purpose="edit"` SHALL stay a soft neutral button. `Tooltip` SHALL use the neutral fill with neutral content.

#### Scenario: Neutral pinned to a warm grey

- **WHEN** neutral is pinned to `#4a3f35`, primary is blue and `navbarColor` is not set
- **THEN** the navbar background has the neutral's hue, not primary's

### Requirement: Chart colours paint data series and initials

`Legend` items without a `color` SHALL take `--chart-1` to `--chart-6` in order, repeating after six. The `Avatar` initials fallback SHALL pick a chart colour from a stable hash of the name, with that colour's `-content` token as text.

#### Scenario: Legend without colours

- **WHEN** a `Legend` lists four items without `color`
- **THEN** their markers use `--chart-1`, `--chart-2`, `--chart-3` and `--chart-4`

#### Scenario: Same name, same colour

- **WHEN** two `Avatar`s fall back to initials for "Anna Nowak"
- **THEN** both use the same chart colour

### Requirement: Themes can colour headings and the side nav marker

`Section` titles, `PageHeader` eyebrows and `SideNavSection` titles SHALL use `--heading-ink` when the theme sets it, and otherwise keep their own colours: inherited text, half-strength and 70% base content. The current `SideNavLink` marker SHALL use `--nav-marker` when set. Built-in palettes SHALL NOT set these tokens.

#### Scenario: Palette without the tokens

- **WHEN** the `budget` palette is active and `<Section title="Address">` renders
- **THEN** the title has the inherited text colour

#### Scenario: Generated theme with secondary headings

- **WHEN** a generated theme has `headingColor: secondary`
- **THEN** `Section` titles and the current side nav marker use `--color-secondary-ink`

### Requirement: Consumers get the colour role table

The usage skill `skills/purpose-ui/SKILL.md` and the Theming guide SHALL list each colour role with its meaning and the purposes and components it paints: primary for the main step, links and the current place; secondary for adding and organising; accent for selected, current and new; neutral for tools and chrome; default and ghost for stepping back; info, success, warning and error for outcomes only.

#### Scenario: Agent reads the skill

- **WHEN** an agent reads the `Purpose values` section of the usage skill
- **THEN** it finds which role each action purpose uses and what each role means

### Requirement: One solid primary action per region

The usage skill and the Theming guide SHALL state that a page header, a form or a dialog holds at most one solid primary action, and that other actions use a purpose that renders soft or plain.

#### Scenario: Form footer

- **WHEN** a form shows Save, Cancel and Delete
- **THEN** the documented pattern is `save` (solid primary), `cancel` (default) and `delete` (soft error)

### Requirement: New action purposes take documented roles

`proceed` SHALL use primary like `save`. `retry`, `utility` and `toggle` SHALL use neutral like `edit`. `back` SHALL use the default tone like `cancel`, and `dismiss` SHALL be ghost. No action purpose except `delete` SHALL use a status colour.

#### Scenario: Retry beside an error

- **WHEN** an error `Alert` holds `<Button purpose="retry">`
- **THEN** the button is soft neutral, not error

#### Scenario: Proceed in a wizard

- **WHEN** a wizard footer shows `back` and `proceed` buttons
- **THEN** proceed is solid primary and back uses the default tone
