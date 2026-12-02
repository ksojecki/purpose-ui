# Spec Delta

## MODIFIED Requirements

### Requirement: Preview shows components in both schemes

The page SHALL preview the generated light and dark themes, both at once on wide screens and one at a time behind a light/dark switch on narrow screens. Each preview SHALL use the package's own components: buttons for every purpose, an alert, a badge, form fields, a table and the navbar. The docs site's own theme SHALL stay unchanged.

#### Scenario: Site theme unaffected

- **WHEN** the reader generates a theme while the site uses `budget-dark`
- **THEN** only the preview areas use the generated colours

#### Scenario: One scheme on a narrow screen

- **WHEN** the page is 375 px wide and the reader picks Dark in the preview switch
- **THEN** only the dark preview is shown, and the switch keeps that choice while the reader edits

## ADDED Requirements

### Requirement: Harmony is edited on a colour wheel

The generator SHALL show the primary, secondary and accent seeds as handles on a colour wheel, with the secondary and accent linked to the primary while they follow the harmony. Dragging the primary handle SHALL change the base colour. Dragging another handle SHALL pin that seed. A hex field and a lightness control SHALL sit beside the wheel for the base colour.

#### Scenario: Drag the base on the wheel

- **WHEN** the reader drags the base handle with the triadic scheme and no pinned seeds
- **THEN** the secondary and accent handles turn with it, 120° and 240° away, and the previews update while dragging

#### Scenario: Drag a linked handle

- **WHEN** the reader drags the accent handle
- **THEN** the accent is pinned, its handle is drawn as free, and the seed list marks it "Pinned" with a reset

#### Scenario: Change lightness

- **WHEN** the reader lowers the lightness control
- **THEN** the base colour gets darker at the same hue, and the wheel redraws at the new lightness

### Requirement: Preview stays in view while editing

The generator SHALL keep the preview visible while the reader changes any control. On wide screens the preview SHALL sit beside the controls and stay in view as the controls scroll. On narrow screens a preview of the chosen scheme SHALL stay at the top of the viewport above the controls, using no more than half its height. The generator SHALL use the full content width, without the contents list.

#### Scenario: Wide screen

- **WHEN** the page is 1440 px wide and the reader changes the border width in the Shape tab
- **THEN** the change shows in the preview without scrolling

#### Scenario: Narrow screen

- **WHEN** the page is 375 px wide and the reader scrolls to the harmony select and changes it
- **THEN** the preview is still visible at the top of the viewport and shows the new colours

### Requirement: Generator controls are grouped in tabs

The generator SHALL group its controls in tabs: Colours, Shape, Contrast and Export. Colours SHALL hold the wheel, harmony, lightness, the seed role list and the status colours. Export SHALL hold the downloads, file loading, the share link, "Use on this site", the CLI command and the app setup. The chosen tab SHALL not change the config.

#### Scenario: Switch tabs

- **WHEN** the reader edits a colour, opens Export and returns to Colours
- **THEN** the edited colour is still shown and the downloaded config contains it

### Requirement: Contrast status shows beside the preview

The preview SHALL show a one-line contrast status in text: that every pair meets the target, or how many pairs miss it. When pairs miss it, the status SHALL link to the Contrast tab.

#### Scenario: Failing pairs

- **WHEN** an override makes two pairs miss AA
- **THEN** the status says "2 pairs miss AA" and its link opens the Contrast tab listing them
