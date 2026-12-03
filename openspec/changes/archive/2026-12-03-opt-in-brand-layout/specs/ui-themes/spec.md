## MODIFIED Requirements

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

## ADDED Requirements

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
