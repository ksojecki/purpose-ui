# ui-docs Specification

## Purpose

Defines the pages of the `@ksojecki/purpose-ui` docs site published at sojecki.pl/ui, beyond the per-component pages, and the behaviour readers rely on there.

## Requirements

### Requirement: Theme generator page edits a theme config

The docs SHALL have a page at `/theme-generator/` (`sojecki.pl/ui/theme-generator/` when published), linked from the sidebar and the theming guide. It SHALL have a control for every theme config field and SHALL generate the theme with the package's generator.

#### Scenario: Change a seed

- **WHEN** the reader changes the primary colour
- **THEN** the preview, the contrast report and the exported files update without a page reload

### Requirement: Preview shows components in both schemes

The page SHALL preview the generated light and dark themes, both at once on wide screens and one at a time behind a light/dark switch on narrow screens. Each preview SHALL use the package's own components: buttons for every purpose, an alert, a badge, form fields, a table and the navbar. The docs site's own theme SHALL stay unchanged.

#### Scenario: Site theme unaffected

- **WHEN** the reader generates a theme while the site uses `budget-dark`
- **THEN** only the preview areas use the generated colours

#### Scenario: One scheme on a narrow screen

- **WHEN** the page is 375 px wide and the reader picks Dark in the preview switch
- **THEN** only the dark preview is shown, and the switch keeps that choice while the reader edits

### Requirement: Contrast report is visible

The page SHALL list every required pair for each scheme with its measured ratio, its threshold and a pass or fail label in text, not colour alone.

#### Scenario: Failing override

- **WHEN** an override makes a pair fail
- **THEN** that pair is listed as failing, with its ratio, and the page says the CLI `build` would reject the config

### Requirement: Setup can be kept and restored

The page SHALL let the reader download the config as `<name>.theme.json`, load a config file, copy a share link that contains the config, and download the CSS as `<name>.theme.css`. It SHALL restore the last config from browser storage. A config opened from a share link SHALL take precedence over the stored one. A file that fails validation SHALL be rejected with the generator's located error, and the current setup SHALL stay unchanged.

#### Scenario: Round trip through a file

- **WHEN** the reader downloads the config, reloads the page with a different setup, and loads the downloaded file
- **THEN** every control, the preview and the CSS match the downloaded setup

#### Scenario: Share link

- **WHEN** another browser opens a copied share link
- **THEN** the page shows the shared setup

#### Scenario: Invalid file

- **WHEN** the reader loads a JSON file whose `colors.accent` is not a colour
- **THEN** an error naming `colors.accent` is shown and the setup is unchanged

### Requirement: Page shows how to use the result

The page SHALL show the `purpose-ui-theme build` command for the current name and the stylesheet imports needed to load the generated CSS.

#### Scenario: Name in commands

- **WHEN** the theme name is `acme`
- **THEN** the shown command builds `acme.theme.css`, and the imports reference that file

### Requirement: Schema is published with the docs

The published docs SHALL serve the theme config JSON Schema at `/theme-config.schema.json`, identical to the one in the package.

#### Scenario: Editor validation

- **WHEN** a config's `$schema` is `https://sojecki.pl/ui/theme-config.schema.json`
- **THEN** an editor that supports JSON Schema validates it against the same rules as the generator

### Requirement: Theme generator page builds a palette from a colour harmony

The theme generator page SHALL offer a base colour and a harmony scheme above the seed controls. Seeds the reader has not edited SHALL follow the harmony. A seed the reader edits SHALL be pinned and SHALL offer a reset to the harmony value. Exported and shared configs SHALL contain the harmony and only the pinned seeds.

#### Scenario: Change the base

- **WHEN** the reader changes the base colour with no pinned seeds
- **THEN** all four seeds, the previews and the contrast report update

#### Scenario: Pinned seed

- **WHEN** the reader edits the accent seed and then changes the scheme
- **THEN** the accent keeps the edited value until the reader resets it

### Requirement: A custom theme can restyle the whole docs site

