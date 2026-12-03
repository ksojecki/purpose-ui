# Spec Delta

## MODIFIED Requirements

### Requirement: Theme generator page edits a theme config

The docs SHALL have a page at `/theme-generator/` (`sojecki.pl/ui/theme-generator/` when published), linked from the sidebar and the theming guide. It SHALL have a control for the name, harmony, seeds, status colours, contrast target, tint, corner preset and border width, and SHALL generate the theme with the package's generator. Custom corner radii and `overrides` SHALL be kept from a loaded or shared config and exported unchanged, without controls of their own.

#### Scenario: Change a seed

- **WHEN** the reader changes the primary colour
- **THEN** the preview, the contrast report and the exported files update without a page reload

#### Scenario: Loaded overrides are kept

- **WHEN** the reader loads a config with `overrides.dark` and then changes the harmony
- **THEN** the rail says the config has overrides, the preview applies them, and the downloaded config still contains them

### Requirement: Preview shows components in both schemes

The page SHALL preview the generated light and dark themes, both at once on wide screens and one at a time behind a light/dark switch on narrow screens. Each preview SHALL use the package's own components, on the screens described in "Preview has three sample screens". The docs site's own theme SHALL stay unchanged.

#### Scenario: Site theme unaffected

- **WHEN** the reader generates a theme while the site uses `budget-dark`
- **THEN** only the preview areas use the generated colours

#### Scenario: One scheme on a narrow screen

- **WHEN** the page is 375 px wide and the reader picks Dark in the preview switch
- **THEN** only the dark preview is shown, and the switch keeps that choice while the reader edits

#### Scenario: Every seed is visible

- **WHEN** the reader changes only the accent seed
- **THEN** at least the checked controls, the progress bar and the active step in the preview change colour

### Requirement: Contrast report is visible

The page SHALL list every required pair for each scheme with its measured ratio, its threshold and a pass or fail label in text, not colour alone. The list SHALL open from the contrast status and SHALL show failing pairs first.

#### Scenario: Failing override

- **WHEN** an override makes a pair fail
- **THEN** that pair is listed first as failing, with its ratio, and the page says the CLI `build` would reject the config

### Requirement: Page shows how to use the result

The page SHALL show the `purpose-ui-theme build` command for the current name and the stylesheet imports needed to load the generated CSS, inside the Export menu, with a link to the theming guide for runtime themes.

#### Scenario: Name in commands

- **WHEN** the theme name is `acme`
- **THEN** the shown command builds `acme.theme.css`, and the imports reference that file

### Requirement: Harmony is edited on a colour wheel

The generator SHALL show the primary, secondary and accent seeds as handles on a colour wheel, with the secondary and accent linked to the primary while they follow the harmony. Dragging the primary handle SHALL change the base colour. Dragging a linked handle SHALL turn and scale the whole harmony and SHALL not pin that seed. Dragging an unlinked handle SHALL move only that seed. A Lightness slider SHALL sit under the wheel for the base colour.

#### Scenario: Drag the base on the wheel

- **WHEN** the reader drags the base handle with the triadic scheme and no pinned seeds
- **THEN** the secondary and accent handles turn with it, 120° and 240° away, and the previews update while dragging

#### Scenario: Drag a linked handle

- **WHEN** the reader drags the linked accent handle 20° clockwise
- **THEN** the base colour and every linked seed turn 20° clockwise, the accent stays linked, and nothing is pinned

#### Scenario: Drag a linked handle outward

- **WHEN** the reader drags the linked secondary handle outward until its chroma rises by a quarter
- **THEN** the base chroma rises by a quarter, and the other linked seeds follow

#### Scenario: Drag an unlinked handle

- **WHEN** the accent is unlinked and the reader drags its handle
- **THEN** only the accent changes, and the base and secondary stay where they were

#### Scenario: Change lightness

- **WHEN** the reader lowers the Lightness slider
- **THEN** the base colour gets darker at the same hue, and the wheel redraws at the new lightness

### Requirement: Preview stays in view while editing

The generator SHALL keep the preview visible while the reader changes any control. On wide screens the preview SHALL sit beside the control rail and stay in view as the rail scrolls. On narrow screens a preview of the chosen scheme SHALL stay at the top of the viewport above the controls, using no more than half its height. The generator SHALL use the full content width, without the contents list.

#### Scenario: Wide screen

