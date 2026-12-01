# Spec Delta

## ADDED Requirements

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
