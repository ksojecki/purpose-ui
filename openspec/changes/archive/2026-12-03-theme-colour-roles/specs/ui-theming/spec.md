# Spec Delta

## ADDED Requirements

### Requirement: ThemeSettings offers a tint slider when labelled

`ThemeSettings` SHALL show a slider from 0 to 100 for the config's `tint` when `labels.tint` is set, named by that label and showing the current value, 25 when the config has none. Moving it SHALL call `onChange` with the config and the new `tint`. Without `labels.tint` the form SHALL look as before, so existing label objects stay valid.

#### Scenario: Labelled tint

- **WHEN** `labels.tint` is "Surface tint" and the reader moves the slider to 60
- **THEN** `onChange` receives the config with `tint: 60`

#### Scenario: No tint label

- **WHEN** an app passes labels without `tint`
- **THEN** no tint slider is shown
