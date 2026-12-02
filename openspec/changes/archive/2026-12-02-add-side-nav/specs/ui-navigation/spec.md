## ADDED Requirements

### Requirement: SideNav groups links into named sections

`SideNav` SHALL render a navigation landmark named by `label`. Each `SideNavSection` with a `title` SHALL render a list named by that title. A `SideNavLink` whose route matches SHALL have `aria-current="page"`; the other links SHALL not.

#### Scenario: Named sections

- **WHEN** `label` is "Documentation" and a section has the title "Guides" with two links
- **THEN** a navigation named "Documentation" contains a list named "Guides" with two links

#### Scenario: Current page

- **WHEN** the route is the "Theming" link's path
- **THEN** only the "Theming" link has `aria-current="page"`

### Requirement: SideNav opens as a drawer on narrow screens

Below the `lg` breakpoint, `SideNav` SHALL show only a button labelled `openLabel` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` the drawer. Activating it SHALL open the sections in a modal dialog named by `label`. The dialog SHALL close on Escape, on its close button labelled `closeLabel`, on the backdrop and when the router location changes. From `lg` up, the sections SHALL render inline and the button SHALL be hidden.

#### Scenario: Open the drawer

- **WHEN** the reader activates the "Browse docs" button
- **THEN** the drawer is open and the button has `aria-expanded="true"`

#### Scenario: Close after navigation

- **WHEN** the drawer is open and the route changes
- **THEN** the drawer is closed and the button has `aria-expanded="false"`
