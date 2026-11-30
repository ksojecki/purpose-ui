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
