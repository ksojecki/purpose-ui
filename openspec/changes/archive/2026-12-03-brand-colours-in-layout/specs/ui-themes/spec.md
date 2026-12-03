## MODIFIED Requirements

### Requirement: Navbar follows neutral

By default `--navbar-bg` and `--navbar-content` SHALL take neutral's hue. Navbar chroma SHALL then rise with `tint` from 0.03 to 0.07, and SHALL stay within 3.5 times neutral's chroma, so a grey neutral gives a grey navbar. A `light` navbar background SHALL take half that chroma. Focused controls on the navbar, outside popovers, SHALL be outlined in `--navbar-content`. Their pair SHALL meet the contrast target.

#### Scenario: Grey neutral

- **WHEN** neutral is pinned to `#808080`
- **THEN** `--navbar-bg` has OKLCH chroma below 0.005

#### Scenario: Neutral differs from primary

- **WHEN** primary's hue is 220° and neutral is pinned at hue 40°
- **THEN** `--navbar-bg` has a hue within 3° of 40°

## ADDED Requirements

### Requirement: Navbar can take primary or secondary

A config MAY set `navbarColor` to `neutral`, `primary` or `secondary`; any other value SHALL be a config issue. With `primary` or `secondary` the navbar SHALL take that seed's hue at its chroma, capped at 0.12, a `light` navbar SHALL take half of it, and the navbar pair SHALL still meet the contrast target.

#### Scenario: Primary navbar

- **WHEN** primary is `#c2410c` and `navbarColor` is `primary`
- **THEN** `--navbar-bg` has a hue within 8° of primary's in light and dark, with more chroma than the neutral navbar

#### Scenario: Unknown navbar colour

- **WHEN** `navbarColor` is `accent`
- **THEN** parsing reports `navbarColor: Expected "neutral", "primary" or "secondary".`
