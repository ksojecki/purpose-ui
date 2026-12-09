## ADDED Requirements

### Requirement: Navbar places links after the brand

`Navbar` SHALL place its inline links 32px after the brand link and SHALL keep `end` at the far edge of the bar. The brand link SHALL be weight 500 and the mobile menu toggle icon SHALL be 20px.

#### Scenario: Links sit next to the brand

- **WHEN** a `Navbar` with a brand, two items and an `end` control renders at 1280px
- **THEN** the first link starts 32px after the brand link and the `end` control stays at the right edge

### Requirement: Navbar marks only the current link

Links that are not the current page SHALL use muted `--navbar-content` that still meets the contrast target on `--navbar-bg`. The current link SHALL use full `--navbar-content` on a tint of it, with no border, in both appearances and both styles.

#### Scenario: Only the current link is marked

- **WHEN** the current route matches the first of two items
- **THEN** the first link has `aria-current="page"` and the tint, and the second is muted with no tint

#### Scenario: Muted links stay readable

- **WHEN** a `strong` navbar renders in the dark scheme
- **THEN** a muted link's text meets the contrast target on `--navbar-bg`
