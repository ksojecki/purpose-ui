# ui-themes Specification

## Purpose

Defines how `@ksojecki/purpose-ui` themes are configured, generated and checked: the JSON theme config, the light and dark daisyUI themes it produces, their contrast guarantees and the `purpose-ui-theme` CLI.

## Requirements

### Requirement: Theme config is a versioned JSON document

A theme config SHALL be a JSON object with `version: 1`, a `name` (lowercase letters, digits and hyphens, not ending in `-dark`) and the seeds `colors.primary`, `secondary`, `accent` and `neutral` as hex colours; a config with `harmony` MAY omit any seed. Optional fields are `harmony`, the status colours, `contrast` (`AA` by default, or `AAA`), `tint` (an integer from 0 to 100, 25 by default), `shape` and `overrides`. The package SHALL ship a JSON Schema that accepts exactly these documents.

#### Scenario: Minimal config

- **WHEN** a config has only `version`, `name: "acme"` and the four required colours
- **THEN** it is accepted, with the default status colours, contrast target `AA`, tint 25 and the default shape

#### Scenario: Schema matches the parser

- **WHEN** a config is validated against the shipped JSON Schema and parsed by the generator
- **THEN** both accept it or both reject it

#### Scenario: Tint out of range

- **WHEN** a config has `"tint": 140`
- **THEN** parsing fails with an issue at `tint`, and the JSON Schema rejects it too

### Requirement: Invalid config is rejected with a located message

The generator SHALL reject a config that does not match the format. The error SHALL name the JSON path of every invalid field and say what is expected there. It SHALL produce no CSS.

#### Scenario: Bad colour

- **WHEN** `colors.primary` is `"teal"`
- **THEN** generation fails with an error naming `colors.primary` and saying a hex colour such as `#2f6b7a` is expected

#### Scenario: Unknown version

- **WHEN** `version` is `2`
- **THEN** generation fails with an error saying that this package version supports config version `1`

### Requirement: A config produces a light and a dark theme

The generator SHALL produce two daisyUI themes, `<name>` (light, `color-scheme: light`, `prefersdark: false`) and `<name>-dark` (dark, `color-scheme: dark`, `prefersdark: true`). Each theme SHALL define every token that the built-in `themes/*.css` palettes define, so components render without fallbacks.

#### Scenario: Token parity with built-in palettes

- **WHEN** a valid config is generated
- **THEN** each of its two themes defines the same set of custom properties as the matching `generic` or `generic-dark` block in `themes/generic.css`

#### Scenario: Drop-in CSS

- **WHEN** the generated CSS is imported after `@plugin 'daisyui' { themes: false; }` and `@ksojecki/purpose-ui/theme.css`
- **THEN** `<html data-theme="acme">` and `<html data-theme="acme-dark">` render components in the generated colours, and with no `data-theme` the OS colour scheme picks one

### Requirement: Generated colours keep the seed's hue

Each generated role colour SHALL keep the OKLCH hue of its seed within 3 degrees, unless the seed's chroma is below 0.02, which makes its hue meaningless. Only lightness and chroma change to meet contrast and to fit the sRGB gamut.

#### Scenario: Primary hue held in dark

- **WHEN** `colors.primary` is `#2f6b7a`
- **THEN** both the light and the dark `--color-primary` are within 3 degrees of that colour's OKLCH hue

### Requirement: Generated text pairs meet the contrast target

For each theme, every text pair SHALL reach 4.5:1 for `AA` or 7:1 for `AAA`, measured as the WCAG 2 contrast ratio of the final sRGB values. Text pairs are each role colour with its `-content` colour, `base-content` on `base-100`, `base-200` and `base-300`, and `--ink-muted` on `base-100` and `base-200`.

#### Scenario: Low-contrast seed is adjusted

- **WHEN** `colors.warning` is `#f5d76e` (light yellow) and the target is `AA`
- **THEN** the light theme's `warning` and `warning-content` pair is at least 4.5:1

#### Scenario: AAA target

- **WHEN** `contrast` is `AAA`
- **THEN** every text pair in both themes is at least 7:1

### Requirement: Generated boundaries meet 3:1

For each theme and either target, `--control-border` on `base-100` and the focus ring (70% primary over `base-100`) on `base-100` SHALL reach at least 3:1.

#### Scenario: Light primary seed

- **WHEN** `colors.primary` is `#9fd3e0`
- **THEN** the light theme's focus ring is at least 3:1 on `base-100`

### Requirement: Overrides are applied verbatim and reported