- **WHEN** the page is 1440 px wide and the reader picks the Round corner preset
- **THEN** the change shows in the preview without scrolling

#### Scenario: Narrow screen

- **WHEN** the page is 375 px wide and the reader scrolls to the harmony diagrams and picks another one
- **THEN** the preview is still visible at the top of the viewport and shows the new colours

### Requirement: Contrast status shows beside the preview

The toolbar SHALL show a contrast status in text: that every pair meets the target, or how many pairs miss it. Activating it SHALL open the contrast report.

#### Scenario: Failing pairs

- **WHEN** an override makes two pairs miss AA
- **THEN** the status says "2 pairs miss AA", and activating it opens the report with those two pairs first

### Requirement: Colour wheel fills narrow screens

Below the `lg` breakpoint the generator's colour wheel SHALL fill the width of the control rail, up to 352 CSS px. Every wheel handle SHALL be easy to hit with a finger.

#### Scenario: Phone width

- **WHEN** the page is 375 px wide
- **THEN** the wheel spans the rail's width, and pressing within 22 px of the primary handle moves the primary and nothing else

## ADDED Requirements

### Requirement: Generator controls sit in one rail

The generator SHALL show its controls in one rail beside the preview, in this order: wheel, harmony, Lightness, Vividness and Tint sliders, seed swatches, status colours, corner preset and border width. The name, contrast target, contrast status and the Export and Share actions SHALL sit in a toolbar above. The rail SHALL show no hint text under controls.

#### Scenario: All controls without tabs

- **WHEN** the page is 1440 px wide
- **THEN** every control is reachable by scrolling the rail, and no tab list is shown

### Requirement: Preview has three sample screens

The preview SHALL switch between three screens. Budget: buttons for every purpose, tabs, form fields, checked controls, progress, a table with badges, a link and the navbar. Workspace: side navigation, breadcrumbs, tag badges, avatars, a step list, a date picker, a legend, an alert and a tooltip. Tokens: each role's fill, soft and ink with the ink contrast ratio, the chart colours and the surfaces.

#### Scenario: Tokens screen

- **WHEN** the reader opens the Tokens screen
- **THEN** each of the eight roles shows its fill, soft and ink, and the ink's ratio on base-100 is printed beside it

### Requirement: Base colour has a Vividness slider

A Vividness slider SHALL sit under the Lightness slider and set the base colour's OKLCH chroma at the same hue and lightness, within the sRGB gamut.

#### Scenario: Change vividness

- **WHEN** the reader raises the Vividness slider
- **THEN** the base chroma rises at the same hue and lightness, and the wheel handles move outward

### Requirement: Harmony is picked from diagrams

The harmony SHALL be a single-choice group of six buttons, each drawing its hue offsets on a small ring and named by the scheme for screen readers and tooltips.

#### Scenario: Keyboard choice

- **WHEN** a keyboard user moves to the Triadic button and presses Space
- **THEN** it is announced as "Triadic, pressed" and the seeds take triadic hues

### Requirement: Seeds are swatches with link toggles

Each seed SHALL show as a swatch with a short label and its hex. Activating a swatch SHALL open a colour field for that seed. Secondary, accent and neutral SHALL each have a link toggle.

#### Scenario: Edit a seed

- **WHEN** the reader activates the Accent swatch and enters `#aa3366`
- **THEN** the accent is pinned to `#aa3366` and its link toggle shows unlinked

### Requirement: Preview labels the role behind each element

The preview SHALL offer a "Show roles" toggle that labels each coloured element with the token that paints it, such as `accent` or `secondary-soft`. The labels SHALL be hidden from screen readers.

#### Scenario: Roles on

- **WHEN** the reader turns on Show roles on the Budget screen
- **THEN** the Add button is labelled `secondary-soft` and the checked switch `accent`

## REMOVED Requirements

### Requirement: Generator controls are grouped in tabs

**Reason**: The tabs split one colour choice over four panels and hid the contrast state. The controls now fit in one rail (see "Generator controls sit in one rail").

**Migration**: Shape controls are in the rail, the contrast report opens from the contrast status, and export actions are in the toolbar.

### Requirement: Unlinking can be undone

**Reason**: The link toggle already returns a seed to its harmony colour, so the Undo notice repeated it with extra timing and announcement code.

**Migration**: To undo a typed colour, turn the seed's link toggle back on.
