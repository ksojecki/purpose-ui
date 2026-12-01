# Spec Delta

## ADDED Requirements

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

Derived seeds SHALL keep the base colour's lightness and chroma and set hue in OKLCH. Primary SHALL be the base; secondary and accent SHALL be offset from the base hue by: monochromatic 0° and 0°, analogous +30° and −30°, complementary 0° and +180°, split-complementary +150° and +210°, triadic +120° and +240°, tetradic +90° and +180°.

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

## MODIFIED Requirements

### Requirement: Theme config is a versioned JSON document

A theme config SHALL be a JSON object with `version: 1`, a `name` (lowercase letters, digits and hyphens, not ending in `-dark`) and `colors.primary`, `colors.secondary`, `colors.accent` and `colors.neutral` as CSS hex colours, except that a config with `harmony` MAY omit `colors` or any of its seeds. Optional fields are `harmony`, `colors.info`, `colors.success`, `colors.warning`, `colors.error`, `contrast` (`AA` or `AAA`, default `AA`), `shape` and `overrides`. The package SHALL ship a JSON Schema that accepts exactly these documents.

#### Scenario: Minimal config

- **WHEN** a config has only `version`, `name: "acme"` and the four required colours
- **THEN** it is accepted, with the default status colours, contrast target `AA` and the default shape

#### Scenario: Schema matches the parser

- **WHEN** a config is validated against the shipped JSON Schema and parsed by the generator
- **THEN** both accept it or both reject it
