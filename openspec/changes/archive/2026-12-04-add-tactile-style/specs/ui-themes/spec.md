## ADDED Requirements

### Requirement: Theme style is independent of palette and scheme

The version 1 theme config SHALL accept optional `style` values `default` and `tactile`. Both values SHALL accept the same palette, harmony, tint, contrast, navbar, navbar colour, heading colour, shape and override options. The selected style SHALL apply to both generated schemes.

#### Scenario: An existing config omits style

- **WHEN** the generator builds an existing valid config with the style omitted or explicitly set to `default`
- **THEN** the generated CSS matches the pre-change output byte for byte

#### Scenario: A config names an unsupported style

- **WHEN** the config supplies a value outside the supported enum
- **THEN** the schema and runtime validator reject the config at `style`

#### Scenario: A custom palette uses Tactile

- **WHEN** a valid custom palette selects Tactile with distinct `overrides.light` and `overrides.dark`
- **THEN** each scheme uses its own overrides after style defaults
- **AND** the contrast report evaluates the final measurable token pairs
- **AND** any new style token accepts overrides in both styles

### Requirement: Tactile communicates depth through existing components

Tactile SHALL use the existing component props, semantic states and layout. Its surfaces SHALL remain matte and preserve the existing focus, text contrast and control boundary requirements.

#### Scenario: A user interacts with actions and fields

- **WHEN** Button and IconButton render in Tactile
- **THEN** a short shadow and a narrow upper highlight raise enabled filled actions
- **AND** the dark scheme uses a more subdued highlight than the light scheme
- **AND** pressing an enabled action flattens the depth without shifting layout
- **AND** disabled actions keep their disabled appearance and behaviour
- **WHEN** Input and Select render
- **THEN** they appear shallow and recessed with a readable boundary and visible keyboard focus
- **AND** Switch and SegmentedControl show recessed tracks with a distinguishable checked or selected state

#### Scenario: Panels and overlays render

- **WHEN** framed Card and DataTable render
- **THEN** depth is visible at the panel outline and thin rules separate table rows
- **AND** Dropdown and ModalWindow use stronger elevation than the surrounding panels

#### Scenario: Navigation and the page heading render

- **WHEN** Navbar renders with `plain`, `light` or `strong`
- **THEN** it spans its existing full width, uses a thin top highlight and casts a short shadow below its lower edge
- **AND** the current tab looks recessed and other links stay flat
- **AND** navbar palette selection and current-link semantics continue to work
- **AND** PageHeader keeps a flat background and its main filled action takes the raised treatment
- **AND** both headers retain their height and layout when switching styles

## MODIFIED Requirements

### Requirement: Shared stylesheet draws the default style

`theme.css` SHALL draw the Default style on top of any palette, built-in or generated, using only palette tokens for colour. The page background SHALL be `base-100`, and the navbar SHALL have no texture image.

#### Scenario: Flat canvas

- **WHEN** a page imports `theme.css` and `themes/generic.css`
- **THEN** the computed background of `<body>` equals `--color-base-100`

#### Scenario: Plain navbar

- **WHEN** a `Navbar` renders with the default appearance
- **THEN** its computed `background-image` is `none`

#### Scenario: Any palette

- **WHEN** a generated Default palette is imported in place of `generic`
- **THEN** components render in the generated colours with the same shapes and depth

### Requirement: Generated depth tokens match the default style

Generated Default themes and the built-in palettes SHALL set `--paper-shadow`, `--elevation-1`, `--elevation-2`, `--elevation-3` and `--surface-highlight` to the default style's values: soft, low-opacity shadows and a transparent surface highlight. The token names SHALL stay the same.

#### Scenario: Generated and built-in agree

- **WHEN** a Default config is generated and compared with `themes/generic.css`
- **THEN** both light themes have the same `--paper-shadow`, `--elevation-*` and `--surface-highlight` values, and so do both dark themes

#### Scenario: Old overrides still valid

- **WHEN** a config has `overrides.light["paper-shadow"]`
- **THEN** it is accepted and used verbatim
