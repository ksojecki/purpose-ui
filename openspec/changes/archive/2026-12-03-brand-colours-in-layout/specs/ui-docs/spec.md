## MODIFIED Requirements

### Requirement: Generator controls sit in one rail

The generator SHALL show its controls in one rail beside the preview, in this order: wheel, harmony, Lightness, Vividness and Tint sliders, seed swatches, status colours, corner preset, border width, navbar style and navbar colour. The name, contrast target, contrast status and the "Use on this site" checkbox and the Share and Export actions SHALL sit in a toolbar above. The rail SHALL show no hint text under controls.

#### Scenario: All controls without tabs

- **WHEN** the page is 1440 px wide
- **THEN** every control is reachable by scrolling the rail, and no tab list is shown

#### Scenario: Use the theme on a phone

- **WHEN** the page is 390 px wide and the reader has not scrolled
- **THEN** "Use on this site" is visible in the toolbar without opening a menu

## ADDED Requirements

### Requirement: Docs section headings use secondary

Section headings (`h2`) in docs pages SHALL use `--color-secondary-ink`, so the active palette's secondary shows on every page.

#### Scenario: Secondary on a component page

- **WHEN** a custom theme with a violet secondary is in use and the reader opens a component page
- **THEN** its "Usage" heading is violet
