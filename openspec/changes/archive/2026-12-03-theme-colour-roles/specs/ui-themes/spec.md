# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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

`--navbar-bg` and `--navbar-content` SHALL take neutral's hue. Navbar chroma SHALL rise with `tint` from 0.03 to 0.07, and SHALL stay within 3.5 times neutral's chroma, so a grey neutral gives a grey navbar. Their pair SHALL meet the contrast target.

#### Scenario: Grey neutral

- **WHEN** neutral is pinned to `#808080`
- **THEN** `--navbar-bg` has OKLCH chroma below 0.005

#### Scenario: Neutral differs from primary

- **WHEN** primary's hue is 220° and neutral is pinned at hue 40°
- **THEN** `--navbar-bg` has a hue within 3° of 40°

### Requirement: Generated themes include the role tokens

Generated themes SHALL define the soft, ink, chart and highlight tokens described in `ui-colour-roles`, and the contrast report SHALL list each ink pair and each chart content pair for both schemes.

#### Scenario: Report lists ink pairs

- **WHEN** a config is generated with target AA
- **THEN** the report has an entry for `color-accent-ink` on `color-base-100` in light and in dark, with its ratio and a pass or fail result