`overrides.light` and `overrides.dark` SHALL map token names (without the `--` prefix, such as `color-primary` or `navbar-bg`) to CSS values. The generator SHALL use each override in place of the derived value for that scheme without adjusting it. Overrides SHALL name only generated tokens. The contrast report SHALL include every pair an override takes part in.

#### Scenario: Pinned navbar colour

- **WHEN** `overrides.light["navbar-bg"]` is `#123456`
- **THEN** the light theme's `--navbar-bg` is exactly `#123456`, and the rest of the theme is unchanged

#### Scenario: Override that fails contrast

- **WHEN** `overrides.light["color-primary-content"]` makes the primary pair 2.1:1
- **THEN** the report lists that pair as failing, with its measured ratio and the 4.5:1 threshold

#### Scenario: Unknown token

- **WHEN** `overrides.dark` names `color-brand`
- **THEN** generation fails with an error naming `overrides.dark.color-brand`

### Requirement: Generation is deterministic

The same config and package version SHALL produce byte-identical CSS. The CSS SHALL start with a comment naming the generator, the package version and the theme name, and saying that the file is generated from a config and should not be edited by hand.

#### Scenario: Rebuild without changes

- **WHEN** the same config is generated twice
- **THEN** the two CSS outputs are identical

### Requirement: CLI builds CSS from a config file

The `purpose-ui-theme` executable SHALL support `build <config> -o <out.css>`, which writes the generated CSS and prints the contrast report. It SHALL exit with a non-zero status, and leave an existing output file untouched, when the config is invalid or a required pair fails, unless `--allow-contrast-failures` is passed.

#### Scenario: Successful build

- **WHEN** an app runs `npx purpose-ui-theme build purpose-ui.theme.json -o src/acme.theme.css`
- **THEN** `src/acme.theme.css` contains both themes and the command exits with status 0

#### Scenario: Invalid config

- **WHEN** the config has an invalid colour
- **THEN** the command prints the located error, exits non-zero, and does not write the output file

### Requirement: CLI checks that CSS is current

`purpose-ui-theme check <config> -o <out.css>` SHALL exit with status 0 only when the output file exists, equals what `build` would write, and every required pair passes. It SHALL NOT write any file.

#### Scenario: Stale CSS in CI

- **WHEN** the config was edited but the CSS was not rebuilt
- **THEN** `check` exits non-zero and says that the output is out of date and to run `build`

### Requirement: CLI writes a starter config

`purpose-ui-theme init [file]` SHALL write a valid config, by default `purpose-ui.theme.json`, with the `$schema` URL and the `generic` palette's seed colours. It SHALL refuse to overwrite an existing file.

#### Scenario: Starter config

- **WHEN** an app runs `npx purpose-ui-theme init` in a directory without `purpose-ui.theme.json`
- **THEN** the file is created and `purpose-ui-theme build` accepts it

### Requirement: Theme config can derive seeds from a colour harmony

A theme config SHALL accept an optional `harmony` object with a `base` hex colour and a `scheme`: `monochromatic`, `analogous`, `complementary`, `split-complementary`, `triadic` or `tetradic`. When `harmony` is present, `colors` and each of its seeds SHALL be optional; a seed given in `colors` SHALL be used as is, and a missing seed SHALL be derived from the harmony.

#### Scenario: Harmony only

- **WHEN** a config has `"harmony": { "base": "#2f6b7a", "scheme": "triadic" }` and no `colors`
- **THEN** it parses, and the generated themes have primary, secondary, accent and neutral seeds derived from `#2f6b7a`

#### Scenario: Pinned seed wins

- **WHEN** a config has a harmony and `"colors": { "accent": "#a65f33" }`
- **THEN** the accent seed is `#a65f33` and the other seeds come from the harmony

#### Scenario: Neither harmony nor colours

- **WHEN** a config has no `harmony` and no `colors.primary`
- **THEN** parsing fails with an issue at `colors.primary`

#### Scenario: Unknown scheme

- **WHEN** `harmony.scheme` is `"pentadic"`
- **THEN** parsing fails with an issue at `harmony.scheme` that lists the allowed schemes

### Requirement: Harmony schemes follow colour-theory hue relations

Derived seeds SHALL set hue in OKLCH from the base. Primary SHALL be the base; secondary and accent SHALL be offset from the base hue by: monochromatic 0° and 0°, analogous +30° and −30°, complementary 0° and +180°, split-complementary +150° and +210°, triadic +120° and +240°, tetradic +90° and +180°. Lightness and chroma follow "Harmony seeds have their own character".

#### Scenario: Triadic hues

- **WHEN** `harmonySeeds('#2f6b7a', 'triadic')` is called
- **THEN** secondary's hue is primary's +120° and accent's +240°, each within 3°

