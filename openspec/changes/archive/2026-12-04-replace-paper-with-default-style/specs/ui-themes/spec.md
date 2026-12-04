## ADDED Requirements

### Requirement: Shared stylesheet draws the default style

`theme.css` SHALL draw one style, called default, on top of any palette, built-in or generated, using only palette tokens for colour. The page background SHALL be `base-100`, and the navbar SHALL have no texture image.

#### Scenario: Flat canvas

- **WHEN** a page imports `theme.css` and `themes/generic.css`
- **THEN** the computed background of `<body>` equals `--color-base-100`

#### Scenario: Plain navbar

- **WHEN** a `Navbar` renders with the default appearance
- **THEN** its computed `background-image` is `none`

#### Scenario: Any palette

- **WHEN** a generated palette is imported in place of `generic`
- **THEN** components render in the generated colours with the same shapes and depth

### Requirement: Framed surfaces share the hairline

`theme.css` SHALL define `--hairline` on every theme scope. Cards, framed `Section` and `PageHeader`, boxed `Metric`, `Popover`, `Dropdown`, the `Combobox` list, `Disclosure`, `BottomSheet`, `ConsentBanner`, `SideNav`, `StepList` dividers, `EmptyState`, table rows and menus SHALL draw their separating edges with it. Hairlines only separate content and SHALL NOT be required to reach 3:1.

#### Scenario: Card and framed section agree

- **WHEN** a `Card` and a `Section appearance="framed"` render on the same page
- **THEN** both borders compute to the same colour

### Requirement: Shared stylesheet bundles Inter

`theme.css` SHALL load a bundled variable Inter font, covering Latin and Latin Extended, with its licence, and use it for the root font family, falling back to the system sans-serif stack. The package SHALL no longer ship Karla.

#### Scenario: Font in use

- **WHEN** a page imports `theme.css`
- **THEN** the root computed `font-family` starts with `Inter` and the font file loads from the package's `assets/fonts/`

### Requirement: Focus keeps a 3px outline

Focusable elements SHALL show a 3px outline in `--focus-ring-color` with a 2px offset, reaching 3:1 against `base-100`. A focused `.input`, `.select` or `.textarea` SHALL draw that outline around the field once and also switch its border to the primary ink. Inside the navbar, outside popovers, the outline SHALL use `--navbar-content` and reach 3:1 on `--navbar-bg`.

#### Scenario: Focused input

- **WHEN** the user moves keyboard focus into an `Input`
- **THEN** the field has one 3px outline, no second ring around the inner `<input>`, and a primary-ink border

#### Scenario: Navbar in a brand palette

- **WHEN** a link in the navbar receives focus in `budget`, `traffic` or `roadsign`
- **THEN** its outline is `--navbar-content` and reaches 3:1 on `--navbar-bg`

### Requirement: Selected states keep 3:1

A pressed default-tone button (`aria-pressed="true"`), including the selected option of `SegmentedControl`, SHALL have a border in `--control-border` that reaches 3:1 against its track and `base-100`. Field and choice-control borders SHALL keep `--control-border`.

#### Scenario: Segmented control

- **WHEN** a `SegmentedControl` renders in `generic-dark`
- **THEN** the selected option's border reaches 3:1 against the track

### Requirement: Generated depth tokens match the default style

Generated themes and the built-in palettes SHALL set `--paper-shadow`, `--elevation-1`, `--elevation-2`, `--elevation-3` and `--surface-highlight` to the default style's values: soft, low-opacity shadows and a transparent surface highlight. The token names SHALL stay the same.

#### Scenario: Generated and built-in agree

- **WHEN** a config is generated and compared with `themes/generic.css`
- **THEN** both light themes have the same `--paper-shadow`, `--elevation-*` and `--surface-highlight` values, and so do both dark themes

#### Scenario: Old overrides still valid

- **WHEN** a config has `overrides.light["paper-shadow"]`
- **THEN** it is accepted and used verbatim

### Requirement: Plain navbar matches the page

With `navbar: "plain"`, `--navbar-bg` SHALL equal `--color-base-100` and `--navbar-content` SHALL equal `--color-base-content` in each scheme, and `navbarColor` SHALL NOT change them. Every navbar SHALL draw its bottom edge with `--hairline`, and SHALL have no texture.

#### Scenario: Plain in both schemes

- **WHEN** a config with `navbar: "plain"` and `navbarColor: "primary"` is generated
- **THEN** in light and dark `--navbar-bg` equals `--color-base-100` and `--navbar-content` equals `--color-base-content`

#### Scenario: Built-in generic

- **WHEN** a page uses `themes/generic.css`, light or dark
- **THEN** the `Navbar` background equals the page background

### Requirement: Navbar contrast ignores the removed texture

The contrast report SHALL measure `navbar-content` on `navbar-bg` and on the current-link pill only, with no paper texture layers.

#### Scenario: Report pairs

- **WHEN** any config is generated
- **THEN** the report has exactly two navbar pairs per scheme: content on the bar and content on the current-link pill

## MODIFIED Requirements

### Requirement: Navbar follows neutral

A `light` or `strong` navbar SHALL by default take neutral's hue in `--navbar-bg` and `--navbar-content`. Navbar chroma SHALL then rise with `tint` from 0.03 to 0.07, and SHALL stay within 3.5 times neutral's chroma, so a grey neutral gives a grey navbar. A `light` navbar background SHALL take half that chroma. Focused controls on the navbar, outside popovers, SHALL be outlined in `--navbar-content`. Their pair SHALL meet the contrast target.

#### Scenario: Grey neutral

- **WHEN** neutral is pinned to `#808080` and the navbar is `strong`
- **THEN** `--navbar-bg` has OKLCH chroma below 0.005

#### Scenario: Neutral differs from primary

- **WHEN** primary's hue is 220°, neutral is pinned at hue 40° and the navbar is `strong`
- **THEN** `--navbar-bg` has a hue within 3° of 40°

### Requirement: Config chooses a strong or light navbar

The config SHALL accept an optional `navbar`: `plain` (default), `light` or `strong`; any other value is an issue at `navbar`. `plain` uses the page colours. `strong` is dark. `light` is lighter than base-200 with dark content in the light scheme, and lighter than base-100 in the dark scheme. Every style SHALL meet the contrast target.

#### Scenario: Default navbar

- **WHEN** a config has no `navbar`
- **THEN** the generated navbar is plain

#### Scenario: Light navbar

- **WHEN** a config with `navbar: "light"` is generated with target AA
- **THEN** the light `--navbar-bg` has OKLCH lightness above 0.9, `--navbar-content` is darker than it, and the `navbar-content on navbar-bg` pair passes in both schemes

#### Scenario: Unknown navbar style

- **WHEN** a config has `navbar: "brand"`
- **THEN** parsing fails with an issue at `navbar`
