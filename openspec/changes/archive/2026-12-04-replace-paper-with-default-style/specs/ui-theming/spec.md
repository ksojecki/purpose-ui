## ADDED Requirements

### Requirement: ThemeSettings offers a navbar style when labelled

`ThemeSettings` SHALL show a choice of navbar style (plain, light, strong) when `labels.navbar` is set, named by that label, with option names from `labels.navbars`, showing the config's `navbar` or `plain` when it has none. Choosing one SHALL call `onChange` with the config and the new `navbar`. Without `labels.navbar` the form SHALL look as before.

#### Scenario: Switch to strong

- **WHEN** `labels.navbar` is "Navbar" and the reader picks Strong
- **THEN** `onChange` receives the config with `navbar: "strong"`

#### Scenario: No navbar label

- **WHEN** an app passes labels without `navbar`
- **THEN** no navbar choice is shown