#### Scenario: Grey base

- **WHEN** the base colour is achromatic, such as `#808080`
- **THEN** every derived seed is achromatic and generation still meets the contrast target

#### Scenario: Schema and parser agree

- **WHEN** the schema fixture table gains valid and invalid `harmony` cases
- **THEN** the JSON Schema and the parser accept and reject the same cases

### Requirement: Harmony seeds stay distinct and in tint

Where both hue offsets are 0°, secondary and accent SHALL differ from primary and from each other by at least 0.1 in OKLCH lightness. Neutral SHALL be a tint of the base hue with chroma no higher than the base's.

#### Scenario: White monochromatic base

- **WHEN** `harmonySeeds('#ffffff', 'monochromatic')` is called
- **THEN** secondary and accent are greys at least 0.1 apart in lightness from primary and from each other

### Requirement: Harmony seeds have their own character

Outside the monochromatic scheme, a derived secondary SHALL have 0.7 times the base chroma (0.5 for complementary) and 0.06 more OKLCH lightness, clamped to 0.15–0.9. A derived accent SHALL have 1.25 times the base chroma, capped at 0.3 and at the sRGB gamut, at the base lightness. Pinned seeds SHALL be used as given.

#### Scenario: Analogous starter

- **WHEN** `harmonySeeds('#2f6b7a', 'analogous')` is called
- **THEN** secondary is lighter and less chromatic than primary, and accent is more chromatic than primary

#### Scenario: Gamut edge

- **WHEN** the base is `#ff0066`
- **THEN** the accent stays in sRGB with its hue within 3° of the offset hue

### Requirement: Dark role fills follow the seed's lightness

In the dark scheme each role fill except neutral SHALL start its contrast search at OKLCH lightness `0.62 + 0.25 × seed lightness`, capped at 0.85. Neutral, whose seed is dark to tint light surfaces, SHALL keep a fixed start of 0.75. The contrast rules still decide the final value.

#### Scenario: Lighter seed, lighter dark fill

- **WHEN** two configs differ only in primary lightness, 0.40 and 0.70, both passing contrast at the start value
- **THEN** the dark `--color-primary` of the second is lighter than that of the first

### Requirement: Tint sets how far surfaces take neutral's hue

The chroma of `--color-base-100`, `-200` and `-300`, `--paper-dark` and `--paper-border` SHALL rise with `tint`: none at 0, up to 0.045 for base-100 at 100, with base-200 and base-300 slightly higher. Surfaces SHALL use neutral's hue. Text tokens on these surfaces SHALL keep the contrast target at every tint.

#### Scenario: No tint

- **WHEN** `tint` is 0
- **THEN** every base and paper token has OKLCH chroma below 0.002

#### Scenario: Full tint

- **WHEN** `tint` is 100 and neutral's hue is 30°
- **THEN** `--color-base-300` has chroma of at least 0.04 at a hue within 3° of 30° (lighter surfaces may hold less, at the sRGB gamut edge), and every report pair still passes

#### Scenario: Default matches today

- **WHEN** a config without `tint` is generated
- **THEN** base-100 chroma is no higher than 0.012

### Requirement: Navbar follows neutral

A `light` or `strong` navbar SHALL by default take neutral's hue in `--navbar-bg` and `--navbar-content`. Navbar chroma SHALL then rise with `tint` from 0.03 to 0.07, and SHALL stay within 3.5 times neutral's chroma, so a grey neutral gives a grey navbar. A `light` navbar background SHALL take half that chroma. Focused controls on the navbar, outside popovers, SHALL be outlined in `--navbar-content`. Their pair SHALL meet the contrast target.

#### Scenario: Grey neutral

- **WHEN** neutral is pinned to `#808080` and the navbar is `strong`
- **THEN** `--navbar-bg` has OKLCH chroma below 0.005

#### Scenario: Neutral differs from primary

- **WHEN** primary's hue is 220°, neutral is pinned at hue 40° and the navbar is `strong`
- **THEN** `--navbar-bg` has a hue within 3° of 40°

### Requirement: Generated themes include the role tokens

Generated themes SHALL define the soft, ink, chart and highlight tokens described in `ui-colour-roles`, and the contrast report SHALL list each ink pair and each chart content pair for both schemes. Pairs on a mixed background (soft tokens, the highlight) SHALL be measured on the unrounded mix, with shares followed through `var()` aliases; a share that is not a plain percentage fails. A highlight identical to base-100 fails, since the selection would not show.

#### Scenario: Report lists ink pairs

- **WHEN** a config is generated with target AA
- **THEN** the report has an entry for `color-accent-ink` on `color-base-100` in light and in dark, with its ratio and a pass or fail result

