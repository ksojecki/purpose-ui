## ADDED Requirements

### Requirement: Tactile-only shapes fall back to daisyUI

A look that only Tactile has SHALL be switched by a depth token that Default leaves unset. With the token unset, every property the look changes SHALL resolve to daisyUI's own declaration for the installed daisyUI version, not to a copy of it in `theme.css`.

#### Scenario: Older daisyUI in the peer range

- **WHEN** a consumer installs the lowest daisyUI version the package accepts and uses a Default theme
- **THEN** controls with a Tactile-only shape render as that daisyUI version draws them

#### Scenario: Raw daisyUI class in an app

- **WHEN** an app writes a daisyUI class such as `range` without the component
- **THEN** it keeps daisyUI's look in Default and in Tactile
