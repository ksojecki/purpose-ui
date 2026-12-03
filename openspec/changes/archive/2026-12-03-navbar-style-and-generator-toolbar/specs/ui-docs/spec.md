# Spec Delta

## MODIFIED Requirements

### Requirement: Generator controls sit in one rail

The generator SHALL show its controls in one rail beside the preview, in this order: wheel, harmony, Lightness, Vividness and Tint sliders, seed swatches, status colours, corner preset, border width and navbar style. The name, contrast target, contrast status and the "Use on this site", Share and Export actions SHALL sit in a toolbar above. The rail SHALL show no hint text under controls.

#### Scenario: All controls without tabs

- **WHEN** the page is 1440 px wide
- **THEN** every control is reachable by scrolling the rail, and no tab list is shown

#### Scenario: Use the theme on a phone

- **WHEN** the page is 390 px wide and the reader has not scrolled
- **THEN** "Use on this site" is visible in the toolbar without opening a menu
