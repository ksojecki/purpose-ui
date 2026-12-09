# ui-docs Specification

## Purpose

Defines the pages of the `@ksojecki/purpose-ui` docs site published at sojecki.pl/ui, beyond the per-component pages, and the behaviour readers rely on there.

## Requirements

### Requirement: Theme generator page edits a theme config

The docs SHALL have a page at `/theme-generator/` (`sojecki.pl/ui/theme-generator/` when published), linked from the sidebar and the theming guide. It SHALL have a control for the name, harmony, seeds, status colours, contrast target, tint, corner preset and border width, and SHALL generate the theme with the package's generator. Custom corner radii and `overrides` SHALL be kept from a loaded or shared config and exported unchanged, without controls of their own.

#### Scenario: Change a seed

- **WHEN** the reader changes the primary colour
- **THEN** the preview, the contrast report and the exported files update without a page reload

#### Scenario: Loaded overrides are kept

- **WHEN** the reader loads a config with `overrides.dark` and then changes the harmony
- **THEN** the rail says the config has overrides, the preview applies them, and the downloaded config still contains them

### Requirement: Theme generator is easy to find

The site header SHALL show a Build a theme button on every docs page that opens the theme generator. The generator page SHALL show only its title above the generator, with no eyebrow, description or other prose.

#### Scenario: Header button

- **WHEN** the reader is on any docs page
- **THEN** the site header shows a Build a theme button that opens the theme generator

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

The page SHALL show the `purpose-ui-theme build` command for the current name and the stylesheet imports needed to load the generated CSS, inside the Export menu, with a link to the theming guide for runtime themes.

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

The generator page SHALL offer a "Use on this site" checkbox; checking it SHALL save the current theme in the browser and switch the site to it. The header Theme menu SHALL list "Custom" in the palette column when a custom theme is saved; picking it SHALL restyle every page, in light and dark. The page SHALL offer to remove the saved theme, which switches the site back to `generic`. The site SHALL apply a saved custom theme before first paint.

#### Scenario: Restyle the site

- **WHEN** the reader checks "Use on this site" and opens a component page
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

The toolbar SHALL show the WCAG contrast target with its text ratio (AA 4.5:1, AAA 7:1). When pairs miss the target it SHALL show a warning that says how many, never a success mark; when every pair passes it SHALL show only a plain Contrast report button. Activating either SHALL open the contrast report.

#### Scenario: Every pair passes

- **WHEN** every pair meets AA
- **THEN** the toolbar shows a plain Contrast report button and no success colour or check

#### Scenario: Failing pairs

- **WHEN** an override makes two pairs miss AA
- **THEN** a warning says "2 pairs miss AA", and activating it opens the report with those two pairs first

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

### Requirement: Colour wheel fills narrow screens

Below the `lg` breakpoint the generator's colour wheel SHALL fill the width of the control rail, up to 352 CSS px. Every wheel handle SHALL be easy to hit with a finger.

#### Scenario: Phone width

- **WHEN** the page is 375 px wide
- **THEN** the wheel spans the rail's width, and pressing within 22 px of the primary handle moves the primary and nothing else

### Requirement: Generator controls sit in one rail

The generator SHALL show its controls in one rail beside the preview, in this order: wheel, harmony, Lightness, Vividness and Tint sliders, seed swatches, status colours, corner preset, border width, navbar style and colour, and heading colour. The name, contrast target, contrast status and the "Use on this site" checkbox and the Share and Export actions SHALL sit in a toolbar above. The rail SHALL show no hint text under controls.

#### Scenario: All controls without tabs

- **WHEN** the page is 1440 px wide
- **THEN** every control is reachable by scrolling the rail, and no tab list is shown

#### Scenario: Use the theme on a phone

- **WHEN** the page is 390 px wide and the reader has not scrolled
- **THEN** "Use on this site" is visible in the toolbar without opening a menu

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

### Requirement: Docs section headings use secondary

Section headings (`h2`) in docs pages SHALL use `--heading-ink` when the active theme sets it, and otherwise keep the text colour.

#### Scenario: Secondary on a component page

- **WHEN** a custom theme with `headingColor: secondary` and a violet secondary is in use and the reader opens a component page
- **THEN** its "Usage" heading is violet

### Requirement: Generator starts with brand colours in the layout

The generator's starter config SHALL set `navbar: plain`, `navbarColor: primary` and `headingColor: secondary`, so a new theme shows secondary in the headings and, once the reader picks a light or strong navbar, primary in the navbar.

#### Scenario: Fresh generator

- **WHEN** the reader opens the generator with no saved draft or share link
- **THEN** the Navbar style control shows Plain, the Navbar colour control shows Primary and the Heading colour control shows Secondary

### Requirement: Only a palette choice ends live mode

Picking a palette other than Custom from the Theme menu, on any page, SHALL end "Use on this site". A generator tab whose page still shows another palette SHALL leave live mode in place.

#### Scenario: Switch from a guide

- **WHEN** live mode is on and the reader picks Budget from the Theme menu on a guide, then Custom, then returns to the generator
- **THEN** "Use on this site" is unchecked

