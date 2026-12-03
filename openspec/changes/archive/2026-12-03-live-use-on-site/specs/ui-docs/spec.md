## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Use on this site follows the generator

While "Use on this site" is checked, each valid change in the generator SHALL be saved and applied to the site at once. Clearing the checkbox SHALL switch the site back to the palette it showed before and SHALL keep the saved theme.

#### Scenario: Follow edits

- **WHEN** "Use on this site" is checked and the reader changes a seed colour
- **THEN** the site switches to the edited theme without another click

#### Scenario: Stop using it

- **WHEN** the reader clears "Use on this site"
- **THEN** the site returns to the palette it showed before the box was checked
