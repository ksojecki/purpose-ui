## MODIFIED Requirements

### Requirement: Use on this site follows the generator

While "Use on this site" is checked, each valid change in the generator SHALL be saved and applied to the site within 150 ms of the last edit. The checked state SHALL be stored in the browser with what the site showed before. Clearing the checkbox SHALL restore that palette and any custom theme saved before. Removing the custom theme or picking another palette SHALL end live mode.

#### Scenario: Follow edits

- **WHEN** "Use on this site" is checked and the reader changes a seed colour
- **THEN** the site switches to the edited theme without another click

#### Scenario: Stop using it

- **WHEN** the site used a saved custom theme, the reader checks the box, edits and then clears it
- **THEN** the site returns to the custom theme saved before

#### Scenario: Come back later

- **WHEN** the reader checks the box, leaves the generator and returns
- **THEN** the box is still checked

#### Scenario: Remove while live

- **WHEN** the box is checked and the reader removes the custom theme from Export
- **THEN** the box clears and later edits do not save a theme

## ADDED Requirements

### Requirement: Generator starts with brand colours in the layout

The generator's starter config SHALL set `navbarColor: primary` and `headingColor: secondary`, so a new theme shows both seeds in the navbar and headings.

#### Scenario: Fresh generator

- **WHEN** the reader opens the generator with no saved draft or share link
- **THEN** the Navbar colour control shows Primary and the Heading colour control shows Secondary

## MODIFIED Requirements

### Requirement: Docs section headings use secondary

Section headings (`h2`) in docs pages SHALL use `--heading-ink` when the active theme sets it, and otherwise keep the text colour.

#### Scenario: Secondary on a component page

- **WHEN** a custom theme with `headingColor: secondary` and a violet secondary is in use and the reader opens a component page
- **THEN** its "Usage" heading is violet

### Requirement: Generator controls sit in one rail

The generator SHALL show its controls in one rail beside the preview, in this order: wheel, harmony, Lightness, Vividness and Tint sliders, seed swatches, status colours, corner preset, border width, navbar style and colour, and heading colour. The name, contrast target, contrast status and the "Use on this site" checkbox and the Share and Export actions SHALL sit in a toolbar above. The rail SHALL show no hint text under controls.

#### Scenario: All controls without tabs

- **WHEN** the page is 1440 px wide
- **THEN** every control is reachable by scrolling the rail, and no tab list is shown

#### Scenario: Use the theme on a phone

- **WHEN** the page is 390 px wide and the reader has not scrolled
- **THEN** "Use on this site" is visible in the toolbar without opening a menu
