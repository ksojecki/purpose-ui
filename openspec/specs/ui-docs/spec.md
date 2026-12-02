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
