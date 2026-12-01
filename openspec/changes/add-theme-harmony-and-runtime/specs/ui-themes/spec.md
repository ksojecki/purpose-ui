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

Derived seeds SHALL keep the base colour's lightness and chroma and set hue in OKLCH. Primary SHALL be the base; secondary and accent SHALL be offset from the base hue by: monochromatic 0° and 0°, analogous +30° and −30°, complementary 0° and +180°, split-complementary +150° and +210°, triadic +120° and +240°, tetradic +90° and +180°. Where both offsets are 0°, secondary SHALL be lighter and accent darker than primary. Neutral SHALL be a low-chroma tint of the base hue.

#### Scenario: Triadic hues

- **WHEN** `harmonySeeds('#2f6b7a', 'triadic')` is called
- **THEN** secondary's hue is primary's +120° and accent's +240°, each within 3°

#### Scenario: Grey base

- **WHEN** the base colour is achromatic, such as `#808080`
- **THEN** every derived seed is achromatic and generation still meets the contrast target

#### Scenario: Schema and parser agree

- **WHEN** the schema fixture table gains valid and invalid `harmony` cases
- **THEN** the JSON Schema and the parser accept and reject the same cases
