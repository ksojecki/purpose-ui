## MODIFIED Requirements

### Requirement: Tactile communicates depth through existing components

Tactile SHALL use the existing component props, semantic states and layout. Its surfaces SHALL remain matte and preserve the existing focus, text contrast and control boundary requirements. Depth SHALL be visible in both schemes.

#### Scenario: A user interacts with actions and fields

- **WHEN** Button and IconButton render in Tactile
- **THEN** a short shadow and a narrow upper highlight raise enabled filled actions
- **AND** the dark scheme uses a more subdued highlight than the light scheme
- **AND** hovering an enabled filled action that is not pressed raises its shadow without moving it
- **AND** pressing an enabled action flattens the depth without shifting layout
- **AND** disabled actions keep their disabled appearance and behaviour
- **WHEN** Input and Select render
- **THEN** they appear shallow and recessed with a readable boundary and visible keyboard focus
- **AND** Switch and SegmentedControl show recessed tracks with a distinguishable checked or selected state

#### Scenario: Panels and overlays render

- **WHEN** framed Card and DataTable render
- **THEN** depth is visible at the panel outline and thin rules separate table rows
- **AND** the DataTable frame uses the box radius
- **AND** in the dark scheme a faint light rim separates the panel from the page
- **AND** Dropdown and ModalWindow use stronger elevation than the surrounding panels

#### Scenario: Navigation and the page heading render

- **WHEN** Navbar renders with `plain`, `light` or `strong`
- **THEN** it spans its existing full width, uses a thin top highlight and casts a short shadow below its lower edge
- **AND** the current tab looks recessed in both schemes and other links stay flat
- **AND** navbar palette selection and current-link semantics continue to work
- **AND** PageHeader keeps a flat background and its main filled action takes the raised treatment
- **AND** both headers retain their height and layout when switching styles

#### Scenario: Default ignores the hover token

- **WHEN** a Default theme renders a filled action on hover
- **THEN** its shadow matches the pre-change Default hover
