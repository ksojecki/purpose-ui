# Spec Delta

## ADDED Requirements

### Requirement: Text links use the primary link ink

`Link` without `asButton` SHALL render its text in `--color-primary-ink` whatever `purpose` it receives. Its `tone` prop SHALL keep working and SHALL be marked deprecated.

#### Scenario: Plain link

- **WHEN** `<Link to="/transactions">All transactions</Link>` renders on base-100
- **THEN** its text colour is `--color-primary-ink`

### Requirement: Button links follow the action purpose model

`Link asButton` SHALL accept every `ActionPurpose` and `emphasis` and SHALL render the same tone and variant as `Button` with the same props.

#### Scenario: Back link

- **WHEN** `<Link asButton purpose="back" to="/">Back</Link>` renders
- **THEN** it has the default tone, like `<Button purpose="back">`