#### Scenario: Selected text on the highlight

- **WHEN** a config with a white harmony base is generated with target AAA
- **THEN** the report has `base-content on highlight` for both schemes, and the generated highlight share is low enough that it passes

#### Scenario: Highlight with an overridden colour

- **WHEN** `overrides.dark` sets `color-base-content` and leaves `highlight-share` unset
- **THEN** the dark highlight share is sized against the overridden base-content, and an overridden `highlight-share` is kept as given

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

### Requirement: Navbar can take primary or secondary

A config MAY set `navbarColor` to `neutral`, `primary` or `secondary`; any other value SHALL be a config issue. With `primary` or `secondary`, navbar chroma SHALL be the seed's chroma raised to at least 0.09 and capped at 0.12, except that a seed below 0.02 SHALL keep its own chroma.

#### Scenario: Primary navbar

- **WHEN** primary is `#c2410c` and `navbarColor` is `primary`
- **THEN** `--navbar-bg` has a hue within 8° of primary's in light and dark, with more chroma than the neutral navbar

#### Scenario: Starter palette

- **WHEN** the seeds come from base `#2f6b7a` with the analogous harmony and `navbarColor` is `primary`
- **THEN** `--navbar-bg` differs from the neutral navbar by more than 0.1 in OKLCH lightness and chroma

#### Scenario: Unknown navbar colour

- **WHEN** `navbarColor` is `accent`
- **THEN** parsing reports `navbarColor: Expected "neutral", "primary" or "secondary".`

### Requirement: Role navbars keep the seed's lightness where they can

With `navbarColor` set to `primary` or `secondary`, a `strong` navbar SHALL start at the seed's lightness (light mode, at most 0.55) or 0.12 below it (dark mode, at most 0.42) and darken until the navbar text meets the contrast target. A `light` navbar SHALL sit at L 0.92 in light mode with 60% of the chroma.

#### Scenario: Mid-tone primary

- **WHEN** primary is `#2f6b7a` and the navbar is strong at AA
- **THEN** the light-mode `--navbar-bg` is lighter than the neutral navbar and its text reaches 4.5:1

### Requirement: Heading colour sets the heading tokens

A config MAY set `headingColor` to `neutral`, `primary` or `secondary`; any other value SHALL be a config issue. With `primary` or `secondary`, both schemes SHALL set `--heading-ink` and `--nav-marker` to `var(--color-<role>-ink)`. With `neutral` or no value they SHALL be left out.

#### Scenario: Secondary headings

- **WHEN** `headingColor` is `secondary`
- **THEN** light and dark set `--heading-ink: var(--color-secondary-ink)` and `--nav-marker: var(--color-secondary-ink)`

### Requirement: Navbar current link meets the contrast target

The contrast report SHALL include `navbar-content` on the current-link pill, which is 16% `navbar-content` mixed over `navbar-bg` in sRGB. Generated navbars SHALL pass it in both schemes.

#### Scenario: Grey primary navbar

- **WHEN** primary is `#777777`, `navbarColor` is `primary`, the navbar is strong and the target is AA
- **THEN** the current-link pair passes in light and dark

### Requirement: Heading tokens are measured

When a theme sets `--heading-ink`, the report SHALL measure it on base-100 and base-200 at the text target. When it sets `--nav-marker`, the report SHALL measure it on base-100 at 3:1. Aliases SHALL be followed to the final colour.

#### Scenario: Unreadable override

- **WHEN** a light override sets `heading-ink` to `#ffffff`
- **THEN** `heading-ink on base-100` and `heading-ink on base-200` fail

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

Generated Default themes and the built-in palettes SHALL set `--paper-shadow`, `--elevation-1`, `--elevation-2`, `--elevation-3` and `--surface-highlight` to the default style's values: soft, low-opacity shadows and a transparent surface highlight. The token names SHALL stay the same.

#### Scenario: Generated and built-in agree

- **WHEN** a Default config is generated and compared with `themes/generic.css`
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

### Requirement: Tactile Range is a knob on a groove

In Tactile, Range SHALL draw a narrow recessed groove that holds the fill and a raised round knob that stands above it. In Default, Range SHALL keep daisyUI's shape. Keyboard and pointer behaviour SHALL stay those of the native range input.

#### Scenario: Tactile slider

- **WHEN** a Range with value 40 between 0 and 100 renders in a Tactile theme
- **THEN** the fill ends at the centre of the knob
- **AND** the knob is taller than the groove, raised, and its boundary reaches 3:1 against the page
- **AND** the groove looks recessed in light and dark

#### Scenario: Default slider