#### Scenario: Second tab

- **WHEN** live mode starts in one tab while another generator tab still shows Generic
- **THEN** the second tab leaves the restore point stored

### Requirement: Usage skill maps intents to components

`skills/purpose-ui/SKILL.md` SHALL start its guidance with an `## I want to` table whose rows name an intent and the component, with its purpose when it needs one, that serves it. It SHALL cover at least saving, cancelling, deleting, creating, editing, confirming, going forward, going back, closing, retrying, refreshing, printing, downloading, exporting, sharing, copying, toggling, searching, showing a failed load, showing loading, asking for confirmation and guarding unsaved changes.

#### Scenario: Print

- **WHEN** an agent looks up "print" in the table
- **THEN** the row names `PrintButton` from `@ksojecki/purpose-ui/actions`

### Requirement: Intent table stays in step with the exports

A docs test SHALL fail when an `## I want to` row names a component the package does not export, or a purpose the component does not accept.

#### Scenario: Renamed component

- **WHEN** a row names `PrintAction` and the package exports `PrintButton`
- **THEN** `pnpm docs:test` fails and names the row

### Requirement: Package ships a component catalogue

The package SHALL export `@ksojecki/purpose-ui/catalog.json`, listing every exported component with its export group, intents, accepted purposes and required props. It SHALL be generated during `pnpm build` from the component sources and SHALL match the published declarations.

#### Scenario: Consumer reads the catalogue

- **WHEN** a consumer imports `@ksojecki/purpose-ui/catalog.json`
- **THEN** it finds an entry for `RetryButton` with group `actions` and intent `retry`

### Requirement: CLI prints catalogue entries

`purpose-ui-skills catalog` SHALL print the catalogue as JSON. With `--intent <text>` it SHALL print only entries whose intents contain the text, case-insensitive, and SHALL exit with status 1 when none match.

#### Scenario: Find by intent

- **WHEN** a user runs `purpose-ui-skills catalog --intent back`
- **THEN** the output lists `BackButton` and `BackLink` and the exit status is 0

#### Scenario: No match

- **WHEN** a user runs `purpose-ui-skills catalog --intent teleport`
- **THEN** nothing is printed to stdout and the exit status is 1

### Requirement: Docs header is the library navbar

The docs site header SHALL be rendered by the library's `Navbar`, with the theme menu, source link and Build a theme button at its end, so it takes `--navbar-bg` and `--navbar-content` from the active theme.

#### Scenario: Custom theme with a strong navbar

- **WHEN** the reader turns on "Use on this site" for a theme with `navbar: "strong"`
- **THEN** the site header's background equals the preview navbar's background

#### Scenario: Generic palette

- **WHEN** the site uses `generic`
- **THEN** the header is plain: its background equals the page background, with a hairline below

### Requirement: The theme generator edits and restores style

The theme generator SHALL expose Default and Tactile alongside its existing configuration controls and apply the selected style in both preview schemes.

#### Scenario: A reader exports or restores a theme

- **WHEN** the reader selects Tactile and exports the config and CSS
- **THEN** the config records `style: "tactile"` and the CSS matches a CLI build from that config
- **AND** restoring the supported saved or shared config restores Tactile
- **AND** restoring a config without style selects Default

### Requirement: The docs compare both styles on the generic palette

The docs SHALL use the same screen and generic palette to show Default and Tactile side by side in both schemes.

#### Scenario: A reader changes the comparison scheme

- **WHEN** the reader views either scheme
- **THEN** both style examples display the same navbar, page header, filters, table and dialog with the same sample data
- **AND** the selected scheme applies to both examples

### Requirement: CI checks control geometry in a browser

CI SHALL load the built docs in Chromium and fail when a Switch, Radio, Checkbox, Range or SegmentedControl in the examples has a height, vertical padding or border that is not a whole CSS pixel, or a switch knob with unequal gaps, in any palette and in both styles.

#### Scenario: Half-pixel padding

- **WHEN** a change gives the switch knob 2.5px of padding
- **THEN** `pnpm test:geometry` lists each affected control with its palette, style and page and exits with an error

### Requirement: Header search matches page text

The docs header search SHALL match the text of guide and component pages as well as their titles, in the browser and without a search service. Title matches SHALL rank before group matches, and group matches before text matches. Text-only matches SHALL be listed under a `Page text` group heading. The page text SHALL load as a separate chunk, outside the main bundle, and code blocks SHALL be left out of it. Inline code in the page text SHALL stay searchable, with its text kept as written. Prop names from a component page's props tables SHALL be searchable.

#### Scenario: Hook name in the page body

- **WHEN** a reader types `useShare` in the header search
- **THEN** the Action hooks page is listed under the `Page text` heading

#### Scenario: Prop name in a props table

- **WHEN** a reader types `listLabel` in the header search
- **THEN** the Combobox page is listed under the `Page text` heading

#### Scenario: Title outranks text

- **WHEN** the query matches one page's title and another page's body
- **THEN** the title match is listed first
