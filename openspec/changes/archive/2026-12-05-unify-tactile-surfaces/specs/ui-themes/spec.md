## MODIFIED Requirements

### Requirement: Tactile communicates depth through existing components

Tactile SHALL use the existing component props, semantic states and layout. Its surfaces SHALL remain matte and preserve the existing focus, text contrast and control boundary requirements. Depth SHALL be visible in both schemes. Components of the same kind SHALL share one depth treatment: every framed panel the same panel depth, every floating surface the same overlay depth.

#### Scenario: A user interacts with actions and fields

- **WHEN** Button and IconButton render in Tactile
- **THEN** a short shadow and a narrow upper highlight raise enabled filled actions
- **AND** the dark scheme uses a more subdued highlight than the light scheme
- **AND** hovering an enabled filled action that is not pressed raises its shadow without moving it
- **AND** pressing an enabled action flattens the depth without shifting layout
- **AND** disabled actions keep their disabled appearance and behaviour
- **WHEN** Input and Select render
- **THEN** they appear shallow and recessed with a readable boundary and visible keyboard focus
- **AND** unchecked Checkbox and Radio appear recessed in both schemes
- **AND** Switch and SegmentedControl show recessed tracks with a distinguishable checked or selected state
- **AND** Range and Progress show recessed tracks

#### Scenario: Selected and current states follow one rule

- **WHEN** a thumb on a track is selected: the Switch knob, the checked Radio dot, the selected SegmentedControl option or the selected Calendar day
- **THEN** it is raised above its track
- **WHEN** a pill marks the current or pressed item: the current Navbar link, the active `Menu` row, the current NavMenu link, or a pressed ToggleButton or IconButton
- **THEN** it looks recessed in both schemes and the other items stay flat
- **WHEN** a position marker shows the current item: the Tabs underline or the SideNav gutter marker
- **THEN** the marker stays flat and carries no shadow

#### Scenario: Panels and overlays render

- **WHEN** framed Card, framed Section, framed PageHeader and bordered Disclosure render on one page
- **THEN** all of them compute the same box shadow at the panel outline, in Default and in Tactile
- **AND** the DataTable frame draws the same edge and depth, uses the box radius, and thin rules separate table rows
- **AND** in the dark scheme a faint light rim separates each panel from the page
- **AND** Kbd shows a small raised key cap
- **WHEN** Dropdown, Popover, the Combobox list, the NavMenu panel, ModalWindow, Drawer, BottomSheet, ConsentBanner and Toast render
- **THEN** each one casts `--elevation-3` and sits visibly above the surrounding panels
- **AND** each one except Toast draws the top surface highlight; a Toast keeps its solid purpose fill
- **AND** FloatingActionButton keeps the raised filled-action treatment and casts `--elevation-3` in place of the filled-action elevation

#### Scenario: Navigation and the page heading render

- **WHEN** Navbar renders with `plain`, `light` or `strong`, or with the `brand` appearance
- **THEN** it spans its existing full width, uses a thin top highlight and casts a short shadow below its lower edge
- **AND** the current link looks recessed in both schemes and other links stay flat
- **AND** navbar palette selection and current-link semantics continue to work
- **AND** PageHeader keeps a flat background when plain and its main filled action takes the raised treatment
- **AND** both headers retain their height and layout when switching styles

#### Scenario: Default ignores the hover token

- **WHEN** a Default theme renders a filled action on hover
- **THEN** its shadow matches the pre-change Default hover

## ADDED Requirements

### Requirement: Components draw depth from theme tokens

Components in `src/` SHALL take every box shadow from a theme token (`--paper-shadow`, `--elevation-*`, `--surface-highlight` or a Tactile depth token) or from a `theme.css` rule built on them, and SHALL NOT use Tailwind's fixed shadow scale. A Tactile-only depth hook SHALL fall back to the value the component had in Default, so generated Default CSS stays the same.

#### Scenario: Raw shadow utility

- **WHEN** a component class list in `src/` contains `shadow`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl` or `shadow-inner`
- **THEN** the test suite fails and names the file

#### Scenario: Default output

- **WHEN** a config with the style omitted is generated before and after this change
- **THEN** the generated CSS is byte for byte the same

#### Scenario: Floating action button lifts in Default

- **WHEN** FloatingActionButton renders in a Default theme
- **THEN** its computed box shadow includes `--elevation-3`
