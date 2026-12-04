## ADDED Requirements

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
