# Spec Delta

## ADDED Requirements

### Requirement: Link has no tone

`Link` SHALL NOT accept `tone`. Text links SHALL use the primary link ink, and `Link asButton` SHALL take its colour from `purpose` and `emphasis`.

#### Scenario: Tone is rejected

- **WHEN** a consumer writes `<Link tone="primary" to="/">`
- **THEN** TypeScript reports that `tone` does not exist on the props