- **WHEN** the same Range renders in a Default theme
- **THEN** it keeps daisyUI's thumb-height fill and ring thumb

#### Scenario: Right-to-left

- **WHEN** a Range renders in a right-to-left context in Tactile
- **THEN** the fill grows from the right edge

### Requirement: The range-knob token switches the Range shape

Tactile SHALL set the `range-knob` theme token to `1`. An unset value or `0` SHALL give the Default Range shape, and the token SHALL accept per-scheme overrides.

#### Scenario: Override

- **WHEN** a Tactile config sets `overrides.light["range-knob"]` to `0`
- **THEN** the light scheme Range keeps the Default shape and the dark scheme keeps the knob

### Requirement: Overlays carry a short top sheen

Floating surfaces SHALL draw a 1px highlight on their top edge and a sheen that fades out within the top 2.5rem, at under half the strength of `--surface-highlight`. Below that the surface SHALL be flat.

#### Scenario: Long menu in dark Tactile

- **WHEN** a Dropdown with a long menu opens in a dark Tactile theme
- **THEN** the lower part of the panel has the same colour as the upper part below the first 2.5rem

### Requirement: Tactile choice thumbs are light caps

With `choice-cap` set to `1`, as Tactile sets it, the Switch and Range knobs SHALL be light caps in both schemes, the Switch track SHALL carry the on and off state, and the selected SegmentedControl option SHALL take the Tactile highlight and sit lighter than its track in dark. With the token unset, these controls SHALL look as in Default.

#### Scenario: Switch in dark Tactile

- **WHEN** a Switch renders off and then on in a dark Tactile theme
- **THEN** the knob is a light cap with a `--control-border` ring in both states, the off track is `base-200` and the on track is the role colour

#### Scenario: Selected segment in dark Tactile

- **WHEN** a SegmentedControl renders in a dark Tactile theme
- **THEN** the selected option is lighter than its track and its label still meets the text contrast target

#### Scenario: Default switch

- **WHEN** the same Switch renders in a Default theme
- **THEN** it keeps daisyUI's knob in the role colour

#### Scenario: Override

- **WHEN** a Tactile config sets `overrides.dark["choice-cap"]` to `0`
- **THEN** the dark scheme keeps the Default switch and segment colours

### Requirement: Programmatic focus targets draw no ring

Elements with `tabindex="-1"`, which take focus from scripts or skip links and are not in the Tab order, SHALL NOT draw the 3px focus outline. Every element in the Tab order SHALL keep it.

#### Scenario: Page container after an in-page link

- **WHEN** a link to `#content` moves focus to a `tabindex="-1"` page container
- **THEN** no outline is drawn around the container

### Requirement: Tactile-only shapes fall back to daisyUI

A look that only Tactile has SHALL be switched by a depth token that Default leaves unset. With the token unset, every property the look changes SHALL resolve to daisyUI's own declaration for the installed daisyUI version, not to a copy of it in `theme.css`.

#### Scenario: Older daisyUI in the peer range

- **WHEN** a consumer installs the lowest daisyUI version the package accepts and uses a Default theme
- **THEN** controls with a Tactile-only shape render as that daisyUI version draws them

#### Scenario: Raw daisyUI class in an app

- **WHEN** an app writes a daisyUI class such as `range` without the component
- **THEN** it keeps daisyUI's look in Default and in Tactile

### Requirement: Shared stylesheet defines entry and exit motion

`theme.css` SHALL define `--motion-ease-exit` next to the existing duration tokens and `--motion-ease`, and the utilities `animate-fade-in`, `animate-slide-up`, `animate-scale-in`, `animate-pop-in`, `animate-toast-out`, `animate-drawer-start` and `animate-drawer-end`, each built from those tokens. Under `prefers-reduced-motion: reduce` every `animate-*` utility and every component transition listed below SHALL stop.

#### Scenario: Reduced motion

- **WHEN** the user prefers reduced motion and opens a Popover, a Drawer and a Combobox list
- **THEN** each appears in its final state without movement

### Requirement: Components animate their entry and exit

Popover, Dropdown and the desktop NavMenu panels SHALL fade and grow from 98% when they open and reverse when they close. The Combobox list SHALL pop in and close at once. The selected Tabs panel and the expanded BottomSheet body SHALL fade in each time they are shown. ConsentBanner SHALL slide up, ConfirmDeletePanel SHALL fade in, and CopyButton SHALL pop in its result icon.

#### Scenario: Tab switch

- **WHEN** the user selects another tab
- **THEN** its panel fades in

#### Scenario: Combobox choice

- **WHEN** the user chooses an option
- **THEN** the list is removed in the same frame