The generator page SHALL offer "Use on this site", which saves the current theme in the browser and switches the site to it. The header Theme menu SHALL list "Custom" in the palette column when a custom theme is saved; picking it SHALL restyle every page, in light and dark. The page SHALL offer to remove the saved theme, which switches the site back to `generic`. The site SHALL apply a saved custom theme before first paint.

#### Scenario: Restyle the site

- **WHEN** the reader clicks "Use on this site" and opens a component page
- **THEN** its examples, navigation and code blocks use the custom theme

#### Scenario: Persist across visits

- **WHEN** the reader's last palette choice was Custom and they return to the site in the same browser
- **THEN** the custom theme applies on the first paint, with no flash of `generic`

#### Scenario: No custom theme

- **WHEN** no custom theme is saved
- **THEN** the Theme menu shows a link to the theme generator page in place of "Custom"

### Requirement: Docs sidebar works on every screen width

The docs SHALL render their page navigation with `SideNav`: a sticky sidebar from the `lg` breakpoint, and below it a Browse docs button above the page content that opens the navigation in a drawer. The navigation SHALL not be repeated after the page content.

#### Scenario: Phone reader

- **WHEN** the reader opens a component page at 375px and activates Browse docs
- **THEN** a drawer lists every guide and component page with the current page marked, and following a link closes it

### Requirement: Harmony is edited on a colour wheel

The generator SHALL show the primary, secondary and accent seeds as handles on a colour wheel, with the secondary and accent linked to the primary while they follow the harmony. Dragging the primary handle SHALL change the base colour. Dragging a linked handle SHALL turn and scale the whole harmony and SHALL not pin that seed. Dragging an unlinked handle SHALL move only that seed. A hex field and a lightness control SHALL sit beside the wheel for the base colour.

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

### Requirement: Seeds are unlinked from the harmony on purpose

Each of secondary, accent and neutral SHALL have a link toggle in the seed list, announced as a pressed or unpressed button named after the seed. Unlinking SHALL pin the seed at its current colour. Linking SHALL drop the pin and return the seed to the harmony value. Typing a colour into a linked seed's field SHALL unlink it. An unlinked seed's handle SHALL be drawn as free.

#### Scenario: Unlink with the toggle

- **WHEN** the reader turns off the link toggle for Accent
- **THEN** the accent keeps its colour, the seed list shows it unlinked, its handle has a dashed outline, and a later drag of the primary handle leaves it in place

#### Scenario: Link again

- **WHEN** the reader turns on the link toggle for an unlinked Secondary
- **THEN** the secondary returns to the harmony colour and its handle is joined to the primary again

#### Scenario: Typed colour unlinks

- **WHEN** the reader types `#aa3366` into the linked Accent field
- **THEN** the accent is pinned to `#aa3366` and its link toggle shows unlinked

#### Scenario: Keyboard and screen reader

- **WHEN** a screen reader user tabs to the Accent link toggle and presses Space
- **THEN** the toggle is announced as "Link Accent to harmony", and its pressed state changes

### Requirement: Unlinking can be undone

When a seed is unlinked by typing a colour, the generator SHALL show a notice near the seed list naming the seed, with an Undo action. Undo SHALL restore the config from before the change. The notice SHALL be announced politely to screen readers and SHALL close on its own after a few seconds or when the reader dismisses it.

#### Scenario: Undo a typed colour

- **WHEN** typing a colour unlinks Secondary and the reader presses Undo in the notice
- **THEN** the secondary is linked again with its previous harmony colour, and the notice closes

#### Scenario: Toggle needs no undo

- **WHEN** the reader unlinks a seed with its link toggle
- **THEN** no notice is shown, because pressing the toggle again links it back

### Requirement: Colour wheel fills narrow screens

Below the `lg` breakpoint the generator's colour wheel SHALL fill the width of the Colours tab, up to 352 CSS px. Every wheel handle SHALL be easy to hit with a finger.

#### Scenario: Phone width

- **WHEN** the page is 375 px wide and the Colours tab is open
- **THEN** the wheel spans the tab's width, and pressing within 22 px of the primary handle moves the primary and nothing else
