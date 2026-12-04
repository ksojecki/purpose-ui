# Spec Delta

## MODIFIED Requirements

### Requirement: SideNav groups links into named sections

`SideNav` SHALL render a navigation landmark named by `label`. Each `SideNavSection` with a `title` SHALL render a list named by that title, and a `SideNavGroup` inside it SHALL render a nested list named by its `title`. A `SideNavLink` whose route matches SHALL have `aria-current="page"`; the other links SHALL not.

#### Scenario: Named sections

- **WHEN** `label` is "Documentation" and a section has the title "Guides" with two links
- **THEN** a navigation named "Documentation" contains a list named "Guides" with two links

#### Scenario: Current page

- **WHEN** the route is the "Theming" link's path
- **THEN** only the "Theming" link has `aria-current="page"`

#### Scenario: Group in a section

- **WHEN** a section holds a `SideNavGroup` titled "Text entry" with one link
- **THEN** the section's list contains a nested list named "Text entry" with one link

#### Scenario: Current link marker

- **WHEN** a link's route matches
- **THEN** it has primary text and a marker and no background fill
