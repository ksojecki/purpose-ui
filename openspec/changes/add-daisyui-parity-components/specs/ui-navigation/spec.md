# Spec Delta

## ADDED Requirements

### Requirement: Dock is a bottom navigation bar

`Dock` SHALL render a `<nav>` named by `label` fixed to the bottom of its container, holding `items` as links with an icon and a text label. The item whose `to` matches the current route SHALL have `aria-current="page"`. Items SHALL stay at least 44px high.

#### Scenario: Current page

- **WHEN** the route is `/map` and an item has `to="/map"`
- **THEN** that item has `aria-current="page"`

#### Scenario: Named landmark

- **WHEN** `label` is "Main"
- **THEN** a navigation landmark named "Main" is present
