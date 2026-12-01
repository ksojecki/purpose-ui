## ADDED Requirements

### Requirement: Docs sidebar works on every screen width

The docs SHALL render their page navigation with `SideNav`: a sticky sidebar from the `lg` breakpoint, and below it a Browse docs button above the page content that opens the navigation in a drawer. The navigation SHALL not be repeated after the page content.

#### Scenario: Phone reader

- **WHEN** the reader opens a component page at 375px and activates Browse docs
- **THEN** a drawer lists every guide and component page with the current page marked, and following a link closes it
