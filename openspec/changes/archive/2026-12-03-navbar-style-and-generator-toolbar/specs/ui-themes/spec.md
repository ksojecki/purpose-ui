# Spec Delta

## ADDED Requirements

### Requirement: Config chooses a strong or light navbar

The config SHALL accept an optional top-level `navbar`, `strong` or `light`, default `strong`. Any other value SHALL be a config issue at path `navbar`. `strong` SHALL keep the dark navbar. `light` SHALL give the light scheme a navbar lighter than base-200 with dark content, and the dark scheme a navbar lighter than base-100. Both styles SHALL take neutral's hue and meet the contrast target.

#### Scenario: Light navbar

- **WHEN** a config with `navbar: "light"` is generated with target AA
- **THEN** the light `--navbar-bg` has OKLCH lightness above 0.9, `--navbar-content` is darker than it, and the `navbar-content on navbar-bg` pair passes in both schemes

#### Scenario: Unknown navbar style

- **WHEN** a config has `navbar: "brand"`
- **THEN** parsing fails with an issue at `navbar`
