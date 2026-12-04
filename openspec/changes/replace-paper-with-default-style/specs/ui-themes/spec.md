## ADDED Requirements

### Requirement: Shared stylesheet draws the default style

`theme.css` SHALL draw one style, called default, on top of any palette, built-in or generated, using only palette tokens for colour. The page background SHALL be `base-100`. Cards, menus and table rows SHALL be separated by hairlines rather than grey canvas bands, and the navbar SHALL have no texture image.

#### Scenario: Flat canvas

- **WHEN** a page imports `theme.css` and `themes/generic.css`
- **THEN** the computed background of `<body>` equals `--color-base-100`

#### Scenario: Plain navbar

- **WHEN** a `Navbar` renders with the default appearance
- **THEN** its computed `background-image` is `none`

#### Scenario: Any palette

- **WHEN** a generated palette is imported in place of `generic`
- **THEN** components render in the generated colours with the same shapes and depth

### Requirement: Shared stylesheet bundles Inter

`theme.css` SHALL load a bundled variable Inter font with its licence and use it for the root font family, falling back to the system sans-serif stack. The package SHALL no longer ship Karla.

#### Scenario: Font in use

- **WHEN** a page imports `theme.css`
- **THEN** the root computed `font-family` starts with `Inter` and the font file loads from the package's `assets/fonts/`

### Requirement: Fields show focus with a border and halo

A focused `.input`, `.select` or `.textarea` SHALL show a border in the primary ink and a halo of the primary colour around it, with no offset outline. Buttons, links and other focusable elements SHALL keep a visible outline of at least 2px.

#### Scenario: Focused input

- **WHEN** the user moves keyboard focus into an `Input`
- **THEN** the field's border colour is the primary ink, it has a halo, and no second ring is drawn around the inner `<input>`

#### Scenario: Focused button

- **WHEN** the user tabs to a `Button`
- **THEN** it shows an outline at least 2px wide that reaches 3:1 against `base-100`

### Requirement: Default style keeps required boundaries at 3:1

In every built-in palette, light and dark, the resting border of fields and choice controls, the focus indicator and the boundary of a soft alert's role border against `base-100` SHALL be measured, and field borders and focus indicators SHALL reach at least 3:1. Hairlines that only separate content SHALL NOT be required to reach 3:1.

#### Scenario: Field border in dark

- **WHEN** an `Input` renders in `generic-dark`
- **THEN** its resting border reaches at least 3:1 against `base-100`

### Requirement: Generated depth tokens match the default style

Generated themes and the built-in palettes SHALL set `--paper-shadow`, `--elevation-1`, `--elevation-2`, `--elevation-3` and `--surface-highlight` to the default style's values: soft, low-opacity shadows and a transparent surface highlight. The token names SHALL stay the same.

#### Scenario: Generated and built-in agree

- **WHEN** a config is generated and compared with `themes/generic.css`
- **THEN** both light themes have the same `--paper-shadow`, `--elevation-*` and `--surface-highlight` values, and so do both dark themes

#### Scenario: Old overrides still valid

- **WHEN** a config has `overrides.light["paper-shadow"]`
- **THEN** it is accepted and used verbatim
