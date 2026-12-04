# Spec Delta

## ADDED Requirements

### Requirement: BackLink links to the parent page

`BackLink` SHALL render a `Link asButton` with the `back` purpose, a back arrow before its text, and `to` required. Its text SHALL default to "Back".

#### Scenario: Back to the recipe list

- **WHEN** `<BackLink to="/recipes" />` renders inside a router
- **THEN** a link named "Back" points to `/recipes`
