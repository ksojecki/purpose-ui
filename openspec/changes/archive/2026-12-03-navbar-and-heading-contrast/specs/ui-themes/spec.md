## ADDED Requirements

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
